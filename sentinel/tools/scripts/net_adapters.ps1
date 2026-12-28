# Adaptadores de red del equipo. Solo lectura.
# Los estados se leen como números: así no dependen del idioma de Windows.

Get-NetAdapter | ForEach-Object {
    [pscustomobject]@{
        name        = $_.Name
        description = $_.InterfaceDescription
        physical    = $_.HardwareInterface
        medium      = [int]$_.NdisPhysicalMedium     # 9 wifi, 10 bluetooth, 14 cable
        admin       = [int]$_.InterfaceAdminStatus   # 1 activado, 2 desactivado
        media       = [int]$_.MediaConnectionState   # 1 conectado, 2 sin conexión
    }
}
