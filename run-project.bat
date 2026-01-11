@echo off
setlocal enabledelayedexpansion
title AI Portfolio Generator - Setup & Run
color 0A

echo ========================================
echo   AI Portfolio Generator
echo   Automated Setup and Run Script
echo ========================================
echo.

REM Check if Node.js is installed
echo [1/7] Checking Node.js installation...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo Minimum version required: v18.0.0
    pause
    exit /b 1
)

node --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo [OK] Node.js found: %NODE_VERSION%
) else (
    echo [ERROR] Node.js is not properly installed!
    pause
    exit /b 1
)
echo.

REM Kill existing processes on ports 5000 and 3000
echo [2/7] Checking for existing servers...
echo [INFO] Checking port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000 ^| findstr LISTENING') do (
    echo [INFO] Found process on port 5000, killing PID: %%a
    taskkill /F /PID %%a >nul 2>&1
    if !ERRORLEVEL! EQU 0 (
        echo [OK] Process killed successfully
    )
)

echo [INFO] Checking port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo [INFO] Found process on port 3000, killing PID: %%a
    taskkill /F /PID %%a >nul 2>&1
    if !ERRORLEVEL! EQU 0 (
        echo [OK] Process killed successfully
    )
)

REM Also kill any node processes that might be holding ports
echo [INFO] Cleaning up any remaining Node processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM nodemon.cmd >nul 2>&1

timeout /t 3 >nul
echo [OK] Ports cleared!
echo.

REM Check and install backend dependencies
echo [3/7] Checking backend dependencies...
cd backend
if not exist "node_modules" (
    echo [INFO] Backend dependencies not found. Installing...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install backend dependencies!
        cd ..
        pause
        exit /b 1
    )
    echo [OK] Backend dependencies installed successfully!
) else (
    echo [OK] Backend dependencies already installed.
)
cd ..
echo.

REM Check and install frontend dependencies
echo [4/7] Checking frontend dependencies...
cd frontend
if not exist "node_modules" (
    echo [INFO] Frontend dependencies not found. Installing...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install frontend dependencies!
        cd ..
        pause
        exit /b 1
    )
    echo [OK] Frontend dependencies installed successfully!
) else (
    echo [OK] Frontend dependencies already installed.
)
cd ..
echo.

REM Create necessary directories
echo [5/7] Creating necessary directories...
if not exist "backend\uploads" (
    mkdir "backend\uploads"
    echo [OK] Created uploads directory
)
if not exist "backend\uploads\profile-pics" (
    mkdir "backend\uploads\profile-pics"
    echo [OK] Created profile-pics directory
)
echo [OK] Directories ready!
echo.

REM Check for .env file
echo [6/7] Checking environment configuration...
if not exist "backend\.env" (
    echo [WARNING] .env file not found in backend folder!
    echo [INFO] Creating .env file template...
    (
        echo PORT=5000
        echo MONGODB_URI=your_mongodb_connection_string_here
        echo GEMINI_API_KEY=your_gemini_api_key_here
        echo JWT_SECRET=your_jwt_secret_here
    ) > "backend\.env"
    echo [INFO] Please update backend\.env with your actual values!
    echo [INFO] Required: MONGODB_URI, GEMINI_API_KEY, JWT_SECRET
    echo.
    timeout /t 3 >nul
)
echo [OK] Environment configuration checked!
echo.

REM Start servers
echo [7/7] Starting servers...
echo.
echo ========================================
echo   Starting Backend Server (Port 5000)
echo   Starting Frontend Server (Port 3000)
echo ========================================
echo.
echo [INFO] Press Ctrl+C to stop both servers
echo [INFO] Browser will open automatically in 5 seconds...
echo.

REM Start backend in new window
start "Backend Server" cmd /k "cd backend && npm run dev"

REM Wait a bit for backend to start
timeout /t 3 >nul

REM Start frontend in new window
start "Frontend Server" cmd /k "cd frontend && npm run dev"

REM Wait a bit for frontend to start
timeout /t 5 >nul

REM Open browser
start http://localhost:3000

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
echo.
pause
