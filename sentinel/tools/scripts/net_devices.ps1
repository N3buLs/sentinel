# Tarjetas de red que detecta Windows, también las que no tienen controlador. Solo lectura.

# Una tarjeta sin controlador no aparece como "Net": se reconoce por su clase PCI (02 = red).
Get-CimInstance Win32_PnPEntity -Filter "PNPClass='Net' OR ConfigManagerErrorCode<>0" |
    Where-Object { $_.PNPClass -eq 'Net' -or $_.CompatibleID -match '^PCI\\CC_02' } |
    ForEach-Object {
        [pscustomobject]@{
            name     = "$($_.Name)"
            physical = $_.PNPDeviceID -match '^(PCI|USB|SD|PCMCIA)\\'   # el resto son virtuales
            problem  = [int]$_.ConfigManagerErrorCode                   # 0 es que todo va bien
        }
    }
