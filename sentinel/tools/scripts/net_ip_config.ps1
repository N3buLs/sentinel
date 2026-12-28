# Dirección IP, puerta de enlace y DNS de cada adaptador conectado. Solo lectura.

# Se leen las listas enteras y se filtran después: pedir algo que no existe da error.
$physical = @((Get-NetAdapter | Where-Object HardwareInterface).ifIndex)
$addresses = Get-NetIPAddress -AddressFamily IPv4
$routes = Get-NetRoute -AddressFamily IPv4 | Where-Object DestinationPrefix -eq '0.0.0.0/0'
$dns = Get-DnsClientServerAddress -AddressFamily IPv4

# El número 1 es la conexión del equipo consigo mismo: no interesa.
Get-NetIPInterface -AddressFamily IPv4 |
    Where-Object { [int]$_.ConnectionState -eq 1 -and $_.ifIndex -ne 1 } |
    ForEach-Object {
        $index = $_.ifIndex
        [pscustomobject]@{
            name      = $_.InterfaceAlias
            physical  = $physical -contains $index
            dhcp      = [int]$_.Dhcp -eq 1
            addresses = @($addresses | Where-Object InterfaceIndex -eq $index | ForEach-Object {
                [pscustomobject]@{
                    address = $_.IPAddress
                    prefix  = [int]$_.PrefixLength
                    state   = [int]$_.AddressState   # 2 duplicada, 4 en uso
                }
            })
            gateways  = @($routes | Where-Object ifIndex -eq $index | ForEach-Object { $_.NextHop })
            dns       = @($dns | Where-Object InterfaceIndex -eq $index | ForEach-Object { $_.ServerAddresses })
        }
    }
