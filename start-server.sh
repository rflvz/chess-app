#!/bin/bash

# Script para iniciar todos los servicios del Chess App
# Autor: Chess App Team
# Fecha: 2025-10-11

set -e  # Salir si algún comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Función para imprimir headers
print_header() {
    echo -e "${CYAN}${BOLD}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "$1"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${NC}"
}

# Función para imprimir mensajes de éxito
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Función para imprimir mensajes de error
print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Función para imprimir mensajes de advertencia
print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Función para imprimir mensajes informativos
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Función para verificar si un puerto está en uso
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        return 0  # Puerto en uso
    else
        return 1  # Puerto libre
    fi
}

# Función para matar procesos en un puerto
kill_port() {
    local port=$1
    local service=$2
    if check_port $port; then
        print_warning "$service ya está corriendo en puerto $port. Deteniendo..."
        lsof -ti:$port | xargs kill -9 2>/dev/null || true
        sleep 1
        print_success "Puerto $port liberado"
    fi
}

# Función para esperar que un servicio esté listo
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=0
    
    print_info "Esperando a que $service_name esté listo..."
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            print_success "$service_name está listo!"
            return 0
        fi
        attempt=$((attempt + 1))
        echo -n "."
        sleep 1
    done
    
    echo ""
    print_error "$service_name no respondió a tiempo"
    return 1
}

# Función para verificar dependencias
check_dependencies() {
    print_header "🔍 VERIFICANDO DEPENDENCIAS"
    
    local all_ok=true
    
    # Verificar Python3
    if command -v python3 &> /dev/null; then
        print_success "Python3 encontrado: $(python3 --version)"
    else
        print_error "Python3 no encontrado"
        all_ok=false
    fi
    
    # Verificar Node.js
    if command -v node &> /dev/null; then
        print_success "Node.js encontrado: $(node --version)"
    else
        print_error "Node.js no encontrado"
        all_ok=false
    fi
    
    # Verificar npm
    if command -v npm &> /dev/null; then
        print_success "npm encontrado: $(npm --version)"
    else
        print_error "npm no encontrado"
        all_ok=false
    fi
    
    # Verificar curl
    if command -v curl &> /dev/null; then
        print_success "curl encontrado"
    else
        print_error "curl no encontrado"
        all_ok=false
    fi
    
    if [ "$all_ok" = false ]; then
        print_error "Faltan dependencias necesarias. Por favor instálalas antes de continuar."
        exit 1
    fi
    
    echo ""
}

# Función para limpiar procesos al salir
cleanup() {
    print_header "🛑 DETENIENDO SERVICIOS"
    
    print_info "Deteniendo Chess Engine..."
    kill_port 5000 "Chess Engine" || true
    
    print_info "Deteniendo Backend..."
    kill_port 3000 "Backend" || true
    
    print_info "Deteniendo Frontend..."
    kill_port 5173 "Frontend" || true
    kill_port 5174 "Frontend" || true
    
    # Limpiar archivos de log
    rm -f /tmp/chess-engine.log /tmp/backend.log /tmp/frontend.log
    
    print_success "Todos los servicios han sido detenidos"
    exit 0
}

# Capturar Ctrl+C para limpiar procesos
trap cleanup SIGINT SIGTERM

# Banner principal
clear
echo -e "${MAGENTA}${BOLD}"
cat << "EOF"
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║                    ♔ CHESS APP - SERVER STARTUP ♔                 ║
║                                                                    ║
║                     Iniciando Todos los Servicios                 ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# Verificar dependencias
check_dependencies

# Directorio base del proyecto
PROJECT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$PROJECT_DIR"

print_info "Directorio del proyecto: $PROJECT_DIR"
echo ""

# ============================================================================
# 1. INICIAR CHESS ENGINE (Python)
# ============================================================================

print_header "🐍 INICIANDO CHESS ENGINE (Python)"

# Limpiar puerto si está en uso
kill_port 5000 "Chess Engine"

# Verificar que existe el directorio
if [ ! -d "chess-engine" ]; then
    print_error "Directorio chess-engine no encontrado"
    exit 1
