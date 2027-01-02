# Cortes del wifi que ha apuntado Windows. Solo lectura.

$since = (Get-Date) - (New-TimeSpan -Hours $params.hours)
try {
    $drops = Get-WinEvent -FilterHashtable @{
        LogName = 'Microsoft-Windows-WLAN-AutoConfig/Operational'; Id = 8003; StartTime = $since
    } -MaxEvents 200
} catch {
    # Sin cortes, o sin wifi: un equipo de cable no tiene este registro.
    if ($_.FullyQualifiedErrorId -notmatch '^NoMatching(Events|Logs)Found') { throw }
    $drops = @()
}

# Al suspender el equipo también se corta el wifi, y eso no es una avería.
try {
    $sleeps = Get-WinEvent -FilterHashtable @{
        LogName = 'System'; ProviderName = 'Microsoft-Windows-Kernel-Power'
        Id = 42, 506; StartTime = $since
    } -MaxEvents 200
} catch {
    if ($_.FullyQualifiedErrorId -notlike 'NoMatchingEventsFound*') { throw }
    $sleeps = @()
}

$drops | ForEach-Object {
    $drop = $_.TimeCreated
    $near = @($sleeps | Where-Object {
        $seconds = (New-TimeSpan -Start $_.TimeCreated -End $drop).TotalSeconds
        $seconds -gt -60 -and $seconds -lt 60
    })
    [pscustomobject]@{ time = Get-Date $drop -Format o; sleeping = $near.Count -gt 0 }
}
