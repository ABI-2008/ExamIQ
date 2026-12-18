@echo off
title JM Vertex ExamIQ - Full Stack Launcher
color 0B
cd /d "%~dp0"

echo ======================================================================
echo           JM Vertex ExamIQ - Full Stack Launcher
echo ======================================================================
echo.

:: Check Python installation
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.9+ and try again.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Preparing the project virtual environment...
    python -m venv .venv
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Could not create the project virtual environment.
        pause
        exit /b 1
    )
)

echo [1/3] Installing backend and frontend dependencies...
"%CD%\.venv\Scripts\python.exe" -m pip install -r requirements.txt -r requirements-backend.txt --quiet
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
)

echo.
echo [2/3] Using the project virtual environment
echo.
echo [3/3] Launching FastAPI Backend (Port 8000) & Flask Frontend (Port 3000)...
echo.

"%CD%\.venv\Scripts\python.exe" run_all.py

pause

