# DesignOS Secrets Setup Script (PowerShell)
# This script helps set up secure environment variables for development

param(
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$SecretsDir = "config\secrets"
$EnvExample = "..\.env.example"
$EnvLocal = "$SecretsDir\.env.local"

Write-Host "🔐 DesignOS Secrets Setup" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan

# Check if secrets directory exists
if (-not (Test-Path $SecretsDir)) {
    Write-Host "❌ Secrets directory not found at $SecretsDir" -ForegroundColor Red
    Write-Host "Please run this script from the project root" -ForegroundColor Red
    exit 1
}

# Check if .env.local already exists
if ((Test-Path $EnvLocal) -and -not $Force) {
    Write-Host "⚠️  .env.local already exists at $EnvLocal" -ForegroundColor Yellow
    $response = Read-Host "Do you want to overwrite it? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "❌ Setup cancelled" -ForegroundColor Red
        exit 1
    }
}

# Copy example file
if (Test-Path $EnvExample) {
    Copy-Item $EnvExample $EnvLocal -Force
    Write-Host "✅ Copied .env.example to $EnvLocal" -ForegroundColor Green
} else {
    Write-Host "❌ .env.example not found at $EnvExample" -ForegroundColor Red
    exit 1
}

# Set secure permissions
try {
    $acl = Get-Acl $EnvLocal
    $acl.SetAccessRuleProtection($true, $false)
    $rule = New-Object System.Security.AccessControl.FileSystemAccessRule(
        [System.Security.Principal.WindowsIdentity]::GetCurrent().Name,
        "FullControl",
        "Allow"
    )
    $acl.SetAccessRule($rule)
    Set-Acl $EnvLocal $acl
    Write-Host "🔒 Set secure permissions on $EnvLocal" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Could not set secure permissions (may need admin rights)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Edit $EnvLocal with your actual API keys and secrets"
Write-Host "2. Never commit this file to version control"
Write-Host "3. Use environment variables in production deployments"
Write-Host ""
Write-Host "📝 Edit the file now:" -ForegroundColor Cyan
Write-Host "   notepad $EnvLocal"
Write-Host ""
Write-Host "✅ Secrets setup complete!" -ForegroundColor Green
