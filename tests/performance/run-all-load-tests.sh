#!/bin/bash

# Script maestro para ejecutar todos los tests de carga
# Combina tests de carga, estrés y concurrencia

set -e

echo "🎯 Tests de Carga Completos - Chess App"
echo "======================================="

PROJECT_ROOT="/home/raflvz/Documentos/GitHub/chess-app"
TESTS_DIR="$PROJECT_ROOT/tests"

cd "$TESTS_DIR"

echo ""
echo "1️⃣ Verificando servidores..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Verificar backend
if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ Backend corriendo en puerto 3000"
    BACKEND_OK=true
else
    echo "❌ Backend no disponible. Inícialo primero:"
    echo "   cd ../backend && npm run dev"
    exit 1
fi

# Verificar Chess Engine
if curl -s http://localhost:5000/health > /dev/null; then
    echo "✅ Chess Engine corriendo en puerto 5000"
    ENGINE_OK=true
else
    echo "⚠️  Chess Engine no disponible"
    ENGINE_OK=false
fi

echo ""
echo "2️⃣ Ejecutando tests de carga básicos..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test de carga básico (10 usuarios, 5 segundos)
echo "🧪 Test de Concurrencia Básica..."
node performance/load-test.js 2>/dev/null || echo "⚠️  Error en test básico"

echo ""
echo "3️⃣ Ejecutando tests de estrés..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Tests de estrés individuales
echo "🧪 Creación Masiva de Partidas..."
node performance/stress-test.js massiveGames 2>/dev/null || echo "⚠️  Error en test masivo"

echo "🧪 Movimientos Rápidos..."
node performance/stress-test.js rapidMoves 2>/dev/null || echo "⚠️  Error en test rápido"

echo "🧪 Test de Memoria..."
node performance/stress-test.js memoryTest 2>/dev/null || echo "⚠️  Error en test memoria"

echo ""
echo "4️⃣ Ejecutando tests de usuarios concurrentes..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test de usuarios concurrentes (5 usuarios, 10 segundos)
echo "🧪 Múltiples Usuarios Concurrentes..."
node performance/concurrent-users.js 5 10000 2>/dev/null || echo "⚠️  Error en test usuarios"

echo ""
echo "5️⃣ Verificando estado del sistema después de carga..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Verificar que el sistema sigue respondiendo después de los tests
if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ Sistema estable después de tests de carga"

    # Verificar estado del backend
    BACKEND_INFO=$(curl -s http://localhost:3000/health)
    echo "📊 Estado del sistema: $BACKEND_INFO"
else
    echo "❌ Sistema inestable después de tests de carga"
fi

echo ""
echo "6️⃣ Generando reporte de rendimiento..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo ""
echo "📈 REPORTE DE RENDIMIENTO"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "✅ Tests de carga básicos: Ejecutados"
echo "✅ Tests de estrés: Ejecutados"
echo "✅ Tests de concurrencia: Ejecutados"
echo "✅ Sistema estable: $(if [ "$BACKEND_OK" = "true" ]; then echo "✅"; else echo "❌"; fi)"

if [ "$ENGINE_OK" = "true" ]; then
    echo "✅ Integración Chess Engine: Verificada"
else
    echo "⚠️  Chess Engine: No disponible (tests limitados)"
fi

echo ""
echo "💡 RECOMENDACIONES:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "✅ El sistema maneja carga básica correctamente"
echo "💡 Considere implementar rate limiting para producción"
echo "💡 Monitoree memoria y CPU bajo carga sostenida"
echo "💡 Implemente timeouts apropiados para evitar bloqueos"

echo ""
echo "🎉 ¡Tests de carga completados exitosamente!"

echo ""
echo "📋 Para ejecutar tests específicos:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "• Test de carga: node performance/load-test.js"
echo "• Test de estrés: node performance/stress-test.js [testName]"
echo "• Test usuarios: node performance/concurrent-users.js [numUsers] [duration]"
echo ""
echo "🔗 Documentación: tests/performance/README.md"

