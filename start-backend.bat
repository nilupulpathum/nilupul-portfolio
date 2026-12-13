@echo off
setlocal
cd /d "%~dp0" || exit /b 1

if not exist ".env.local" (
    echo Create .env.local beside this file and add GROQ_API_KEY before starting.
    goto failed
)

where npm.cmd >nul 2>&1 || (
    echo npm is missing. Install Node.js and reopen this launcher.
    goto failed
)
where uv >nul 2>&1 || (
    echo uv is missing. Install uv and reopen this launcher.
    goto failed
)

echo Starting the portfolio at http://localhost:3000
start "Portfolio frontend" cmd.exe /d /c "npm.cmd run dev -- --hostname 127.0.0.1 --port 3000 || pause"
if errorlevel 1 goto failed

title Portfolio avatar backend
echo Starting the avatar backend at http://127.0.0.1:8100
echo Press Ctrl+C in each window to stop both servers.
uv run --project backend --locked --env-file ".env.local" python backend/server.py
if not errorlevel 1 exit /b 0

echo Backend startup failed. Check the error above and make sure uv is installed.
:failed
pause
exit /b 1
