# Programas que han dejado de responder. Solo lectura.

try {
    $events = Get-WinEvent -FilterHashtable @{
        LogName      = 'Application'
        ProviderName = 'Application Hang'
        Id           = 1002
        StartTime    = (Get-Date) - (New-TimeSpan -Hours $params.hours)
    } -MaxEvents 200
} catch {
    # Que no haya eventos no es un fallo, pero Windows lo cuenta como error.
    if ($_.FullyQualifiedErrorId -notlike 'NoMatchingEventsFound*') { throw }
    $events = @()
}

$events | ForEach-Object {
    [pscustomobject]@{
        program = "$($_.Properties[0].Value)"
        time    = Get-Date $_.TimeCreated -Format o
    }
}
