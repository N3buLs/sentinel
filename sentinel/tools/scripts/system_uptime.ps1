# Cuánto hace que se inició Windows. Solo lectura.

$started = (Get-CimInstance Win32_OperatingSystem).LastBootUpTime
[pscustomobject]@{ minutes = [int](New-TimeSpan -Start $started -End (Get-Date)).TotalMinutes }
