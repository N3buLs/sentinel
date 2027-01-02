# Carga del procesador, la memoria y el disco de Windows en tres tramos seguidos. Solo lectura.
# Los contadores de Windows solo suben: el uso de un tramo es lo que ha subido entre dos lecturas.

# Primero se espera: las demás consultas acaban de arrancar y falsearían la medida.
Start-Sleep -Seconds 2

$drive = $env:SystemDrive
$total_mb = [int]((Get-CimInstance Win32_OperatingSystem).TotalVisibleMemorySize / 1024)
$cores = [int](Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors

$before = $null
foreach ($reading in 0..3) {
    if ($reading) { Start-Sleep -Milliseconds 1500 }
    $cpu = Get-CimInstance Win32_PerfRawData_PerfOS_Processor -Filter "Name='_Total'"
    $disk = Get-CimInstance Win32_PerfRawData_PerfDisk_LogicalDisk -Filter "Name='$drive'"
    if ($before) {
        $cpu_time = $cpu.Timestamp_Sys100NS - $before.cpu.Timestamp_Sys100NS
        $disk_time = $disk.Timestamp_Sys100NS - $before.disk.Timestamp_Sys100NS
        $moves = $disk.AvgDisksecPerTransfer_Base - $before.disk.AvgDisksecPerTransfer_Base
        $waited = ($disk.AvgDisksecPerTransfer - $before.disk.AvgDisksecPerTransfer) / $disk.Frequency_PerfTime
        $system = Get-CimInstance Win32_PerfFormattedData_PerfOS_System
        $memory = Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
        [pscustomobject]@{
            # El contador del procesador y el del disco suben cuando NO trabajan
            cpu_idle   = 100 * ($cpu.PercentProcessorTime - $before.cpu.PercentProcessorTime) / $cpu_time
            disk_idle  = 100 * ($disk.PercentIdleTime - $before.disk.PercentIdleTime) / $disk_time
            disk_ms    = if ($moves) { 1000 * $waited / $moves } else { 0 }
            disk_moves = $moves
            disk_queue = [int]$disk.CurrentDiskQueueLength
            waiting    = [int]$system.ProcessorQueueLength
            cores      = $cores
            total_mb   = $total_mb
            free_mb    = [int]$memory.AvailableMBytes
            pages      = [int]$memory.PagesPersec
        }
    }
    $before = @{ cpu = $cpu; disk = $disk }
}
