# Servicios que no han arrancado o no han contestado en las últimas horas. Solo lectura.

# Unos eventos guardan el nombre corto del servicio y otros el que se ve en pantalla.
$names = @{}
Get-CimInstance Win32_Service | Where-Object { $params.names -contains $_.Name } | ForEach-Object {
    $names[$_.Name] = $_.Name
    $names[$_.DisplayName] = $_.Name
}

try {
    $events = Get-WinEvent -FilterHashtable @{
        LogName      = 'System'
        ProviderName = 'Service Control Manager'
        Id           = 7000, 7001, 7009, 7011
        StartTime    = (Get-Date) - (New-TimeSpan -Hours $params.hours)
    }
} catch {
    # Que no haya eventos no es un fallo, pero Windows lo cuenta como error.
    if ($_.FullyQualifiedErrorId -notlike 'NoMatchingEventsFound*') { throw }
    $events = @()
}

$events | ForEach-Object {
    # En 7009 y 7011 el primer dato es el tiempo de espera y el segundo, el servicio.
    $position = if ($_.Id -in 7009, 7011) { 1 } else { 0 }
    $name = $names["$($_.Properties[$position].Value)"]
    if ($name) {
        [pscustomobject]@{
            service = $name
            event   = [int]$_.Id
            time    = Get-Date $_.TimeCreated -Format o
        }
    }
}
