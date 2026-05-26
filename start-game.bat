@echo off
cd /d "C:\Users\Momen\OneDrive\my code\My Game Project\Study Quests"
title Study Quests - Game Server

echo ========================================
echo    Study Quests - Game Server
echo ========================================
echo.

:: Check Docker
echo [1/4] Checking Docker...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Starting Docker Desktop...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    echo Waiting for Docker to be ready...
    :wait_docker
    timeout /t 3 /nobreak >nul
    docker info >nul 2>&1
    if %errorlevel% neq 0 goto wait_docker
)
echo Docker is ready!

:: Start containers
echo [2/4] Starting database services...
docker compose up -d
echo Services are ready!

:: Build
echo [3/4] Building project...
call npm run build
if %errorlevel% neq 0 (
    echo Build failed! Check the errors above.
    pause
    exit /b 1
)

:: Start server
cls
echo ========================================
echo    Study Quests - Game Server
echo ========================================
echo.
echo  Open: http://localhost:3000
echo  Login: hero@studyquests.com / quest123
echo.
echo [4/4] Starting server...
echo.
echo  Press Ctrl+C to stop the server
echo ========================================
echo.
call npm start
pause
