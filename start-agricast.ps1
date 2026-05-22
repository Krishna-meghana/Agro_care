$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$url = "http://localhost:3000"
$nodeCandidates = @(
  "C:\Program Files\nodejs\node.exe",
  "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
)
Add-Type -AssemblyName System.Windows.Forms

function Test-AppRunning {
  try {
    $response = Invoke-WebRequest -UseBasicParsing "$url/api/ai-status" -TimeoutSec 2
    return $response.StatusCode -eq 200
  } catch {
    return $false
  }
}

if (-not (Test-AppRunning)) {
  $node = $nodeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $node) {
    [System.Windows.Forms.MessageBox]::Show("Node.js was not found. Install Node.js or run npm start from C:\crop2.", "AgriCast Crop Doctor")
    exit 1
  }

  Start-Process -FilePath $node -ArgumentList "server.js" -WorkingDirectory $root -WindowStyle Hidden
  Start-Sleep -Seconds 2
}

Start-Process $url
