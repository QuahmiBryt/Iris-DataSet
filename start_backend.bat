@echo off
echo Starting Iris Intelligence Lab - Backend (FastAPI)...
cd /d "%~dp0"
if exist "backend\venv\Scripts\python.exe" (
    backend\venv\Scripts\python.exe -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload
) else (
    python -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload
)
pause
