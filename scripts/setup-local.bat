@echo off
REM Local Development Setup Script for PMPTrackr Frontend (Windows)

echo 🚀 Setting up PMPTrackr Frontend for Local Development

REM Check if .env.local exists
if not exist .env.local (
    echo 📝 Creating .env.local file...
    (
        echo # Local Development Environment
        echo NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
        echo.
        echo # Development Settings
        echo NODE_ENV=development
        echo NEXT_PUBLIC_APP_ENV=local
        echo.
        echo # Optional: Override other settings
        echo # NEXT_PUBLIC_APP_NAME=PMPTrackr Local
        echo # NEXT_PUBLIC_DEBUG=true
    ) > .env.local
    echo ✅ .env.local created successfully
) else (
    echo ✅ .env.local already exists
)

REM Check if backend is accessible (using PowerShell)
echo 🔍 Checking if backend is accessible...
powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:8000/health' -UseBasicParsing | Out-Null; Write-Host '✅ Backend is accessible at http://127.0.0.1:8000' } catch { Write-Host '⚠️  Warning: Backend at http://127.0.0.1:8000 is not accessible' }"

REM Install dependencies if needed
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
) else (
    echo ✅ Dependencies already installed
)

echo.
echo 🎯 Local development setup complete!
echo.
echo Next steps:
echo 1. Make sure your backend is running at http://127.0.0.1:8000
echo 2. Run 'npm run dev' to start the frontend
echo 3. Open http://localhost:3000 in your browser
echo.
echo Environment variables:
echo    API Base URL: http://127.0.0.1:8000
echo    Frontend URL: http://localhost:3000
echo.
pause
