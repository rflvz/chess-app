# Chess Backend - Documentación Detallada de API

Documentación completa de endpoints REST y eventos WebSocket del backend de Chess App.

---

## 📋 Índice

1. [Información General](#información-general)
2. [Autenticación](#autenticación)
3. [Endpoints REST](#endpoints-rest)
4. [WebSocket Events](#websocket-events)
5. [Tipos de Datos](#tipos-de-datos)
6. [Códigos de Error](#códigos-de-error)
7. [Ejemplos de Uso](#ejemplos-de-uso)

---

## 📡 Información General

### Base URL
```
http://localhost:3000
```

### Content-Type
Todos los requests y responses usan:
```
Content-Type: application/json
```

### CORS
El backend permite requests desde:
```
Origin: http://localhost:5173
```

---

## 🔐 Autenticación

**Estado actual:** No requiere autenticación

**Futuro:** JWT tokens para usuarios autenticados

---

## 🌐 Endpoints REST

### 1. Health Check

Verifica el estado del servidor y servicios conectados.

**Endpoint:** `GET /health`

**Response 200:**
```json
{
  "status": "ok",
  "message": "Backend is running",
  "services": {
    "backend": "online",
    "pythonEngine": "online" | "offline"
  },
  "stats": {
    "activeGames": 2,
    "totalGames": 5
  }
}
```

**Ejemplo:**
```bash
curl http://localhost:3000/health
```

---

### 2. Iniciar Nueva Partida

Crea una nueva partida de ajedrez.

**Endpoint:** `POST /api/game/start`

**Request Body (opcional):**
```json
{
  "playerColor": "white" | "black"  // Opcional
}
```

**Response 201:**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "status": "active"
}
```

**Response 400 (Validación):**
```json
{
  "error": "Validation Error",
  "message": "playerColor debe ser 'white' o 'black'",
  "statusCode": 400
}
```

**Response 500:**
```json
{
  "error": "Internal Server Error",
  "message": "Error al crear la partida",
  "statusCode": 500
}
```

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/api/game/start \
  -H "Content-Type: application/json" \
  -d '{"playerColor":"white"}'
```

---

### 3. Realizar Movimiento del Jugador

Ejecuta un movimiento en una partida existente.

**Endpoint:** `POST /api/game/:id/move`

**Parámetros URL:**
- `id` (string, required): UUID de la partida

**Request Body:**
```json
{
  "move": "e2e4"  // Notación UCI (e2e4) o SAN (e4)
}
```

**Response 200:**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  "moves": ["e4"],
  "status": "active",
  "lastMove": "e4"
}
```

**Response 200 (Partida Terminada):**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "fen": "...",
  "moves": ["e4", "e5", "Qh5", "Nc6", "Qxf7#"],
  "status": "finished",
  "winner": "white",
  "lastMove": "Qxf7#"
}
```

**Response 400:**
```json
{
  "error": "Bad Request",
  "message": "Movimiento inválido: e2e5",
  "statusCode": 400
}
```

**Response 404:**
```json
{
  "error": "Not Found",
  "message": "Partida 550e8400-... no encontrada",
  "statusCode": 404
}
```

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/api/game/550e8400-e29b-41d4-a716-446655440000/move \
  -H "Content-Type: application/json" \
  -d '{"move":"e2e4"}'
```

---

### 4. Obtener Estado de Partida

Consulta el estado actual de una partida.

**Endpoint:** `GET /api/game/:id`

**Parámetros URL:**
- `id` (string, required): UUID de la partida

**Response 200:**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
  "moves": ["e4", "e5"],
  "status": "active",
  "createdAt": "2025-10-10T12:00:00.000Z",
  "updatedAt": "2025-10-10T12:05:30.000Z"
}
```

**Response 404:**
```json
{
  "error": "Not Found",
  "message": "Partida 550e8400-... no encontrada",
  "statusCode": 404
}
```

**Ejemplo:**
```bash
curl http://localhost:3000/api/game/550e8400-e29b-41d4-a716-446655440000
```

---

### 5. Solicitar Movimiento del Bot

Solicita que el bot (motor Python) calcule y ejecute su movimiento.

**Endpoint:** `POST /api/game/:id/bot-move`

**Parámetros URL:**
- `id` (string, required): UUID de la partida

**Response 200:**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "move": "e7e5",
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
  "evaluation": 0.15,
  "status": "active"
}
```

**Response 400 (Partida Finalizada):**
```json
{
  "error": "Bad Request",
  "message": "La partida ya ha finalizado",
  "statusCode": 400
}
```

**Response 404:**
```json
{
  "error": "Not Found",
  "message": "Partida 550e8400-... no encontrada",
  "statusCode": 404
}
```

**Response 503 (Python Offline):**
```json
{
  "error": "Service Unavailable",
  "message": "Chess engine not running on http://localhost:5000. Make sure Python server is started.",
  "statusCode": 503
}
```

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/api/game/550e8400-e29b-41d4-a716-446655440000/bot-move
```

---

## 🔌 WebSocket Events

### Conexión

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');
```

### Cliente → Servidor

#### 1. Unirse a Partida

Suscribe al cliente a una partida específica para recibir actualizaciones.

**Event:** `game:join`

**Payload:**
```javascript
{
  gameId: "550e8400-e29b-41d4-a716-446655440000"
}
```

**Respuesta:**
- `game:updated` con el estado actual
- `game:error` si la partida no existe

**Ejemplo:**
```javascript
socket.emit('game:join', { 
  gameId: '550e8400-e29b-41d4-a716-446655440000' 
});
```

---

#### 2. Realizar Movimiento

Ejecuta un movimiento y automáticamente solicita respuesta del bot.

**Event:** `game:move`

**Payload:**
```javascript
{
  gameId: "550e8400-e29b-41d4-a716-446655440000",
  move: "e2e4"  // UCI o SAN
}
```

**Respuestas:**
- `game:updated` con partida actualizada
- `game:bot-move` con movimiento del bot (si partida activa)
- `game:error` si movimiento inválido

**Ejemplo:**
```javascript
socket.emit('game:move', { 
  gameId: '550e8400-e29b-41d4-a716-446655440000',
  move: 'e2e4'
});
```

---

### Servidor → Cliente

#### 1. Partida Actualizada

Se emite cuando hay cambios en el estado de la partida.

**Event:** `game:updated`

**Payload:**
```javascript
{
  gameId: "550e8400-e29b-41d4-a716-446655440000",
  fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  moves: ["e4"],
  status: "active" | "finished",
  winner: "white" | "black" | "draw" | null,
  lastMove: "e4"
}
```

**Ejemplo:**
```javascript
socket.on('game:updated', (data) => {
  console.log('Partida actualizada:', data);
  updateChessboard(data.fen);
});
```

---

#### 2. Movimiento del Bot

Se emite después de que el bot calcula y ejecuta su movimiento.

**Event:** `game:bot-move`

**Payload:**
```javascript
{
  gameId: "550e8400-e29b-41d4-a716-446655440000",
  move: "e7e5",
  fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
  evaluation: 0.15,
  status: "active" | "finished",
  winner: "white" | "black" | "draw" | null
}
```

**Ejemplo:**
```javascript
socket.on('game:bot-move', (data) => {
  console.log('Bot movió:', data.move);
  console.log('Evaluación:', data.evaluation);
  updateChessboard(data.fen);
});
```

---

#### 3. Error

Se emite cuando ocurre un error durante el procesamiento.

**Event:** `game:error`

**Payload:**
```javascript
{
  message: "Movimiento inválido: e2e5"
}
```

**Ejemplo:**
```javascript
socket.on('game:error', (data) => {
  console.error('Error:', data.message);
  showErrorToUser(data.message);
});
```

---

## 📊 Tipos de Datos

### GameStatus
```typescript
type GameStatus = 'active' | 'finished';
```

### GameWinner
```typescript
type GameWinner = 'white' | 'black' | 'draw' | null;
```

### PlayerColor
```typescript
type PlayerColor = 'white' | 'black';
```

### FEN String
Notación Forsyth-Edwards para representar posición:
```
rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
```

### Notación de Movimiento

**UCI (Universal Chess Interface):**
```
e2e4  // Peón de e2 a e4
e7e8q // Peón de e7 a e8 con promoción a dama
```

**SAN (Standard Algebraic Notation):**
```
e4    // Peón a e4
Nf3   // Caballo a f3
O-O   // Enroque corto
Qxf7# // Dama captura en f7, jaque mate
```

---

## ❌ Códigos de Error

| Código | Tipo | Descripción |
|--------|------|-------------|
| 200 | OK | Request exitoso |
| 201 | Created | Recurso creado |
| 400 | Bad Request | Datos inválidos o movimiento ilegal |
| 404 | Not Found | Partida no encontrada |
| 500 | Internal Server Error | Error del servidor |
| 503 | Service Unavailable | Motor Python no disponible |

---

## 💡 Ejemplos de Uso

### Flujo Completo: REST + WebSocket

#### 1. Crear Partida (REST)
```javascript
const response = await fetch('http://localhost:3000/api/game/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
});

const { gameId } = await response.json();
console.log('Partida creada:', gameId);
```

#### 2. Conectar WebSocket
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Conectado a WebSocket');
  
  // Unirse a la partida
  socket.emit('game:join', { gameId });
});
```

#### 3. Escuchar Eventos
```javascript
socket.on('game:updated', (data) => {
  console.log('Partida actualizada:', data.fen);
});

socket.on('game:bot-move', (data) => {
  console.log('Bot movió:', data.move);
  console.log('Evaluación:', data.evaluation);
});

socket.on('game:error', (data) => {
  console.error('Error:', data.message);
});
```

#### 4. Realizar Movimiento
```javascript
socket.emit('game:move', {
  gameId,
  move: 'e2e4'
});
```

---

### Ejemplo: React Hook Personalizado

```typescript
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function useChessGame(gameId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [fen, setFen] = useState<string>('');
  const [moves, setMoves] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'finished'>('active');

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('game:join', { gameId });
    });

    newSocket.on('game:updated', (data) => {
      setFen(data.fen);
      setMoves(data.moves);
      setStatus(data.status);
    });

    newSocket.on('game:bot-move', (data) => {
      setFen(data.fen);
      setStatus(data.status);
    });

    return () => {
      newSocket.close();
    };
  }, [gameId]);

  const makeMove = (move: string) => {
    socket?.emit('game:move', { gameId, move });
  };

  return { fen, moves, status, makeMove };
}
```

---

### Ejemplo: Solicitar Movimiento del Bot (REST)

```javascript
async function requestBotMove(gameId) {
  try {
    const response = await fetch(
      `http://localhost:3000/api/game/${gameId}/bot-move`,
      { method: 'POST' }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Error:', error.message);
      return;
    }

    const data = await response.json();
    console.log('Bot movió:', data.move);
    console.log('Nueva posición:', data.fen);
    console.log('Evaluación:', data.evaluation);
  } catch (error) {
    console.error('Error de red:', error);
  }
}
```

---

## 🔄 Flujo Completo de Partida

```
1. Frontend crea partida
   POST /api/game/start → { gameId, fen, status }

