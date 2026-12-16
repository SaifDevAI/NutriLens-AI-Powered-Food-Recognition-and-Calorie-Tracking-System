$ErrorActionPreference = "Stop"
$service = Get-Service -Name MongoDB -ErrorAction SilentlyContinue
if (!$service) { throw "Install the signed MongoDB Community Server MSI with the MongoDB service selected." }
if ($service.Status -ne "Running") {
    Start-Service -Name MongoDB
    $service.WaitForStatus("Running", "00:00:30")
}
& "$PSScriptRoot/.venv/Scripts/python.exe" "$PSScriptRoot/database.py"
