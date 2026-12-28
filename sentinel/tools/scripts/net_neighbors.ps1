# Si el router aparece en la red, aunque no conteste al ping. Solo lectura.

$routes = Get-NetRoute -AddressFamily IPv4 | Where-Object DestinationPrefix -eq '0.0.0.0/0'
$neighbors = Get-NetNeighbor -AddressFamily IPv4

$routes | Where-Object NextHop -ne '0.0.0.0' | ForEach-Object {
    $route = $_
    $neighbor = $neighbors |
        Where-Object { $_.IPAddress -eq $route.NextHop -and $_.ifIndex -eq $route.ifIndex }
    [pscustomobject]@{
        gateway = $route.NextHop
        # 0 y 1 sin respuesta, 2 a 4 visto hace un rato, 5 y 6 visible ahora
        state   = if ($neighbor) { [int]$neighbor.State } else { 0 }
    }
}
