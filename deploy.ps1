# HenAi Backend Cloud Run Deployment Script (PowerShell)
# Region: South Asia (asia-south1)
# Auto-scaling: 0-10 instances

param(
    [string]$ProjectId = "henai-473304",
    [string]$ServiceName = "henai-backend",
    [string]$Region = "asia-south1"
)

# Configuration
$ImageName = "gcr.io/$ProjectId/$ServiceName"

Write-Host "🚀 Starting HenAi Backend deployment to Cloud Run" -ForegroundColor Blue
Write-Host "📍 Region: $Region" -ForegroundColor Yellow
Write-Host "🔧 Project: $ProjectId" -ForegroundColor Yellow

# Check if gcloud is installed
try {
    $null = Get-Command gcloud -ErrorAction Stop
} catch {
    Write-Host "❌ gcloud CLI is not installed. Please install it first." -ForegroundColor Red
    exit 1
}

# Check authentication
$authAccount = gcloud auth list --filter=status:ACTIVE --format="value(account)" 2>$null
if (-not $authAccount) {
    Write-Host "❌ Not authenticated with gcloud. Please run 'gcloud auth login'" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Authenticated as: $authAccount" -ForegroundColor Green

# Set the project
Write-Host "🔧 Setting project to $ProjectId" -ForegroundColor Blue
gcloud config set project $ProjectId

# Enable required APIs
Write-Host "🔌 Enabling required APIs" -ForegroundColor Blue
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable secretmanager.googleapis.com

# Build and deploy using Cloud Build
Write-Host "🏗️ Building and deploying with Cloud Build" -ForegroundColor Blue
gcloud builds submit --config cloudbuild.yaml .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    exit 1
}

# Get the service URL
$ServiceUrl = gcloud run services describe $ServiceName --region=$Region --format='value(status.url)' 2>$null

Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
Write-Host "🌐 Service URL: $ServiceUrl" -ForegroundColor Green
Write-Host "🔧 Admin Panel: $ServiceUrl/admin/" -ForegroundColor Green
Write-Host "🩺 Health Check: $ServiceUrl/api/v1/health" -ForegroundColor Green

# Test the health endpoint
Write-Host "🩺 Testing health endpoint..." -ForegroundColor Blue
try {
    $response = Invoke-WebRequest -Uri "$ServiceUrl/api/v1/health" -Method GET -TimeoutSec 30
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Health check passed!" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️ Health check failed. Service might still be starting up." -ForegroundColor Yellow
}

Write-Host "📊 Service configuration:" -ForegroundColor Blue
Write-Host "  • Region: $Region"
Write-Host "  • Min instances: 0 (scales to zero)"
Write-Host "  • Max instances: 10"
Write-Host "  • Memory: 1Gi"
Write-Host "  • CPU: 1000m"
Write-Host "  • Concurrency: 80"
Write-Host "  • Timeout: 300s"

Write-Host "🎉 HenAi Backend is now live in South Asia!" -ForegroundColor Green

# Optional: Open admin panel in browser
$openBrowser = Read-Host "Would you like to open the admin panel in your browser? (y/n)"
if ($openBrowser -eq "y" -or $openBrowser -eq "Y") {
    Start-Process "$ServiceUrl/admin/"
}