fi

cd chess-engine

# Verificar que existe requirements.txt
if [ ! -f "requirements.txt" ]; then
    print_error "requirements.txt no encontrado en chess-engine/"
    cleanup
fi

# Verificar/crear entorno virtual
if [ ! -d "venv" ]; then
    print_warning "Entorno virtual no encontrado. Creando..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        print_error "No se pudo crear el entorno virtual"
        print_info "Intenta instalar: sudo apt-get install python3-venv"
        cleanup
    fi
    print_success "Entorno virtual creado"
    
    # Activar y actualizar pip
    print_info "Actualizando pip..."
    source venv/bin/activate
    pip install --upgrade pip -q
    
    # Instalar dependencias
    print_info "Instalando dependencias de Python..."
    pip install -q -r requirements.txt
    print_success "Dependencias instaladas"
else
    # Verificar que el activate existe y es accesible
    if [ ! -f "venv/bin/activate" ]; then
        print_error "venv existe pero venv/bin/activate no se encuentra"
        print_warning "El entorno virtual puede estar corrupto. Recreando..."
        rm -rf venv
        python3 -m venv venv
        if [ $? -ne 0 ]; then
            print_error "No se pudo crear el entorno virtual"
            cleanup
        fi
        print_success "Entorno virtual recreado"
        source venv/bin/activate
        pip install --upgrade pip -q
        pip install -q -r requirements.txt
        print_success "Dependencias instaladas"
    else
        # Activar entorno virtual existente e instalar/actualizar dependencias
        print_info "Activando entorno virtual..."
        source venv/bin/activate
        
        if [ $? -ne 0 ]; then
            print_error "No se pudo activar el entorno virtual"
            print_warning "Puede haber un problema de permisos. Recreando venv..."
            rm -rf venv
            python3 -m venv venv
            source venv/bin/activate
            pip install --upgrade pip -q
            pip install -q -r requirements.txt
            print_success "Entorno virtual recreado e instalado"
        else
            print_info "Verificando/actualizando dependencias de Python..."
            pip install -q -r requirements.txt
        fi
    fi
fi

# Iniciar Chess Engine en background
print_info "Iniciando Chess Engine en puerto 5000..."
nohup python3 app.py > /tmp/chess-engine.log 2>&1 &
CHESS_ENGINE_PID=$!

cd "$PROJECT_DIR"

