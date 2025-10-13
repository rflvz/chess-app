<#
.SYNOPSIS
    Script de inicio de desarrollo para Chess App
    
.DESCRIPTION
    Inicia todos los servicios del Chess App:
    - Chess Engine (Python) en puerto 5000
    - Backend (Node.js) en puerto 3000
    - Frontend (React/Vite) en puerto 5173
    
.NOTES
    Autor: Chess App Team
    Fecha: 2025-10-13
    Versión: 2.0
#>

# Configuración de PowerShell
$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

# ============================================================================
# FUNCIONES AUXILIARES
# ============================================================================

function Write-Header {
    param([string]$Message)
    Write-Host ""
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "  $Message" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error-Message {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Warning-Message {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

function Test-Port {
    param([int]$Port)
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue -InformationLevel Quiet
        return $connection
    } catch {
        return $false
    }
}

function Stop-PortProcess {
    param(
        [int]$Port,
        [string]$ServiceName
    )
    
    if (Test-Port $Port) {
        Write-Warning-Message "$ServiceName ya está corriendo en puerto $Port. Deteniendo..."
        try {
            $process = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($process) {
                Stop-Process -Id $process.OwningProcess -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 1
                Write-Success "Puerto $Port liberado"
            }
        } catch {
            Write-Warning-Message "No se pudo liberar el puerto $Port automáticamente"
        }
    }
}

function Test-CommandExists {
    param([string]$Command)
    $null = Get-Command $Command -ErrorAction SilentlyContinue
    return $?
}

function Wait-ForService {
    param(
        [string]$Url,
        [string]$ServiceName,
        [int]$MaxAttempts = 30
    )
    
    Write-Info "Esperando a que $ServiceName esté listo..."
    
    for ($i = 0; $i -lt $MaxAttempts; $i++) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                Write-Success "$ServiceName está listo!"
                return $true
            }
        } catch {
            Write-Host "." -NoNewline
            Start-Sleep -Seconds 1
        }
    }
    
    Write-Host ""
    Write-Error-Message "$ServiceName no respondió a tiempo"
    return $false
}

# ============================================================================
# BANNER PRINCIPAL
# ============================================================================

Clear-Host
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                                    ║" -ForegroundColor Magenta
Write-Host "║                    ♔ CHESS APP - SERVER STARTUP ♔                 ║" -ForegroundColor Magenta
Write-Host "║                                                                    ║" -ForegroundColor Magenta
Write-Host "║                     Iniciando Todos los Servicios                 ║" -ForegroundColor Magenta
Write-Host "║                                                                    ║" -ForegroundColor Magenta
Write-Host "╚════════════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""

# ============================================================================
# VERIFICAR DEPENDENCIAS
# ============================================================================

Write-Header "🔍 VERIFICANDO DEPENDENCIAS"

$allOk = $true

# Verificar Python
if (Test-CommandExists "python") {
    $pythonVersion = python --version
    Write-Success "Python encontrado: $pythonVersion"
} else {
    Write-Error-Message "Python no encontrado. Instala Python desde https://www.python.org/"
    $allOk = $false
}

# Verificar Node.js
if (Test-CommandExists "node") {
    $nodeVersion = node --version
    Write-Success "Node.js encontrado: $nodeVersion"
} else {
    Write-Error-Message "Node.js no encontrado. Instala Node.js desde https://nodejs.org/"
    $allOk = $false
}

# Verificar npm
if (Test-CommandExists "npm") {
    $npmVersion = npm --version
    Write-Success "npm encontrado: v$npmVersion"
} else {
    Write-Error-Message "npm no encontrado"
    $allOk = $false
}

if (-not $allOk) {
    Write-Error-Message "Faltan dependencias necesarias. Por favor instálalas antes de continuar."
    exit 1
}

# ============================================================================
# VERIFICAR ESTRUCTURA DEL PROYECTO
# ============================================================================

Write-Header "📁 VERIFICANDO ESTRUCTURA DEL PROYECTO"

# Guardar directorio actual
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot

Write-Info "Directorio del proyecto: $projectRoot"

# Verificar directorios
$requiredPaths = @(
    "chess-engine\app.py",
    "chess-engine\requirements.txt",
    "backend\package.json",
    "frontend\package.json"
)

foreach ($path in $requiredPaths) {
    if (Test-Path $path) {
        Write-Success "$path encontrado"
    } else {
        Write-Error-Message "$path no encontrado"
        exit 1
    }
}

# ============================================================================
# LIBERAR PUERTOS SI ESTÁN EN USO
# ============================================================================

Write-Header "🔌 VERIFICANDO PUERTOS"

Stop-PortProcess -Port 5000 -ServiceName "Chess Engine"
Stop-PortProcess -Port 3000 -ServiceName "Backend"
Stop-PortProcess -Port 5173 -ServiceName "Frontend"
Stop-PortProcess -Port 5174 -ServiceName "Frontend (alternativo)"

Write-Success "Todos los puertos están disponibles"

# ============================================================================
# 1. CONFIGURAR E INICIAR CHESS ENGINE (PYTHON)
# ============================================================================

Write-Header "🐍 CONFIGURANDO CHESS ENGINE (Python)"

Set-Location "$projectRoot\chess-engine"

# Verificar entorno virtual
if (-not (Test-Path "venv")) {
    Write-Warning-Message "Entorno virtual no encontrado. Creando..."
    python -m venv venv
    Write-Success "Entorno virtual creado"
    
    Write-Info "Instalando dependencias de Python..."
    & ".\venv\Scripts\pip.exe" install -q --upgrade pip
    & ".\venv\Scripts\pip.exe" install -q -r requirements.txt
    Write-Success "Dependencias instaladas"
} else {
    Write-Info "Entorno virtual encontrado"
    Write-Info "Verificando dependencias..."
    & ".\venv\Scripts\pip.exe" install -q -r requirements.txt
    Write-Success "Dependencias verificadas"
}

