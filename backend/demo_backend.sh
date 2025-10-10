#!/bin/bash

# Script mejorado de demostración del backend
# Maneja errores y muestra información más clara

echo "🎯 DEMOSTRACIÓN COMPLETA: Backend Chess App"
echo "=========================================="

# Función para verificar servidor
check_server() {
    local port=$1
    local name=$2
    if curl -s http://localhost:$port/health > /dev/null; then
        echo "✅ $name corriendo en puerto $port"
        return 0
    else
        echo "❌ $name NO responde en puerto $port"
        return 1
    fi
}

echo ""
echo "1️⃣ Verificando servidores..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

BACKEND_OK=$(check_server 3000 "Backend")
PYTHON_OK=$(check_server 5000 "Chess Engine")

echo ""
echo "2️⃣ Probando endpoints REST..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Crear nueva partida
echo ""
echo "📌 Creando nueva partida..."
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/game/start \
  -H "Content-Type: application/json")

echo "Respuesta del servidor:"
echo "$CREATE_RESPONSE" | jq '.' 2>/dev/null || echo "$CREATE_RESPONSE"

# Extraer GAME_ID si la respuesta es válida
if echo "$CREATE_RESPONSE" | jq -e '.gameId' > /dev/null 2>&1; then
    GAME_ID=$(echo "$CREATE_RESPONSE" | jq -r '.gameId')
    echo ""
    echo "✅ Partida creada exitosamente: $GAME_ID"

    # Obtener estado inicial
    echo ""
    echo "📌 Estado inicial de la partida:"
    curl -s http://localhost:3000/api/game/$GAME_ID | jq '.' 2>/dev/null || echo "Error obteniendo estado"

    # Hacer movimiento si tenemos GAME_ID válido
    echo ""
    echo "📌 Haciendo movimiento (1.e4)..."
    MOVE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/game/$GAME_ID/move \
      -H "Content-Type: application/json" \
      -d '{"move": "e2e4"}')
    echo "$MOVE_RESPONSE" | jq '.' 2>/dev/null || echo "$MOVE_RESPONSE"

    # Si el Chess Engine está corriendo, pedir movimiento del bot
    if [ "$PYTHON_OK" = "0" ]; then
        echo ""
        echo "📌 Pidiendo movimiento del bot..."
        BOT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/game/$GAME_ID/bot-move 2>/dev/null)
        if echo "$BOT_RESPONSE" | jq -e '.move' > /dev/null 2>&1; then
            echo "✅ Bot respondió:"
            echo "$BOT_RESPONSE" | jq '.' 2>/dev/null || echo "$BOT_RESPONSE"
        else
            echo "⚠️  Bot no disponible o error en respuesta"
            echo "$BOT_RESPONSE"
        fi
    else
        echo ""
        echo "📌 Bot no disponible (Chess Engine no corriendo)"
    fi

    echo ""
    echo "📌 Estado final de la partida:"
    curl -s http://localhost:3000/api/game/$GAME_ID | jq '.' 2>/dev/null || echo "Error obteniendo estado final"

else
    echo ""
    echo "❌ Error creando partida. Respuesta del servidor:"
    echo "$CREATE_RESPONSE"
fi

echo ""
echo "3️⃣ Probando casos de error..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo ""
echo "📌 Probando endpoint inexistente:"
curl -s http://localhost:3000/api/game/non-existent-id | jq '.' 2>/dev/null || echo "Error 404 esperado"

echo ""
echo "📌 Probando movimiento inválido:"
curl -s -X POST http://localhost:3000/api/game/test/move \
  -H "Content-Type: application/json" \
  -d '{"move": "e2e5"}' | jq '.' 2>/dev/null || echo "Error 400 esperado"

echo ""
echo "🎉 ¡DEMOSTRACIÓN COMPLETADA!"
echo ""
echo "📊 Resumen:"
echo "   ✅ Backend funcionando: $BACKEND_OK"
echo "   ✅ Chess Engine: $PYTHON_OK"
echo "   ✅ Creación de partidas: $(if [ ! -z "$GAME_ID" ]; then echo "✅"; else echo "❌"; fi)"
echo "   ✅ Movimientos válidos: $(if echo "$MOVE_RESPONSE" | jq -e '.moves' > /dev/null 2>&1; then echo "✅"; else echo "❌"; fi)"
echo ""
echo "💡 Para pruebas más avanzadas:"
echo "   1. Inicia Chess Engine: cd ../chess-engine && source venv/bin/activate && python app.py"
echo "   2. Ejecuta el flujo completo de partida"
echo "   3. Prueba múltiples partidas simultáneas"
echo ""
echo "📚 Consulta la guía completa en el mensaje anterior para más detalles"

if [ ! -z "$GAME_ID" ]; then
    echo ""
    echo "🔗 Partida creada para más pruebas: $GAME_ID"
fi

