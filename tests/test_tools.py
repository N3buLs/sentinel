"""Tests de las herramientas: seguridad, ejecución y lectura de los datos.

Los datos son inventados. Los que abren PowerShell usan scripts de prueba propios.
"""

import asyncio
import json
import os
import subprocess
import time
from dataclasses import replace

import pytest

from sentinel.domain import ToolStatus
from sentinel.domain.base import Strict
from sentinel.tools import powershell
from sentinel.tools.catalog import CATALOG
from sentinel.tools.catalog.network import AdapterRow, IpConfigRow, read_adapters, read_ip_config
from sentinel.tools.redaction import redact
from sentinel.tools.registry import Registry, ToolRejected


# --- Los scripts solo pueden leer ---

# PowerShell analiza el texto SIN ejecutarlo y se apunta todo lo que no esté permitido.
CHECKER = r"""
$allowed = '^(Get-(Net|Dns)\w+|Get-(CimInstance|WinEvent|ItemProperty|Date)|Resolve-DnsName' +
    '|New-TimeSpan|Start-Sleep|(ConvertTo|ConvertFrom)-Json|(Where|ForEach|Sort|Select)-Object)$'

# Las tildes y la prueba de conexión. Se comparan enteras: no vale ninguna otra.
$calls = @(
    '[Text.UTF8Encoding]::new($false)'
    '[Net.Sockets.TcpClient]::new()'
    '$client.ConnectAsync($params.destination, 443)'
    '$client.ConnectAsync($params.destination, 443).Wait(8000)'
    '$client.ConnectAsync($address, [int]$port)'
    '$client.ConnectAsync($address, [int]$port).Wait(8000)'
)
# La única clave del registro que se lee.
$key = "Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'"

$result = foreach ($text in ($env:TEXTS | ConvertFrom-Json)) {
    $errors = $null
    $tree = [Management.Automation.Language.Parser]::ParseInput($text, [ref]$null, [ref]$errors)
    $found = @($errors | ForEach-Object { "error: $_" })
    foreach ($node in $tree.FindAll({ $true }, $true)) {
        switch ($node.GetType().Name) {
            # Un comando sin nombre fijo (& $algo) tampoco vale
            'CommandAst' {
                $name = "$($node.GetCommandName())"
                if ($name -notmatch $allowed) { $found += "$node" }
                if ($name -eq 'Get-ItemProperty' -and "$node" -ne $key) { $found += "$node" }
            }
            'InvokeMemberExpressionAst' { if ("$node" -notin $calls) { $found += "$node" } }
            # Guardar en un archivo con >
            'FileRedirectionAst' { $found += "$node" }
            # Escribir en una unidad: $env:algo = ... o ${C:\archivo} = ...
            'AssignmentStatementAst' {
                if ("$($node.Left)" -match '^\$\{?\w+:') { $found += "$node" }
            }
        }
    }
    , $found
}
ConvertTo-Json -InputObject @($result) -Compress
"""


def find_forbidden(texts: list[str]) -> list[list[str]]:
    output = subprocess.run(
        [powershell.POWERSHELL, "-NoProfile", "-NonInteractive", "-Command", CHECKER],
        env=os.environ | {"TEXTS": json.dumps(texts)},
        capture_output=True, check=True, timeout=30,
    ).stdout
    return json.loads(output)


def test_scripts_only_read():
    scripts = sorted(file.name for file in powershell.SCRIPTS.iterdir())
    # Ni sobra ni falta ninguno: cada script es de una herramienta del catálogo.
    assert scripts == sorted(spec.script for spec in CATALOG.values())
    found = find_forbidden([powershell.build_command(script) for script in scripts])
    assert dict(zip(scripts, found, strict=True)) == {script: [] for script in scripts}


def test_the_checker_finds_dangerous_commands():
    dangerous = [
        "Set-DnsClientServerAddress -InterfaceIndex 1 -ResetServerAddresses",
        "Get-NetAdapter | Disable-NetAdapter",
        "Invoke-Expression $params.name",
        "& $params.name",
        "netsh wlan show interfaces",
        "[IO.File]::Delete('a.txt')",
        "$client.ConnectAsync('192.0.2.1', 443)",
        "Get-ItemProperty 'HKLM:\\SOFTWARE'",
        "Get-Service Dnscache | Stop-Service",
        "Get-NetAdapter > a.txt",
        "$env:PATH = ''",
    ]
    assert all(find_forbidden(dangerous))


