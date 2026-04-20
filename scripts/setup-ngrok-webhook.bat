@echo off
echo 🚀 Setting up ngrok for Stripe webhook testing...

REM Check if ngrok is installed
ngrok version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ngrok not found. Installing...
    npm install -g ngrok
)

echo.
echo 📝 Make sure your dev server is running on port 3000
echo If not, run: npm run dev
echo.

set /p serverRunning="Is your dev server running on port 3000? (y/n): "
if /i "%serverRunning%" neq "y" (
    echo ❌ Please start your dev server first: npm run dev
    pause
    exit /b 1
)

echo.
echo 🔧 Starting ngrok tunnel for port 3000...

REM Start ngrok in background
start /b ngrok http 3000

REM Wait for ngrok to start
timeout /t 5 >nul

REM Get the ngrok URL
echo 🌐 Getting ngrok URL...
for /f "tokens=2 delims=" %%a in ('curl -s http://127.0.0.1:4040/api/tunnels ^| findstr "https"') do (
    set NGROK_URL=%%a
)

if defined NGROK_URL (
    echo ✅ ngrok tunnel created successfully!
    echo 🌐 Your ngrok URL: %NGROK_URL%
    
    set WEBHOOK_URL=%NGROK_URL%/api/stripe/webhook
    echo 🔗 Webhook URL for Stripe: %WEBHOOK_URL%
    
    REM Update environment file
    if exist "config\secrets\.env.local" (
        echo 📝 Updating .env.local with ngrok URL...
        powershell -Command "(Get-Content 'config\secrets\.env.local') -replace 'NEXT_PUBLIC_APP_URL=.*', 'NEXT_PUBLIC_APP_URL=\"%NGROK_URL%\"' | Set-Content 'config\secrets\.env.local'"
        echo ✅ Updated .env.local with ngrok URL
    )
    
    echo.
    echo 📋 Next Steps:
    echo 1. Go to Stripe Dashboard → Webhooks
    echo 2. Add endpoint: %WEBHOOK_URL%
    echo 3. Select events: checkout.session.completed, customer.subscription.*
    echo 4. Copy webhook secret to STRIPE_WEBHOOK_SECRET
    echo 5. Test checkout flow!
    echo.
    echo 🔄 ngrok is running. Press Ctrl+C to stop.
    pause
) else (
    echo ❌ Failed to get ngrok URL
    pause
)
