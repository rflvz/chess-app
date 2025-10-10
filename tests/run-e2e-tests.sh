#!/bin/bash

# Script para ejecutar tests E2E con gestión automática de servidores
# Uso: ./run-e2e-tests.sh [start|run|stop]

set -e  # Salir en caso de error

COMMAND=${1:-run}
PROJECT_ROOT="/home/raflvz/Documentos/GitHub/chess-app"

echo "🎯 Tests E2E - Chess App Integration"
echo "==================================="

case $COMMAND in
  "start")
    echo "🚀 Iniciando servidores para tests E2E..."

    # Verificar que estamos en el directorio correcto
    cd "$PROJECT_ROOT/tests"

    # Iniciar servidores
    node scripts/test-servers.js start &

    SERVER_PID=$!
    echo "✅ Servidores iniciados (PID: $SERVER_PID)"

    # Esperar a que estén listos
    echo "⏳ Esperando servidores..."
    sleep 5

    # Verificar health
    if curl -s http://localhost:3000/health > /dev/null; then
      echo "✅ Backend funcionando en puerto 3000"
    else
      echo "❌ Backend no responde"
      exit 1
    fi

    if curl -s http://localhost:5000/health > /dev/null; then
      echo "✅ Chess Engine funcionando en puerto 5000"
    else
      echo "❌ Chess Engine no responde"
      exit 1
    fi

    echo ""
    echo "🎮 Servidores listos para tests E2E!"
    echo "💡 Ejecuta: ./run-e2e-tests.sh run"
    echo "💡 Detener: ./run-e2e-tests.sh stop"
    ;;

  "run")
    echo "🧪 Ejecutando tests E2E..."

    cd "$PROJECT_ROOT/tests"

    # Ejecutar tests E2E
    npm run test:e2e

    echo ""
    echo "✅ Tests E2E completados!"
    ;;

  "stop")
    echo "🛑 Deteniendo servidores de test..."

    # Buscar y detener procesos de servidores
    pkill -f "ts-node-dev.*index.ts" || true
    pkill -f "python.*app.py" || true

    sleep 2
    echo "✅ Servidores detenidos"
    ;;

  *)
    echo "Uso: $0 [start|run|stop]"
    echo ""
    echo "Comandos:"
    echo "  start - Iniciar servidores para tests"
    echo "  run   - Ejecutar tests E2E"
    echo "  stop  - Detener servidores"
    echo ""
    echo "Ejemplo de uso:"
    echo "  $0 start    # Iniciar servidores"
    echo "  $0 run      # Ejecutar tests"
    echo "  $0 stop     # Detener servidores"
    exit 1
    ;;
esac

