@echo off
echo ========================================================
echo   IRIS INTELLIGENCE LAB - Fullstack Launcher
echo ========================================================
echo Starting Python ML Backend on port 8000...
start "Iris Backend (FastAPI)" cmd /k "cd /d %~dp0 && backend\venv\Scripts\python.exe -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload"

echo Starting React Frontend on port 5173...
start "Iris Frontend (Vite)" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo Both servers launched! Open: http://localhost:5173
echo.
pause
