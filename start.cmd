@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0repair-settings.ps1"
node bridge\server.mjs --hotkeys
pause
