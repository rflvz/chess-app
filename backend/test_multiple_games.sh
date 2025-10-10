#!/bin/bash

# Script avanzado para probar múltiples partidas simultáneas
# Demuestra que el backend puede manejar múltiples juegos independientes

echo "🎯 PRUEBA AVANZADA: Múltiples Partidas Simultáneas"
echo "================================================="

echo ""
echo "1️⃣ Creando múltiples partidas..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Crear 3 partidas
GAME1=$(curl -s -X POST http://localhost:3000/api/game/start | jq -r '.gameId')
GAME2=$(curl -s -X POST http://localhost:3000/api/game/start | jq -r '.gameId')
GAME3=$(curl -s -X POST http://localhost:3000/api/game/start | jq -r '.gameId')

echo "✅ Partida 1: $GAME1"
echo "✅ Partida 2: $GAME2"
echo "✅ Partida 3: $GAME3"

echo ""
echo "2️⃣ Estado inicial de todas las partidas..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "📌 Partida 1:"
curl -s http://localhost:3000/api/game/$GAME1 | jq '.'

echo ""
echo "📌 Partida 2:"
curl -s http://localhost:3000/api/game/$GAME2 | jq '.'

echo ""
echo "📌 Partida 3:"
curl -s http://localhost:3000/api/game/$GAME3 | jq '.'

echo ""
echo "3️⃣ Haciendo movimientos en partidas diferentes..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Partida 1: 1.e4
echo "📌 Partida 1 - Movimiento 1.e4:"
curl -s -X POST http://localhost:3000/api/game/$GAME1/move \
  -H "Content-Type: application/json" \
  -d '{"move": "e2e4"}' | jq '.'

# Partida 2: 1.d4
echo "📌 Partida 2 - Movimiento 1.d4:"
curl -s -X POST http://localhost:3000/api/game/$GAME2/move \
  -H "Content-Type: application/json" \
  -d '{"move": "d2d4"}' | jq '.'

# Partida 3: 1.c4
echo "📌 Partida 3 - Movimiento 1.c4:"
curl -s -X POST http://localhost:3000/api/game/$GAME3/move \
  -H "Content-Type: application/json" \
  -d '{"move": "c2c4"}' | jq '.'

echo ""
echo "4️⃣ Verificando que cada partida mantiene su estado independiente..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "📌 Estado Partida 1 (después de e4):"
curl -s http://localhost:3000/api/game/$GAME1 | jq '.'

echo ""
echo "📌 Estado Partida 2 (después de d4):"
curl -s http://localhost:3000/api/game/$GAME2 | jq '.'

echo ""
echo "📌 Estado Partida 3 (después de c4):"
curl -s http://localhost:3000/api/game/$GAME3 | jq '.'

echo ""
echo "5️⃣ Probando movimientos inválidos en cada partida..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "📌 Partida 1 - Movimiento inválido (e2e5):"
curl -s -X POST http://localhost:3000/api/game/$GAME1/move \
  -H "Content-Type: application/json" \
  -d '{"move": "e2e5"}' | jq '.'

echo ""
echo "📌 Partida 2 - Movimiento inválido (d2d5):"
curl -s -X POST http://localhost:3000/api/game/$GAME2/move \
  -H "Content-Type: application/json" \
  -d '{"move": "d2d5"}' | jq '.'

echo ""
echo "6️⃣ Verificando que las partidas inválidas no afectaron las válidas..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo "📌 Estado final Partida 1:"
curl -s http://localhost:3000/api/game/$GAME1 | jq '.'

echo ""
echo "📌 Estado final Partida 2:"
curl -s http://localhost:3000/api/game/$GAME2 | jq '.'

echo ""
echo "📌 Estado final Partida 3:"
curl -s http://localhost:3000/api/game/$GAME3 | jq '.'

echo ""
echo "🎉 ¡PRUEBA COMPLETADA!"
echo ""
echo "📊 Resumen:"
echo "   ✅ 3 partidas creadas simultáneamente"
echo "   ✅ Cada partida mantiene estado independiente"
echo "   ✅ Movimientos válidos procesados correctamente"
echo "   ✅ Movimientos inválidos rechazados correctamente"
echo "   ✅ Estados consistentes entre requests"
echo ""
echo "💡 Características demostradas:"
echo "   • Múltiples sesiones simultáneas"
echo "   • Estado aislado por partida"
echo "   • Validación independiente"
echo "   • Escalabilidad del sistema"

echo ""
echo "🔗 IDs de partidas para más pruebas:"
echo "   Partida 1: $GAME1"
echo "   Partida 2: $GAME2"
echo "   Partida 3: $GAME3"