# Iniciar Chess Engine
Write-Info "Iniciando Chess Engine en puerto 5000..."
$chessEngineJob = Start-Process powershell -ArgumentList `
    "-NoExit", `
    "-NoProfile", `
    "-Command", `
    "Set-Location '$projectRoot\chess-engine'; .\venv\Scripts\Activate.ps1; Write-Host 'Chess Engine iniciado' -ForegroundColor Green; python app.py" `
    -PassThru `
    -WindowStyle Normal

Start-Sleep -Seconds 3

# Verificar que Chess Engine está corriendo
Set-Location $projectRoot
if (Wait-ForService -Url "http://localhost:5000/health" -ServiceName "Chess Engine") {
    Write-Success "Chess Engine iniciado correctamente (PID: $($chessEngineJob.Id))"
    
    # Mostrar información del bot
    try {
        $healthResponse = Invoke-RestMethod -Uri "http://localhost:5000/health" -Method Get -TimeoutSec 5
        if ($healthResponse.estimated_elo) {
            Write-Info "Bot configurado a ~$($healthResponse.estimated_elo) ELO"
        }
    } catch {
        Write-Warning-Message "No se pudo obtener información del bot"
    }
} else {
    Write-Error-Message "No se pudo iniciar Chess Engine"
    exit 1
}

# ============================================================================
# 2. CONFIGURAR E INICIAR BACKEND (NODE.JS)
# ============================================================================

Write-Header "🟢 CONFIGURANDO BACKEND (Node.js/TypeScript)"

Set-Location "$projectRoot\backend"

# Verificar node_modules
if (-not (Test-Path "node_modules")) {
    Write-Warning-Message "node_modules no encontrado. Instalando dependencias..."
    npm install
    Write-Success "Dependencias instaladas"
} else {
    Write-Info "Dependencias encontradas"
}

# Compilar TypeScript
Write-Info "Compilando TypeScript..."
npm run build
Write-Success "TypeScript compilado"

# Iniciar Backend
Write-Info "Iniciando Backend en puerto 3000..."
$backendJob = Start-Process powershell -ArgumentList `
    "-NoExit", `
    "-NoProfile", `
    "-Command", `
    "Set-Location '$projectRoot\backend'; Write-Host 'Backend iniciado' -ForegroundColor Green; npm run dev" `
    -PassThru `
    -WindowStyle Normal

Start-Sleep -Seconds 3

# Verificar que Backend está corriendo
Set-Location $projectRoot
if (Wait-ForService -Url "http://localhost:3000/health" -ServiceName "Backend") {
    Write-Success "Backend iniciado correctamente (PID: $($backendJob.Id))"
} else {
    Write-Error-Message "No se pudo iniciar Backend"
    exit 1
}

# ============================================================================
# 3. CONFIGURAR E INICIAR FRONTEND (REACT/VITE)
# ============================================================================

Write-Header "⚛️  CONFIGURANDO FRONTEND (React/Vite)"

Set-Location "$projectRoot\frontend"

# Verificar node_modules
if (-not (Test-Path "node_modules")) {
    Write-Warning-Message "node_modules no encontrado. Instalando dependencias..."
    npm install
    Write-Success "Dependencias instaladas"
} else {
    Write-Info "Dependencias encontradas"
}

# Iniciar Frontend
Write-Info "Iniciando Frontend..."
$frontendJob = Start-Process powershell -ArgumentList `
    "-NoExit", `
    "-NoProfile", `
    "-Command", `
    "Set-Location '$projectRoot\frontend'; Write-Host 'Frontend iniciado' -ForegroundColor Cyan; npm run dev" `
    -PassThru `
    -WindowStyle Normal

Start-Sleep -Seconds 4

# Detectar puerto del Frontend
Set-Location $projectRoot
$frontendPort = 0
if (Test-Port 5173) {
    $frontendPort = 5173
} elseif (Test-Port 5174) {
    $frontendPort = 5174
}

if ($frontendPort -gt 0) {
    Write-Success "Frontend iniciado correctamente en puerto $frontendPort (PID: $($frontendJob.Id))"
} else {
    Write-Error-Message "Frontend no se inició correctamente"
    exit 1
}

# ============================================================================
# RESUMEN FINAL
# ============================================================================

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║                    ✅ SERVIDOR INICIADO                      ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "╠══════════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║  🐍 Chess Engine:  http://localhost:5000                     ║" -ForegroundColor Yellow
Write-Host "║     PID: $($chessEngineJob.Id.ToString().PadRight(54)) ║" -ForegroundColor Yellow
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║  🟢 Backend:       http://localhost:3000                     ║" -ForegroundColor Green
Write-Host "║     PID: $($backendJob.Id.ToString().PadRight(54)) ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║  ⚛️  Frontend:      http://localhost:$frontendPort                     ║" -ForegroundColor Cyan
Write-Host "║     PID: $($frontendJob.Id.ToString().PadRight(54)) ║" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Info "Para detener todos los servicios, ejecuta:"
Write-Host "    .\scripts\stop-dev.ps1" -ForegroundColor Cyan
Write-Host ""

Write-Info "O cierra cada ventana de PowerShell (Ctrl+C)"
Write-Host ""

# Abrir navegador automáticamente
Write-Info "Abriendo navegador en 3 segundos..."
Start-Sleep -Seconds 3
Start-Process "http://localhost:$frontendPort"

Write-Host ""
Write-Success "¡Chess App está listo para desarrollar! 🎉"
Write-Host ""

