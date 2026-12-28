# Pregunta la dirección de una página al DNS configurado o a uno público. Solo lectura.

if ($params.server) {
    $servers = @($params.server)
} else {
    # Los DNS de la conexión que usa Windows para salir. Se le preguntan a ellos directamente
    # porque Windows guarda respuestas anteriores y podría contestar con el DNS caído.
    $route = Get-NetRoute -AddressFamily IPv4 | Where-Object DestinationPrefix -eq '0.0.0.0/0' |
        Sort-Object { $_.RouteMetric + $_.InterfaceMetric } | Select-Object -First 1
    $servers = @(Get-DnsClientServerAddress |
        Where-Object { $route -and $_.InterfaceIndex -eq $route.ifIndex } |
        ForEach-Object { $_.ServerAddresses } |
        Where-Object { $_ -notlike 'fec0:*' })   # las que pone Windows cuando no hay ninguna
}

$start = Get-Date
if ($servers) {
    try {
        $answer = Resolve-DnsName $params.name -Type A -Server $servers -DnsOnly -QuickTimeout
        $status = if ($answer.Type -contains 'A') { 'resolved' } else { 'not_found' }
    } catch {
        # Se mira el número del error, que no cambia con el idioma.
        $status = switch ($_.Exception.NativeErrorCode) {
            9003 { 'not_found' }
            1460 { 'timeout' }
            default { 'error' }
        }
    }
} else { $status = 'no_server' }

[pscustomobject]@{
    name    = $params.name
    public  = [bool]$params.server
    servers = $servers
    status  = $status
    ms      = [int]((Get-Date) - $start).TotalMilliseconds
}