2. Frontend conecta WebSocket
   socket.connect()
   socket.emit('game:join', { gameId })
   → socket.on('game:updated', ...)

3. Jugador mueve
   socket.emit('game:move', { gameId, move: 'e2e4' })
   → Backend valida y aplica movimiento
   → socket.on('game:updated', { fen, moves, ... })

4. Bot responde (automático)
   → Backend solicita a Python: POST /get-move
   → Python responde: { move: 'e7e5', evaluation: 0.15 }
   → Backend aplica movimiento
   → socket.on('game:bot-move', { move, fen, evaluation })

5. Repetir pasos 3-4 hasta fin de partida
   → status: 'finished'
   → winner: 'white' | 'black' | 'draw'
```

---

## 📚 Referencias

- [Socket.IO Client Docs](https://socket.io/docs/v4/client-api/)
- [Express.js Docs](https://expressjs.com/)
- [Chess.js Library](https://github.com/jhlywa/chess.js)
- [Zod Validation](https://zod.dev/)

---

## 🐛 Troubleshooting

### WebSocket no conecta
**Solución:** Verificar CORS y URL correcta

### Bot no responde
**Solución:** Asegurar que Python esté corriendo en puerto 5000

### Movimientos inválidos
**Solución:** Usar notación UCI válida (e.g., "e2e4" no "e4e2")

---

**Documentación actualizada:** Octubre 2025

