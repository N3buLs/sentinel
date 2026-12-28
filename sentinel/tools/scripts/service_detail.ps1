# Estado de los servicios pedidos. Solo lectura: no arranca ni detiene ninguno.

Get-CimInstance Win32_Service |
    Where-Object { $params.names -contains $_.Name } |
    ForEach-Object {
        [pscustomobject]@{
            name    = $_.Name
            title   = $_.DisplayName
            running = $_.State -eq 'Running'
            start   = $_.StartMode   # Auto, Manual o Disabled
        }
    }
