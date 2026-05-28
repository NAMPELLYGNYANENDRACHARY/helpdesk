@echo off
REM HealthDesk Quick Start Script (Windows)
REM This script automates the entire setup process

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║           HealthDesk - Quick Start Setup 🚀               ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

REM Check if MongoDB is running
echo [1/5] Checking MongoDB connection...
mongosh --eval "db.version()" >nul 2>&1
if errorlevel 1 (
    echo ❌ MongoDB is not running!
    echo    Please start MongoDB first:
    echo    - Windows Services ^> MongoDB Server ^> Start
    echo    - Or run: mongod
    pause
    exit /b 1
)
echo ✅ MongoDB is running

REM Backend setup
echo.
echo [2/5] Setting up Django backend...
cd backend
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\Activate.bat
pip install -q -r requirements.txt
echo ✅ Backend dependencies installed

REM Initialize MongoDB indexes
echo.
echo [3/5] Initializing MongoDB indexes...
python -c "from apps.users.models import UserDocument; UserDocument.ensure_indexes(); print('✅ MongoDB indexes created!')"

REM Start Django in background
echo.
echo [4/5] Starting Django development server...
start cmd /k "python manage.py runserver"
echo ✅ Django started on http://localhost:8000

REM Frontend setup
echo.
echo [5/5] Setting up Angular frontend...
cd ..\frontend
if not exist node_modules (
    echo Installing npm dependencies...
    call npm install -q
)
echo ✅ Frontend dependencies installed

REM Start Angular in background
echo.
echo Starting Angular development server...
start cmd /k "npm start"
echo ✅ Angular started on http://localhost:4200

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║              Setup Complete! 🎉                           ║
echo ╠═══════════════════════════════════════════════════════════╣
echo ║  Frontend:  http://localhost:4200                         ║
echo ║  Backend:   http://localhost:8000                         ║
echo ║  Admin:     http://localhost:8000/admin                   ║
echo ║                                                           ║
echo ║  • Open http://localhost:4200/register to create account  ║
echo ║  • Or http://localhost:4200/login to sign in              ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.
pause
