#!/bin/bash

# Script para detener todos los servicios del Chess App
# Autor: Chess App Team
# Fecha: 2025-10-11

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

print_header() {
    echo -e "${CYAN}${BOLD}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "$1"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

kill_port() {
    local port=$1
    local service=$2
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        print_info "Deteniendo $service en puerto $port..."
        lsof -ti:$port | xargs kill -9 2>/dev/null || true
        sleep 1
        print_success "$service detenido"
    else
        print_info "$service no está corriendo en puerto $port"
    fi
}

# Banner
echo -e "${RED}${BOLD}"
cat << "EOF"
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║                  🛑 CHESS APP - DETENER SERVIDOR 🛑                ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

print_header "🛑 DETENIENDO TODOS LOS SERVICIOS"

# Detener servicios por puerto
kill_port 5000 "Chess Engine (Python)"
kill_port 3000 "Backend (Node.js)"
kill_port 5173 "Frontend (Vite) - Puerto 5173"
kill_port 5174 "Frontend (Vite) - Puerto 5174"

# Limpiar logs
print_info "Limpiando archivos de log..."
rm -f /tmp/chess-engine.log /tmp/backend.log /tmp/frontend.log
print_success "Logs eliminados"

echo ""
print_header "✅ TODOS LOS SERVICIOS DETENIDOS"
echo ""

