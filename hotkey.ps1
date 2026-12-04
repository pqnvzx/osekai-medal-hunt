param([int]$BridgeProcessId = 0)
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class HuntKeys {
 [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int key);
}
'@
$pairing = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'data\pairing-key.txt') -Raw).Trim()
Write-Host 'Osekai Hunt: Ctrl+Alt+N = next / Ctrl+Alt+P = previous. Close start.cmd to stop.'
$wasDown = $false
$wasPrevious = $false
while ($true) {
 if ($BridgeProcessId -gt 0 -and -not (Get-Process -Id $BridgeProcessId -ErrorAction SilentlyContinue)) { break }
 $down = ([HuntKeys]::GetAsyncKeyState(0x11) -band 0x8000) -and ([HuntKeys]::GetAsyncKeyState(0x12) -band 0x8000) -and ([HuntKeys]::GetAsyncKeyState(0x4E) -band 0x8000)
 $previous = ([HuntKeys]::GetAsyncKeyState(0x11) -band 0x8000) -and ([HuntKeys]::GetAsyncKeyState(0x12) -band 0x8000) -and ([HuntKeys]::GetAsyncKeyState(0x50) -band 0x8000)
 $route = $null
 if ($down -and -not $wasDown) { $route = 'skip' }
 elseif ($previous -and -not $wasPrevious) { $route = 'previous' }
 if ($route) {
  try { Invoke-RestMethod -Uri ('http://127.0.0.1:24051/' + $route) -Method Post -Headers @{'X-Osekai-Key'=$pairing} -ContentType 'application/json' -Body '{}' -TimeoutSec 2 | Out-Null } catch { Write-Warning $_.Exception.Message }
 }
 $wasDown = $down
 $wasPrevious = $previous
 Start-Sleep -Milliseconds 35
}
