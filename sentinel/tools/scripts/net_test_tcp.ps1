# Abre una conexión con un destino de la lista y la cierra. No envía ningún dato.

# 8 segundos: a Windows le da tiempo a intentarlo varias veces si la red es muy lenta.
$client = [Net.Sockets.TcpClient]::new()
$start = Get-Date
try {
    $status = if ($client.ConnectAsync($params.destination, 443).Wait(8000)) { 'connected' } else { 'timeout' }
} catch { $status = 'error' }

[pscustomobject]@{
    destination = $params.destination
    status      = $status
    ms          = [int]((Get-Date) - $start).TotalMilliseconds
}
