@echo off
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo Node.js is not installed or is not available on PATH.
    echo.
    echo Install Node.js LTS from:
    echo https://nodejs.org
    echo.
    echo After installing, close this window, reopen VS Code, and run this file again.
    pause
    exit /b 1
)

echo Starting Academic Portal backend...
echo Open http://localhost:3000 in your browser.
echo.
node server.js
pause