# Esperar a que el Chess Engine esté listo
if wait_for_service "http://localhost:5000/health" "Chess Engine"; then
    print_success "Chess Engine iniciado correctamente (PID: $CHESS_ENGINE_PID)"
    
    # Mostrar información del bot
    BOT_INFO=$(curl -s http://localhost:5000/health | grep -o '"estimated_elo":[0-9]*' | cut -d':' -f2)
    if [ ! -z "$BOT_INFO" ]; then
        print_info "Bot configurado a ~${BOT_INFO} ELO"
    fi
else
    print_error "No se pudo iniciar Chess Engine"
    print_info "Ver logs en: /tmp/chess-engine.log"
    tail -20 /tmp/chess-engine.log
    cleanup
fi

echo ""

# ============================================================================
# 2. INICIAR BACKEND (Node.js)
# ============================================================================

print_header "🟢 INICIANDO BACKEND (Node.js/TypeScript)"

# Limpiar puerto si está en uso
kill_port 3000 "Backend"

# Verificar que existe el directorio
if [ ! -d "backend" ]; then
    print_error "Directorio backend no encontrado"
    cleanup
fi

cd backend

# Verificar node_modules
if [ ! -d "node_modules" ]; then
    print_warning "node_modules no encontrado. Instalando dependencias..."
    npm install
    print_success "Dependencias instaladas"
fi

# Compilar TypeScript
print_info "Compilando TypeScript..."
npm run build

# Iniciar Backend en background
print_info "Iniciando Backend en puerto 3000..."
nohup npm start > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

cd "$PROJECT_DIR"

# Esperar a que el Backend esté listo
if wait_for_service "http://localhost:3000/health" "Backend"; then
    print_success "Backend iniciado correctamente (PID: $BACKEND_PID)"
else
    print_error "No se pudo iniciar Backend"
    print_info "Ver logs en: /tmp/backend.log"
    tail -20 /tmp/backend.log
    cleanup
fi

echo ""

# ============================================================================
# 3. INICIAR FRONTEND (Vite/React)
# ============================================================================

print_header "⚛️  INICIANDO FRONTEND (React/Vite)"

# Limpiar puertos si están en uso
kill_port 5173 "Frontend"
kill_port 5174 "Frontend"

# Verificar que existe el directorio
if [ ! -d "frontend" ]; then
    print_error "Directorio frontend no encontrado"
    cleanup
fi

cd frontend

# Verificar node_modules
if [ ! -d "node_modules" ]; then
    print_warning "node_modules no encontrado. Instalando dependencias..."
    npm install
    print_success "Dependencias instaladas"
fi

# Iniciar Frontend en background
print_info "Iniciando Frontend..."
nohup npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!

cd "$PROJECT_DIR"

# Esperar un poco para que Vite inicie
sleep 3

# Detectar en qué puerto corrió Vite (puede ser 5173 o 5174)
FRONTEND_PORT=""
if check_port 5173; then
    FRONTEND_PORT=5173
elif check_port 5174; then
    FRONTEND_PORT=5174
else
    print_error "Frontend no se inició correctamente"
    print_info "Ver logs en: /tmp/frontend.log"
    tail -20 /tmp/frontend.log
    cleanup
fi

print_success "Frontend iniciado correctamente en puerto $FRONTEND_PORT (PID: $FRONTEND_PID)"

echo ""

# ============================================================================
# RESUMEN Y ESTADO FINAL
# ============================================================================

print_header "🎉 TODOS LOS SERVICIOS ESTÁN CORRIENDO"

echo -e "${GREEN}${BOLD}"
cat << EOF

    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║                    ✅ SERVIDOR INICIADO                      ║
    ║                                                              ║
    ╠══════════════════════════════════════════════════════════════╣
    ║                                                              ║
    ║  🐍 Chess Engine:  http://localhost:5000                     ║
    ║     PID: $CHESS_ENGINE_PID                                              ║
    ║     Log: /tmp/chess-engine.log                               ║
    ║                                                              ║
    ║  🟢 Backend:       http://localhost:3000                     ║
    ║     PID: $BACKEND_PID                                              ║
    ║     Log: /tmp/backend.log                                    ║
    ║                                                              ║
    ║  ⚛️  Frontend:      http://localhost:$FRONTEND_PORT                     ║
    ║     PID: $FRONTEND_PID                                              ║
    ║     Log: /tmp/frontend.log                                   ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝

EOF
echo -e "${NC}"

print_info "Para ver los logs en tiempo real:"
echo -e "  ${CYAN}Chess Engine:${NC} tail -f /tmp/chess-engine.log"
echo -e "  ${CYAN}Backend:${NC}      tail -f /tmp/backend.log"
echo -e "  ${CYAN}Frontend:${NC}     tail -f /tmp/frontend.log"
echo ""

print_info "Para probar los servicios:"
echo -e "  ${CYAN}Chess Engine:${NC} curl http://localhost:5000/health"
echo -e "  ${CYAN}Backend:${NC}      curl http://localhost:3000/health"
echo -e "  ${CYAN}Frontend:${NC}     open http://localhost:$FRONTEND_PORT"
echo ""

print_warning "Presiona Ctrl+C para detener todos los servicios"
echo ""

# Abrir navegador automáticamente (opcional)
if command -v xdg-open &> /dev/null; then
    print_info "Abriendo navegador en 3 segundos..."
    sleep 3
    xdg-open "http://localhost:$FRONTEND_PORT" 2>/dev/null &
fi

# Mantener el script corriendo y mostrar logs
print_header "📊 LOGS EN TIEMPO REAL (Ctrl+C para detener)"
echo ""

# Tail de todos los logs simultáneamente
tail -f /tmp/chess-engine.log /tmp/backend.log /tmp/frontend.log

