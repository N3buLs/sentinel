# Proxy del usuario y si contesta. Lee una sola clave del registro y no cambia nada.

$settings = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'
$enabled = $settings.ProxyEnable -eq 1 -and [bool]$settings.ProxyServer
$server = $null
$status = $null

if ($enabled) {
    # Puede ser "servidor:puerto" o una lista: "http=servidor:puerto;https=servidor:puerto".
    $entries = $settings.ProxyServer -split ';'
    $entry = @($entries -like 'https=*') + @($entries) | Select-Object -First 1
    $server = $entry -replace '^\w+=' -replace '^\w+://' -replace '/.*$'
    $address, $port = $server -split ':'
    if (-not $port) { $port = 80 }

    $client = [Net.Sockets.TcpClient]::new()
    try {
        $status = if ($client.ConnectAsync($address, [int]$port).Wait(8000)) { 'connected' } else { 'timeout' }
    } catch { $status = 'error' }
}

[pscustomobject]@{
    enabled   = $enabled
    server    = $server
    status    = $status
    automatic = [bool]$settings.AutoConfigURL   # configurado con un archivo de internet
}
