$GarageIP = "192.168.1.187"
$Port = 5432

while($true) {
    $connection = Test-NetConnection -ComputerName $GarageIP -Port $Port -ErrorAction SilentlyContinue
    
    if ($connection.TcpTestSucceeded) {
        # Optional: Log success to console
        Write-Host "Garage Engine (.187) is ONLINE" -ForegroundColor Green
    } else {
        # Trigger Windows Notification
        powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('CRITICAL: Garage Database (.187) is OFFLINE. Run start-db via SSH.', 'AIBRY Watchdog')"
        Write-Host "ALERT: Garage Engine (.187) is OFFLINE" -ForegroundColor Red
    }
    
    # Check every 5 minutes
    Start-Sleep -Seconds 300
}