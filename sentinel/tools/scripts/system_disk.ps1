# Espacio libre en la unidad de Windows y salud de los discos. Solo lectura.

$drive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$env:SystemDrive'"
[pscustomobject]@{
    drive   = $drive.DeviceID
    size_gb = $drive.Size / 1GB
    free_gb = $drive.FreeSpace / 1GB
    disks   = @(
        Get-CimInstance -Namespace root/Microsoft/Windows/Storage MSFT_PhysicalDisk | ForEach-Object {
            [pscustomobject]@{
                name   = "$($_.FriendlyName)"
                health = [int]$_.HealthStatus   # 0 bien, 1 aviso, 2 mal, 5 no se sabe
                media  = [int]$_.MediaType      # 3 mecánico, 4 SSD
            }
        }
    )
}
