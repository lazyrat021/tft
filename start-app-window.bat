@echo off
chcp 65001 >nul
title TFT Quick Comps (App Window)
cd /d "%~dp0"
echo Starting TFT Quick Comps in standalone Windows App mode...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765 -OpenAppWindow
pause