# --- Antes de ejecutar: lo que no cumple las normas se rechaza ---

class NameParams(Strict):
    name: str


@pytest.fixture
def no_process(monkeypatch):
    """Falla si se llega a abrir PowerShell."""

    async def forbidden(*_):
        pytest.fail("no se tenía que ejecutar nada")

    monkeypatch.setattr("sentinel.tools.registry.run_script", forbidden)


@pytest.mark.parametrize(
    ("tool", "agent", "params"),
    [
        ("net.delete_all", "network", {}),            # no está en el catálogo
        ("net.adapters", "system", {}),               # no es una herramienta de ese agente
        ("net.adapters", "network", {"name": "x"}),   # parámetro inventado
        ("net.test_tcp", "network", {"destination": "192.0.2.1"}),    # destino fuera de la lista
        ("net.resolve_dns", "network", {"name": "example.com"}),
        ("net.resolve_dns", "network", {"name": "www.google.com", "server": "192.0.2.1"}),
        ("service.detail", "system", {"names": ["Spooler"]}),         # no es un servicio de red
        ("event.service_errors", "event", {"hours": 9999}),
    ],
)
def test_bad_requests_are_rejected(no_process, tool, agent, params):
    with pytest.raises(ToolRejected):
        asyncio.run(Registry().execute(tool, agent, params))


# --- Ejecutar: scripts de prueba en una carpeta temporal ---

@pytest.fixture
def run(tmp_path, monkeypatch):
    """Ejecuta un texto como si fuera un script del repositorio."""
    monkeypatch.setattr(powershell, "SCRIPTS", tmp_path)

    def run_text(text: str, params: dict | None = None, timeout_s: float = 20):
        (tmp_path / "test.ps1").write_text(text, encoding="utf-8")
        return asyncio.run(powershell.run_script("test.ps1", params or {}, timeout_s))

    return run_text


def test_params_are_data_and_never_commands(run):
    # Con comillas, órdenes y tildes: tiene que volver igual, sin ejecutarse.
    text = "'; Get-Date; \"$(Get-Date)\" Conexión ñ"
    assert run("$params.name", {"name": text}) == [text]


def test_no_results_is_an_empty_list(run):
    assert run("Get-NetAdapter | Where-Object ifIndex -eq -1") == []


def test_denied_and_failed_are_different(run):
    with pytest.raises(powershell.ScriptDenied):
        run("Write-Error 'x' -Category PermissionDenied")
    with pytest.raises(powershell.ScriptError) as error:
        run("Write-Error 'x'")
    assert not isinstance(error.value, powershell.ScriptDenied)


def test_blocked_powershell_is_recognised(run, monkeypatch):
    # Como en algunas empresas: PowerShell se abre, pero solo funciona a medias.
    original = powershell.build_command
    limited = "$ExecutionContext.SessionState.LanguageMode = 'ConstrainedLanguage'\n"
    monkeypatch.setattr(powershell, "build_command", lambda script: limited + original(script))
    with pytest.raises(powershell.PowerShellBlocked):
        run("Get-Date")


def test_missing_powershell_is_recognised(run, monkeypatch):
    monkeypatch.setattr(powershell, "POWERSHELL", "no-existe.exe")
    with pytest.raises(powershell.PowerShellBlocked):
        run("Get-Date")


def test_a_slow_script_is_closed(run):
    start = time.perf_counter()
    with pytest.raises(TimeoutError):
        run("Start-Sleep 30", timeout_s=1)
    assert time.perf_counter() - start < 5


# --- Lo que devuelve el registro ---

ADAPTER = {
    "name": "Wi-Fi", "description": "Tarjeta de prueba", "physical": True,
    "medium": 9, "admin": 1, "media": 1,
}


def execute_with(monkeypatch, answer):
    """Ejecuta net.adapters con una respuesta o un error preparado."""

    async def fake(*_):
        if isinstance(answer, Exception):
            raise answer
        return answer

    monkeypatch.setattr("sentinel.tools.registry.run_script", fake)
    return asyncio.run(Registry().execute("net.adapters", "network"))


def test_facts_point_to_their_run(monkeypatch):
    result = execute_with(monkeypatch, [ADAPTER])
    assert (result.run.status, result.run.source) == (ToolStatus.OK, "real")
    assert [(fact.id, fact.run_id) for fact in result.facts] == [("F1", result.run.id)]
    assert result.limitation is None


