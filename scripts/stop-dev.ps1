<#
.SYNOPSIS
    Script para detener todos los servicios de Chess App
    
.DESCRIPTION
    Detiene todos los servicios del Chess App:
    - Chess Engine (Python) en puerto 5000
    - Backend (Node.js) en puerto 3000
    - Frontend (React/Vite) en puertos 5173/5174
    
.NOTES
    Autor: Chess App Team
    Fecha: 2025-10-13
    Versión: 1.0
#>

# Configuración de PowerShell
$ErrorActionPreference = "Continue"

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

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

function Stop-ServicePort {
    param(
        [int]$Port,
        [string]$ServiceName
    )
    
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        
        if ($connections) {
            Write-Info "Deteniendo $ServiceName en puerto $Port..."
            
            $processes = $connections | Select-Object -ExpandProperty OwningProcess -Unique
            
            foreach ($processId in $processes) {
                try {
                    $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
                    if ($process) {
                        Write-Info "  Matando proceso: $($process.Name) (PID: $processId)"
                        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                    }
                } catch {
                    # Ignorar errores individuales
                }
            }
            
            Start-Sleep -Seconds 1
            Write-Success "$ServiceName detenido"
        } else {
            Write-Info "$ServiceName no está corriendo en puerto $Port"
        }
    } catch {
        Write-Info "$ServiceName no está corriendo en puerto $Port"
    }
}

# ============================================================================
# BANNER PRINCIPAL
# ============================================================================

Clear-Host
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Red
Write-Host "║                                                                    ║" -ForegroundColor Red
Write-Host "║                  🛑 CHESS APP - DETENER SERVIDOR 🛑                ║" -ForegroundColor Red
Write-Host "║                                                                    ║" -ForegroundColor Red
Write-Host "╚════════════════════════════════════════════════════════════════════╝" -ForegroundColor Red
Write-Host ""

Write-Header "🛑 DETENIENDO TODOS LOS SERVICIOS"

# ============================================================================
# DETENER SERVICIOS POR PUERTO
# ============================================================================

Stop-ServicePort -Port 5000 -ServiceName "Chess Engine (Python)"
Stop-ServicePort -Port 3000 -ServiceName "Backend (Node.js)"
Stop-ServicePort -Port 5173 -ServiceName "Frontend (Vite) - Puerto 5173"
Stop-ServicePort -Port 5174 -ServiceName "Frontend (Vite) - Puerto 5174"

# ============================================================================
# LIMPIAR PROCESOS ADICIONALES
# ============================================================================

Write-Host ""
Write-Info "Buscando procesos adicionales de Node.js y Python..."

# Detener procesos de Python relacionados con app.py
$pythonProcesses = Get-Process python -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*app.py*" -or $_.CommandLine -like "*chess-engine*"
}

if ($pythonProcesses) {
    foreach ($proc in $pythonProcesses) {
        Write-Info "  Deteniendo proceso Python: PID $($proc.Id)"
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Success "Procesos Python adicionales detenidos"
}

# Detener procesos de Node.js que puedan estar corriendo
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*backend*" -or $_.CommandLine -like "*frontend*" -or $_.CommandLine -like "*vite*"
}

if ($nodeProcesses) {
    foreach ($proc in $nodeProcesses) {
        Write-Info "  Deteniendo proceso Node: PID $($proc.Id)"
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Success "Procesos Node.js adicionales detenidos"
}

# ============================================================================
# RESUMEN FINAL
# ============================================================================

Write-Host ""
Write-Header "✅ TODOS LOS SERVICIOS DETENIDOS"

Write-Host ""
Write-Host "Servicios detenidos exitosamente:" -ForegroundColor Green
Write-Host "  🐍 Chess Engine (puerto 5000)" -ForegroundColor Yellow
Write-Host "  🟢 Backend (puerto 3000)" -ForegroundColor Green
Write-Host "  ⚛️  Frontend (puertos 5173/5174)" -ForegroundColor Cyan
Write-Host ""

Write-Info "Para iniciar los servicios nuevamente, ejecuta:"
Write-Host "    .\scripts\start-dev.ps1" -ForegroundColor Cyan
Write-Host ""

Write-Success "¡Listo! 🎉"
Write-Host ""

