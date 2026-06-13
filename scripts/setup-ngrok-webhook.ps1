# Ngrok Webhook Setup for Stripe Testing
# This script sets up ngrok tunnel for local webhook testing

Write-Host "🚀 Setting up ngrok for Stripe webhook testing..." -ForegroundColor Green

# Check if ngrok is installed
try {
    $ngrokVersion = ngrok version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ ngrok is installed" -ForegroundColor Green
    } else {
        Write-Host "❌ ngrok not found. Installing..." -ForegroundColor Red
        npm install -g ngrok
    }
} catch {
    Write-Host "❌ ngrok not found. Installing..." -ForegroundColor Red
    npm install -g ngrok
}

# Start your development server first
Write-Host "📝 Make sure your dev server is running on port 3000" -ForegroundColor Yellow
Write-Host "If not, run: npm run dev" -ForegroundColor Yellow

# Ask user to confirm server is running
$serverRunning = Read-Host "Is your dev server running on port 3000? (y/n)"
if ($serverRunning -ne 'y') {
    Write-Host "❌ Please start your dev server first: npm run dev" -ForegroundColor Red
    exit 1
}

# Start ngrok tunnel
Write-Host "🔧 Starting ngrok tunnel for port 3000..." -ForegroundColor Blue

# Start ngrok in background and capture the URL
$ngrokProcess = Start-Process -FilePath "ngrok" -ArgumentList "http 3000" -PassThru -WindowStyle Hidden

# Wait a moment for ngrok to start
Start-Sleep -Seconds 5

# Get the ngrok URL
try {
    $response = Invoke-RestMethod -Uri "http://127.0.0.1:4040/api/tunnels" -Method Get
    $httpsUrl = ($response.tunnels | Where-Object { $_.proto -eq "https" } | Select-Object -FirstProperty).public_url
    
    if ($httpsUrl) {
        Write-Host "✅ ngrok tunnel created successfully!" -ForegroundColor Green
        Write-Host "🌐 Your ngrok URL: $httpsUrl" -ForegroundColor Cyan
        
        # Construct webhook URL
        $webhookUrl = "$httpsUrl/api/stripe/webhook"
        Write-Host "🔗 Webhook URL for Stripe: $webhookUrl" -ForegroundColor Yellow
        
        # Update environment file
        $envFile = "config\secrets\.env.local"
        if (Test-Path $envFile) {
            $content = Get-Content $envFile
            $updatedContent = $content -replace 'STRIPE_WEBHOOK_SECRET=".*"', "STRIPE_WEBHOOK_SECRET=`"replace-me-stripe-webhook-secret`""
            $updatedContent = $updatedContent -replace 'NEXT_PUBLIC_APP_URL=".*"', "NEXT_PUBLIC_APP_URL=`"$httpsUrl`""
            Set-Content -Path $envFile -Value $updatedContent
            Write-Host "📝 Updated .env.local with ngrok URL" -ForegroundColor Green
        }
        
        Write-Host ""
        Write-Host "📋 Next Steps:" -ForegroundColor Cyan
        Write-Host "1. Go to Stripe Dashboard → Webhooks" -ForegroundColor White
        Write-Host "2. Add endpoint: $webhookUrl" -ForegroundColor White
        Write-Host "3. Select events: checkout.session.completed, customer.subscription.*" -ForegroundColor White
        Write-Host "4. Copy webhook secret to STRIPE_WEBHOOK_SECRET" -ForegroundColor White
        Write-Host "5. Test checkout flow!" -ForegroundColor Green
        
        # Keep ngrok running
        Write-Host ""
        Write-Host "🔄 ngrok is running. Press Ctrl+C to stop." -ForegroundColor Yellow
        Wait-Process -Name $ngrokProcess.Id
    } else {
        Write-Host "❌ Failed to get ngrok URL" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Error getting ngrok URL: $_" -ForegroundColor Red
}

# Cleanup on exit
$ngrokProcess | Stop-Process -Force
