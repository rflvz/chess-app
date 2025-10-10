# Script de inicio de desarrollo para Chess App
# Ejecuta Python Engine, Backend Node.js y Frontend React en paralelo

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Chess App - Inicio de Desarrollo" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Función para verificar si un puerto está en uso
function Test-Port {
    param($Port)
    $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue
    return $connection.TcpTestSucceeded
}

# Verificar puertos
Write-Host "Verificando puertos..." -ForegroundColor Yellow

if (Test-Port 5000) {
    Write-Host "❌ Puerto 5000 en uso (Python Engine)" -ForegroundColor Red
    Write-Host "   Ejecuta: Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process" -ForegroundColor Gray
    exit 1
}

if (Test-Port 3000) {
    Write-Host "❌ Puerto 3000 en uso (Backend)" -ForegroundColor Red
    Write-Host "   Ejecuta: Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process" -ForegroundColor Gray
    exit 1
}

if (Test-Port 5173) {
    Write-Host "❌ Puerto 5173 en uso (Frontend)" -ForegroundColor Red
    Write-Host "   Ejecuta: Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process" -ForegroundColor Gray
    exit 1
}

Write-Host "✅ Puertos disponibles" -ForegroundColor Green
Write-Host ""

# Verificar que los servicios existen
Write-Host "Verificando estructura del proyecto..." -ForegroundColor Yellow

if (-not (Test-Path "chess-engine/app.py")) {
    Write-Host "❌ chess-engine/app.py no encontrado" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "backend/package.json")) {
    Write-Host "❌ backend/package.json no encontrado" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "frontend/package.json")) {
    Write-Host "❌ frontend/package.json no encontrado" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Estructura correcta" -ForegroundColor Green
Write-Host ""

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Iniciando servicios..." -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Iniciar Chess Engine (Python)
Write-Host "🐍 Iniciando Chess Engine (Python) en puerto 5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd chess-engine; .\venv\Scripts\Activate.ps1; python app.py" -WindowStyle Normal

Start-Sleep -Seconds 2

# Iniciar Backend (Node.js)
Write-Host "🟢 Iniciando Backend (Node.js) en puerto 3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

# Iniciar Frontend (React)
Write-Host "⚛️  Iniciando Frontend (React) en puerto 5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "  ✅ Servicios iniciados correctamente" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs de acceso:" -ForegroundColor White
Write-Host "  🐍 Python Engine: http://localhost:5000" -ForegroundColor Yellow
Write-Host "  🟢 Backend API:   http://localhost:3000" -ForegroundColor Green
Write-Host "  ⚛️  Frontend App:  http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona Ctrl+C en cada ventana para detener los servicios" -ForegroundColor Gray
Write-Host ""

