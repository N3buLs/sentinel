# Los programas que más procesador, memoria y disco usan, en tres tramos seguidos. Solo lectura.
# No se lee con qué parámetros se abrieron: podrían llevar contraseñas.

# Igual que en system_load: se mide a la vez y sin el arranque de las demás consultas.
Start-Sleep -Seconds 2

$cores = [int](Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors

# SENTINEL y todo lo que ha abierto: se marca para no culparlo a él
$list = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId
$own = @{ [int]($list | Where-Object ProcessId -eq $PID).ParentProcessId = $true }
foreach ($level in 1..4) {
    foreach ($item in $list) {
        if ($own[[int]$item.ParentProcessId]) { $own[[int]$item.ProcessId] = $true }
    }
}

$before = $null
foreach ($reading in 0..3) {
    if ($reading) { Start-Sleep -Milliseconds 1200 }
    $now = @{}
    $programs = @{}
    foreach ($item in Get-CimInstance Win32_PerfRawData_PerfProc_Process) {
        $id = [int]$item.IDProcess
        if ($id -eq 0) { continue }   # el total y el tiempo libre
        $now[$id] = $item
        if (-not $before) { continue }

        # Un programa puede tener muchos procesos: chrome, chrome#1, chrome#2...
        $name = $item.Name -replace '#\d+$', ''
        # WmiPrvSE es quien contesta a estas mismas consultas
        $is_own = [bool]$own[$id] -or $name -match '^(WmiPrvSE|ollama.*|llama.*)$'
        $key = "$name|$is_own"
        if (-not $programs[$key]) {
            $programs[$key] = @{ cpu = 0.0; memory = 0.0; disk = 0.0; count = 0; name = $name; own = $is_own }
        }
        $program = $programs[$key]
        $program.count += 1
        $program.memory += $item.WorkingSetPrivate / 1MB
        $old = $before[$id]
        if ($old) {
            $time = $item.Timestamp_Sys100NS - $old.Timestamp_Sys100NS
            $program.cpu += 100 * ($item.PercentProcessorTime - $old.PercentProcessorTime) / $time / $cores
            $bytes = $item.IOReadBytesPersec + $item.IOWriteBytesPersec - $old.IOReadBytesPersec - $old.IOWriteBytesPersec
            $program.disk += $bytes / 1MB / ($time / 10000000)
        }
    }
    if ($before) {
        # Basta con los primeros de cada cosa
        $rows = $programs.Values | ForEach-Object { [pscustomobject]$_ }
        $top = @($rows | Sort-Object cpu -Descending | Select-Object -First 5)
        $top += $rows | Sort-Object memory -Descending | Select-Object -First 5
        $top += $rows | Sort-Object disk -Descending | Select-Object -First 5
        $top += $rows | Where-Object own
        $top | Sort-Object name, own -Unique | ForEach-Object {
            [pscustomobject]@{
                sample = $reading; name = $_.name; own = $_.own; count = $_.count
                cpu = $_.cpu; memory_mb = $_.memory; disk_mbs = $_.disk
            }
        }
    }
    $before = $now
}
