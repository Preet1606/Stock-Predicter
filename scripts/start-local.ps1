# Starts both the FastAPI backend and Next.js frontend locally on Windows (no Docker required).
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example" -ForegroundColor Yellow
}

New-Item -ItemType Directory -Force -Path "data\local" | Out-Null

if (-not (Test-Path ".venv\Scripts\python.exe")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Cyan
    python -m venv .venv
    & ".venv\Scripts\python.exe" -m pip install --upgrade pip
    & ".venv\Scripts\python.exe" -m pip install -r "apps\api\requirements.txt"
}

if (-not (Test-Path "apps\web\node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    Push-Location "apps\web"
    npm install
    Pop-Location
}

Write-Host "Starting FastAPI backend at http://127.0.0.1:8000 ..." -ForegroundColor Green
$ApiJob = Start-Process -FilePath "$Root\.venv\Scripts\python.exe" `
    -ArgumentList "-m", "uvicorn", "apps.api.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload" `
    -WorkingDirectory $Root -PassThru

Write-Host "Starting Next.js frontend at http://127.0.0.1:3000 ..." -ForegroundColor Green
Push-Location "apps\web"
try {
    npm run dev
} finally {
    Pop-Location
    if ($ApiJob -and -not $ApiJob.HasExited) {
        Stop-Process -Id $ApiJob.Id -Force
        Write-Host "Stopped FastAPI backend." -ForegroundColor Yellow
    }
}
