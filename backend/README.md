# Chess Backend API

Backend Node.js/TypeScript para Chess App. Proporciona API REST y WebSocket para partidas de ajedrez en tiempo real con integración al motor Python.

## 🏗️ Arquitectura

### Stack Tecnológico
- **Runtime:** Node.js 18+
- **Lenguaje:** TypeScript 5+
- **Framework:** Express
- **WebSocket:** Socket.IO
- **Validación:** Zod
- **HTTP Client:** Axios
- **Chess Logic:** chess.js

### Estructura de Capas

```
src/
├── index.ts              # Entry point y configuración
├── routes/               # Definición de rutas
│   ├── gameRoutes.ts
│   └── index.ts
├── controllers/          # Lógica de negocio
│   └── gameController.ts
├── services/             # Servicios de dominio
│   ├── gameManager.ts          # Gestión de partidas
│   └── chessEngineClient.ts    # Cliente Python
└── types/                # Tipos TypeScript
    ├── game.types.ts
    ├── api.types.ts
    └── index.ts
```

## 🚀 Setup y Ejecución

### Prerequisitos
- Node.js 18+ instalado
- Chess Engine Python corriendo en puerto 5000

### Instalación

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp env.example .env

# Editar .env si es necesario
# PYTHON_ENGINE_URL=http://localhost:5000
# PORT=3000
# CORS_ORIGIN=http://localhost:5173
```

### Desarrollo

```bash
# Modo desarrollo con hot reload
npm run dev
```

### Producción

```bash
# Compilar TypeScript
npm run build

# Ejecutar build
npm start
```

### Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch
```

## 📡 API REST Endpoints

### Base URL: `http://localhost:3000/api`

### Health Check

```http
GET /health

Response 200:
{
  "status": "ok",
  "message": "Backend is running",
  "services": {
    "backend": "online",
    "pythonEngine": "online"
  },
  "stats": {
    "activeGames": 2,
    "totalGames": 5
  }
}
```

### Iniciar Partida

```http
POST /api/game/start

Request Body (opcional):
{
  "playerColor": "white" | "black"
}

Response 201:
{
  "gameId": "uuid-v4",
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "status": "active"
}
```

### Realizar Movimiento

```http
POST /api/game/:id/move

Request Body:
{
  "move": "e2e4"  // Notación UCI o SAN
}

Response 200:
{
  "gameId": "uuid-v4",
  "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  "moves": ["e4"],
  "status": "active",
  "lastMove": "e4"
}
```

### Obtener Estado de Partida

```http
GET /api/game/:id

Response 200:
{
  "gameId": "uuid-v4",
  "fen": "...",
  "moves": ["e4", "e5", "Nf3"],
  "status": "active",
  "createdAt": "2025-10-10T12:00:00.000Z",
  "updatedAt": "2025-10-10T12:05:00.000Z"
}
```

### Solicitar Movimiento del Bot

```http
POST /api/game/:id/bot-move

Response 200:
{
  "gameId": "uuid-v4",
  "move": "e7e5",
  "fen": "...",
  "evaluation": 0.15,
  "status": "active"
}

Response 503 (Python no disponible):
{
  "error": "Service Unavailable",
  "message": "Chess engine not running on http://localhost:5000",
  "statusCode": 503
}
```

## 🔌 WebSocket Events

### Conexión: `ws://localhost:3000`

### Cliente → Servidor

#### Unirse a Partida
```javascript
socket.emit('game:join', { 
  gameId: 'uuid-v4' 
});
```

#### Realizar Movimiento
```javascript
socket.emit('game:move', { 
  gameId: 'uuid-v4',
  move: 'e2e4'
});
```

### Servidor → Cliente

#### Partida Actualizada
```javascript
socket.on('game:updated', (data) => {
  // data: { gameId, fen, moves, status, winner, lastMove }
});
```

#### Movimiento del Bot
```javascript
socket.on('game:bot-move', (data) => {
  // data: { gameId, move, fen, evaluation, status, winner }
});
```

#### Error
```javascript
socket.on('game:error', (data) => {
  // data: { message: string }
});
```

## 🔗 Integración con Chess Engine Python

### Configuración

El backend se comunica con el motor Python vía HTTP:

- **URL:** `http://localhost:5000` (configurable en `.env`)
- **Timeout:** 5000ms
- **Reintentos:** 3 intentos con backoff exponencial

