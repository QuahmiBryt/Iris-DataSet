@echo off
echo ========================================================
echo   IRIS INTELLIGENCE LAB - Push to GitHub
echo ========================================================
echo Target: https://github.com/QuahmiBryt/Iris-DataSet.git
echo.
set /p GITHUB_TOKEN="Enter your GitHub Personal Access Token (PAT): "
if "%GITHUB_TOKEN%"=="" (
    echo Error: No token entered.
    pause
    exit /b
)
cd /d "%~dp0"
backend\venv\Scripts\python.exe push_with_token.py %GITHUB_TOKEN%
pause
