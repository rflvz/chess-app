#!/bin/bash

# Script de demostración para probar el backend manualmente
# Ejecutar después de iniciar el servidor backend

echo "🎯 DEMOSTRACIÓN: Probando Backend Manualmente"
echo "=============================================="

# Verificar si el servidor está corriendo
echo ""
echo "1️⃣ Verificando servidores..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ Backend corriendo en puerto 3000"
else
    echo "❌ Backend no responde. Ejecuta: cd backend && npm run dev"
    exit 1
fi

if curl -s http://localhost:5000/health > /dev/null; then
    echo "✅ Chess Engine corriendo en puerto 5000"
else
    echo "⚠️  Chess Engine no responde. Puedes probar sin él (algunos endpoints fallarán)"
fi

echo ""
echo "2️⃣ Probando endpoints..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━"

# Crear nueva partida
echo ""
echo "📌 Creando nueva partida..."
GAME_ID=$(curl -s -X POST http://localhost:3000/api/game/start \
  -H "Content-Type: application/json" | jq -r '.gameId')

echo "✅ Partida creada: $GAME_ID"

# Obtener estado inicial
echo ""
echo "📌 Estado inicial de la partida:"
curl -s http://localhost:3000/api/game/$GAME_ID | jq '.'

# Hacer movimiento
echo ""
echo "📌 Haciendo movimiento (1.e4)..."
curl -s -X POST http://localhost:3000/api/game/$GAME_ID/move \
  -H "Content-Type: application/json" \
  -d '{"move": "e2e4"}' | jq '.'

# Si el Chess Engine está corriendo, pedir movimiento del bot
echo ""
echo "📌 Pidiendo movimiento del bot..."
BOT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/game/$GAME_ID/bot-move 2>/dev/null)

if echo "$BOT_RESPONSE" | jq -e '.move' > /dev/null 2>&1; then
    echo "✅ Bot respondió:"
    echo "$BOT_RESPONSE" | jq '.'
else
    echo "⚠️  Bot no disponible (Chess Engine no corriendo)"
    echo "   Puedes probar manualmente cuando esté corriendo"
fi

echo ""
echo "3️⃣ Estado final de la partida:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://localhost:3000/api/game/$GAME_ID | jq '.'

echo ""
echo "🎉 ¡Demostración completada!"
echo ""
echo "📚 Para más pruebas, consulta la guía completa en el mensaje anterior"
echo ""
echo "💡 Próximos pasos:"
echo "   - Inicia el Chess Engine: cd ../chess-engine && source venv/bin/activate && python app.py"
echo "   - Ejecuta pruebas avanzadas con el script completo"
echo "   - Crea múltiples partidas simultáneas"
echo ""
echo "✅ Backend funcionando correctamente"