@pytest.mark.parametrize(
    ("answer", "status"),
    [
        (powershell.ScriptDenied(), "denied"),
        (powershell.PowerShellBlocked(), "denied"),
        (TimeoutError(), "timeout"),
        (powershell.ScriptError(), "failed"),
        ([ADAPTER | {"extra": 1}], "failed"),  # datos con otra forma
    ],
)
def test_what_could_not_be_read_is_a_limitation(monkeypatch, answer, status):
    result = execute_with(monkeypatch, answer)
    assert result.run.status == status
    assert result.facts == []
    assert result.limitation.run_id == result.run.id


def test_blocked_powershell_has_its_own_reason(monkeypatch):
    result = execute_with(monkeypatch, powershell.PowerShellBlocked())
    assert "no permite usar PowerShell" in result.limitation.reason


def test_numbers_are_not_repeated(monkeypatch):
    async def fake(*_):
        return [ADAPTER]

    async def twice():
        registry = Registry()
        return [await registry.execute("net.adapters", "network") for _ in range(2)]

    monkeypatch.setattr("sentinel.tools.registry.run_script", fake)
    first, second = asyncio.run(twice())
    assert first.run.id != second.run.id
    assert first.facts[0].id != second.facts[0].id


def test_params_are_checked_by_their_model(no_process):
    spec = replace(CATALOG["net.adapters"], params=NameParams)
    with pytest.raises(ToolRejected):
        asyncio.run(Registry({spec.name: spec}).execute(spec.name, "network", {"name": 5}))


# --- Datos personales ---

@pytest.mark.parametrize(
    ("text", "expected"),
    [
        (r"C:\Users\Persona Falsa\app.exe", r"C:\Users\[usuario]\app.exe"),
        ("Usuario S-1-5-21-111-222-333-1001", "Usuario [sid]"),
        ("MAC 00-1A-2B-3C-4D-5E", "MAC [mac]"),
        ("mac 00:1a:2b:3c:4d:5e.", "mac [mac]."),
        ("192.168.1.34", "192.168.1.34"),  # la IP interna hace falta
        ("fe80::1a2b:3c4d:5e6f:7a8b", "fe80::1a2b:3c4d:5e6f:7a8b"),
    ],
)
def test_personal_data_is_hidden(text, expected):
    assert redact(text) == expected
    assert redact([{"value": text, "number": 3}]) == [{"value": expected, "number": 3}]


# --- Leer los adaptadores ---

def adapters(*changes):
    return read_adapters([AdapterRow(**ADAPTER | change) for change in changes])


def test_adapter_states():
    facts = adapters({}, {"media": 2}, {"admin": 2, "media": 2})
    assert [fact["data"]["state"] for fact in facts] == ["connected", "disconnected", "disabled"]


def test_a_disabled_adapter_only_matters_without_another():
    disabled = {"admin": 2, "media": 2}
    assert not any(fact["relevant"] for fact in adapters({}, disabled))
    assert adapters(disabled)[0]["relevant"]


def test_virtual_and_bluetooth_adapters_are_ignored():
    assert len(adapters({}, {"physical": False}, {"medium": 10})) == 1


def test_no_adapter_is_a_fact():
    assert [fact["kind"] for fact in adapters({"physical": False})] == ["net.no_adapter"]
    assert [fact["kind"] for fact in read_adapters([])] == ["net.no_adapter"]


# --- Leer la configuración IP ---

def ip_config(address="192.168.1.34", state=4, **changes):
    row = {
        "name": "Wi-Fi", "physical": True, "dhcp": True,
        "addresses": [{"address": address, "prefix": 24, "state": state}],
        "gateways": ["192.168.1.1"], "dns": ["192.168.1.1"],
    }
    return read_ip_config([IpConfigRow.model_validate(row | changes)])


def test_normal_address():
    address, gateway = ip_config()
    assert (address["kind"], gateway["kind"]) == ("net.ip_address", "net.gateway")
    assert not address["relevant"] and not gateway["relevant"]


def test_strange_addresses():
    automatic = ip_config(address="169.254.10.20", gateways=[])
    assert automatic[0]["data"]["addresses"][0]["automatic"]
    assert all(fact["relevant"] for fact in automatic)
    duplicate = ip_config(state=2)[0]
    assert duplicate["data"]["addresses"][0]["duplicate"] and duplicate["relevant"]
    assert ip_config(addresses=[])[0]["relevant"]


def test_virtual_adapter_only_counts_with_a_gateway():
    assert ip_config(physical=False, gateways=[]) == []
    assert len(ip_config(physical=False)) == 2