### Endpoint Utilizado

```http
POST http://localhost:5000/get-move

Request:
{
  "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"
}

Response:
{
  "move": "e7e5",
  "evaluation": 0.15
}
```

### Manejo de Errores

El cliente incluye manejo robusto de errores:

- **ECONNREFUSED:** Python no está corriendo
- **ETIMEDOUT:** Timeout en la respuesta
- **Reintentos:** 3 intentos automáticos con espera progresiva

## 🎮 Flujo de Juego Completo

### 1. Iniciar Partida (REST)
```
Frontend → Backend: POST /api/game/start
Backend → Frontend: { gameId, fen, status }
```

### 2. Unirse a Partida (WebSocket)
```
Frontend → Backend: socket.emit('game:join', { gameId })
Backend → Frontend: socket.emit('game:updated', { ... })
```

### 3. Movimiento del Jugador (WebSocket)
```
Frontend → Backend: socket.emit('game:move', { gameId, move })
Backend: Valida y aplica movimiento
Backend → Frontend: socket.emit('game:updated', { ... })
```

### 4. Respuesta del Bot (Automática)
```
Backend → Python: POST /get-move { fen }
Python → Backend: { move, evaluation }
Backend: Aplica movimiento del bot
Backend → Frontend: socket.emit('game:bot-move', { ... })
```

## 🧪 Testing

### Tests Unitarios

```bash
npm test
```

Tests incluidos:
- Validación de movimientos
- Gestión de estado de partidas
- Integración con Python (mocked)
- Manejo de errores

### Tests Manuales

#### 1. Verificar Health
```bash
curl http://localhost:3000/health
```

#### 2. Crear Partida
```bash
curl -X POST http://localhost:3000/api/game/start \
  -H "Content-Type: application/json"
```

#### 3. Realizar Movimiento
```bash
curl -X POST http://localhost:3000/api/game/{gameId}/move \
  -H "Content-Type: application/json" \
  -d '{"move":"e2e4"}'
```

#### 4. Movimiento del Bot
```bash
curl -X POST http://localhost:3000/api/game/{gameId}/bot-move
```

## 🔐 Seguridad

### CORS
- Configurado para origen `http://localhost:5173` (frontend)
- Modificable en `.env` → `CORS_ORIGIN`

### Validación
- Zod schemas en todos los endpoints
- Validación de UUIDs
- Validación de movimientos con chess.js

### Rate Limiting
⚠️ **TODO:** Implementar rate limiting para producción

## 📊 Estado en Memoria

Las partidas se almacenan en memoria (Map). **Nota:** En producción considerar:

- Base de datos (PostgreSQL/MongoDB)
- Redis para caché
- Persistencia de partidas

## 🐛 Troubleshooting

### Error: "Chess engine not responding"
**Causa:** Motor Python no está corriendo  
**Solución:**
```bash
cd chess-engine
.\venv\Scripts\Activate.ps1
python app.py
```

### Error: "CORS policy"
**Causa:** Frontend en puerto diferente a 5173  
**Solución:** Actualizar `CORS_ORIGIN` en `.env`

### Error: "Movimiento inválido"
**Causa:** Notación incorrecta  
**Solución:** Usar notación UCI (ej: "e2e4") o SAN (ej: "e4")

## 📝 Variables de Entorno

Crear archivo `.env` basado en `env.example`:

```bash
NODE_ENV=development
PORT=3000
PYTHON_ENGINE_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:5173
```

## 🚢 Deployment (Futuro)

### Consideraciones

- [ ] Base de datos para persistencia
- [ ] Rate limiting con express-rate-limit
- [ ] Logging con Winston o Pino
- [ ] Monitoreo con Sentry
- [ ] Variables de entorno seguras
- [ ] Health checks avanzados
- [ ] Clustering para escalabilidad

## 📚 Documentación Adicional

- [API.md](./API.md) - Documentación detallada de API
- [ARCHITECTURE.md](../docs/ARCHITECTURE.md) - Arquitectura completa del sistema
- [WORKFLOW.md](../docs/WORKFLOW.md) - Flujo de desarrollo

## 🤝 Contribución

Ver [WORKFLOW.md](../docs/WORKFLOW.md) para flujo de trabajo con Git y convenciones de commits.

## 📄 Licencia

MIT

