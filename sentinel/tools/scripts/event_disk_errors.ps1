# Errores de disco que ha apuntado Windows. Solo lectura.
# 7 sectores dañados, 11 y 51 fallos al leer o escribir, 52 el disco avisa de que va a fallar,
# 55 archivos dañados, 153 operaciones repetidas.

try {
    $events = Get-WinEvent -FilterHashtable @{
        LogName      = 'System'
        ProviderName = 'disk', 'Ntfs'
        Id           = 7, 11, 51, 52, 55, 153
        StartTime    = (Get-Date) - (New-TimeSpan -Days $params.days)
    } -MaxEvents 200
} catch {
    # Que no haya eventos no es un fallo, pero Windows lo cuenta como error.
    if ($_.FullyQualifiedErrorId -notlike 'NoMatchingEventsFound*') { throw }
    $events = @()
}

$events | ForEach-Object {
    [pscustomobject]@{ event = [int]$_.Id; time = Get-Date $_.TimeCreated -Format o }
}
