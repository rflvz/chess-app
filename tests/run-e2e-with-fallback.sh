#!/bin/bash

# Script para ejecutar tests E2E con fallback para cuando Chess Engine no esté disponible
# Ejecuta tests básicos primero, luego tests avanzados si el Chess Engine está disponible

set -e

echo "🎯 Ejecutando Tests E2E - Chess App Integration"
echo "==============================================="

cd /home/raflvz/Documentos/GitHub/chess-app/tests

echo ""
echo "1️⃣ Verificando servidores disponibles..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Verificar backend
if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ Backend corriendo en puerto 3000"
    BACKEND_OK=true
else
    echo "❌ Backend no responde en puerto 3000"
    BACKEND_OK=false
fi

# Verificar Chess Engine
if curl -s http://localhost:5000/health > /dev/null; then
    echo "✅ Chess Engine corriendo en puerto 5000"
    ENGINE_OK=true
else
    echo "⚠️  Chess Engine no responde en puerto 5000"
    ENGINE_OK=false
fi

echo ""
echo "2️⃣ Ejecutando tests básicos (no requieren Chess Engine)..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$BACKEND_OK" = "true" ]; then
    echo "🧪 Ejecutando tests básicos de integración..."

    # Ejecutar tests básicos que funcionan sin Chess Engine
    npx vitest run --config vitest.e2e.config.ts e2e/simple-integration.test.ts

    echo "✅ Tests básicos completados exitosamente"
else
    echo "❌ No se pueden ejecutar tests básicos (backend no disponible)"
    exit 1
fi

echo ""
echo "3️⃣ Ejecutando tests avanzados (requieren Chess Engine)..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$ENGINE_OK" = "true" ] && [ "$BACKEND_OK" = "true" ]; then
    echo "🧪 Ejecutando tests avanzados de integración con Chess Engine..."

    # Ejecutar tests que requieren el Chess Engine
    npx vitest run --config vitest.e2e.config.ts e2e/chess-engine-integration.test.ts

    echo "✅ Tests avanzados completados exitosamente"
else
    echo "⚠️  Saltando tests avanzados (Chess Engine no disponible)"
    echo "💡 Para ejecutar tests completos:"
    echo "   1. Inicia Chess Engine: cd ../chess-engine && source venv/bin/activate && python app.py"
    echo "   2. Ejecuta: $0"
fi

echo ""
echo "🎉 ¡Tests E2E completados!"

if [ "$ENGINE_OK" = "true" ]; then
    echo ""
    echo "📊 Resumen completo:"
    echo "   ✅ Backend: funcionando"
    echo "   ✅ Chess Engine: funcionando"
    echo "   ✅ Tests básicos: ejecutados"
    echo "   ✅ Tests avanzados: ejecutados"
    echo "   ✅ Integración completa: verificada"
else
    echo ""
    echo "📊 Resumen parcial:"
    echo "   ✅ Backend: funcionando"
    echo "   ⚠️  Chess Engine: no disponible"
    echo "   ✅ Tests básicos: ejecutados"
    echo "   ⏭️  Tests avanzados: saltados"
    echo "   ❓ Integración Chess Engine: pendiente"
fi

echo ""
echo "💡 Para ejecutar tests completos:"
echo "   cd ../chess-engine && source venv/bin/activate && python app.py &"
echo "   cd ../tests && $0"

echo ""
echo "🔗 Documentación: tests/e2e/README.md"

