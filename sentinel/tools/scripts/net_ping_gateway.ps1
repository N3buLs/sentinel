# Cuatro pings al router. La dirección sale de la configuración de Windows.

$routes = Get-NetRoute -AddressFamily IPv4 | Where-Object DestinationPrefix -eq '0.0.0.0/0'

# 0.0.0.0 significa que no hay router en medio, como en algunas VPN.
$routes.NextHop | Where-Object { $_ -and $_ -ne '0.0.0.0' } | Select-Object -Unique | ForEach-Object {
    $gateway = $_
    $replies = @(1..4 | ForEach-Object {
        Get-CimInstance Win32_PingStatus -Filter "Address='$gateway' AND Timeout=1000"
    } | Where-Object StatusCode -eq 0)
    [pscustomobject]@{
        gateway = $gateway
        sent    = 4
        times   = @($replies | ForEach-Object { [int]$_.ResponseTime })   # milisegundos
    }
}
