@echo off
chcp 65001 >nul
title TFT Quick Comps Server
cd /d "%~dp0"
echo Starting TFT Quick Comps on http://localhost:8765 ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765 -OpenBrowser
pause
