# Arquitectura Técnica - Chess App

Este documento describe la arquitectura completa del sistema, comunicación entre componentes, tecnologías y decisiones de diseño.

---

## 🏗️ Visión General de la Arquitectura

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│                   React + TypeScript                        │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  ChessBoard  │  │ GameControls │  │ MoveHistory  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  ┌──────────────────────────────────────────────────┐     │
│  │          State Management (Zustand)              │     │
│  └──────────────────────────────────────────────────┘     │
│                                                             │
│           http://localhost:5173                             │
└─────────────────────┬───────────────────┬───────────────────┘
                      │                   │
                  REST API          WebSocket (Socket.IO)
                      │                   │
                      ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                              │
│                 Node.js + TypeScript                        │
│                                                             │
│  ┌──────────┐  ┌─────────────┐  ┌────────────────────┐    │
│  │  Routes  │→ │ Controllers │→ │    Services        │    │
│  └──────────┘  └─────────────┘  └────────────────────┘    │
│                                           │                 │
│  ┌──────────────────────────────────────┐│                 │
│  │   Game Manager (Estado en memoria)   ││                 │
│  └──────────────────────────────────────┘│                 │
│                                           │                 │
│           http://localhost:3000           │                 │
└───────────────────────────────────────────┼─────────────────┘
                                            │
                                      HTTP Request
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    CHESS ENGINE                             │
│                        Python                               │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Bot    │→ │  Engine  │→ │Evaluator │→ │ API REST │   │
│  │ 400 ELO  │  │ Minimax  │  │          │  │  Flask   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                             │
│           http://localhost:5000                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Stack Tecnológico

### Frontend
- **Framework:** React 18+
- **Lenguaje:** TypeScript 5+
- **Build Tool:** Vite
- **UI Ajedrez:** react-chessboard
- **Validación:** chess.js
- **Estado:** Zustand
- **Estilos:** TailwindCSS
- **WebSocket:** Socket.IO Client
- **HTTP:** Axios

### Backend
- **Runtime:** Node.js 18+
- **Lenguaje:** TypeScript 5+
- **Framework:** Express
- **WebSocket:** Socket.IO
- **Validación:** Zod
- **HTTP Client:** Axios
- **Testing:** Jest/Vitest

### Chess Engine
- **Lenguaje:** Python 3.10+
- **Framework API:** Flask
- **Motor Ajedrez:** python-chess
- **Testing:** pytest

---

## 🔌 Comunicación Entre Servicios

### 1. Frontend ↔ Backend

#### REST API

**Endpoints disponibles:**

```typescript
// Iniciar nueva partida
POST /api/game/start
Response: {
  gameId: string,
  fen: string,
  status: 'active'
}

// Hacer movimiento
POST /api/game/:id/move
Body: { move: 'e2e4' }
Response: {
  gameId: string,
  fen: string,
  moves: string[],
  status: 'active' | 'finished'
}

// Obtener estado
GET /api/game/:id
Response: {
  gameId: string,
  fen: string,
  moves: string[],
  status: 'active' | 'finished',
  winner?: 'white' | 'black' | 'draw'
}

// Solicitar movimiento del bot
POST /api/game/:id/bot-move
Response: {
  move: string,
  fen: string,
  evaluation: number
}
```

#### WebSocket Events

**Client → Server:**
```typescript
// Unirse a partida
socket.emit('game:join', { gameId: string })

// Hacer movimiento
socket.emit('game:move', {
  gameId: string,
  move: string
})
```

**Server → Client:**
```typescript
// Partida actualizada
socket.on('game:updated', {
  gameId: string,
  fen: string,
  lastMove: string
})

// Movimiento del bot
socket.on('game:bot-move', {
  gameId: string,
  move: string,
  fen: string
})

// Error en partida
socket.on('game:error', {
  message: string
})
```

---

### 2. Backend ↔ Chess Engine (Python)

#### HTTP REST Communication

**Cliente en Backend:**
```typescript
// src/services/chessEngineClient.ts

import axios from 'axios';

const PYTHON_API_URL = 'http://localhost:5000';

interface BotMoveRequest {
  fen: string;
}

interface BotMoveResponse {
  move: string;
  evaluation: number;
}

export async function getBotMove(fen: string): Promise<string> {
  try {
    const response = await axios.post<BotMoveResponse>(
      `${PYTHON_API_URL}/get-move`,
      { fen },
      {
        timeout: 5000,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    return response.data.move;
  } catch (error) {
    // Retry logic
    throw new Error('Chess engine not responding');
  }
}
```

**API en Python:**
```python
# chess-engine/app.py

from flask import Flask, request, jsonify
from flask_cors import CORS
from engine import ChessEngine

app = Flask(__name__)
CORS(app)

engine = ChessEngine()

@app.route('/get-move', methods=['POST'])
def get_move():
    data = request.get_json()
    fen = data.get('fen')
    
    if not fen:
        return jsonify({'error': 'FEN required'}), 400
    
    try:
        move, evaluation = engine.get_best_move(fen)
        return jsonify({
            'move': move.uci(),
            'evaluation': evaluation
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
```

---

## 🎮 Flujo de Datos

### Flujo Completo de una Partida

```
1. INICIO DE PARTIDA
   Frontend → Backend: POST /api/game/start
   Backend → Frontend: { gameId, fen, status: 'active' }

2. MOVIMIENTO DEL JUGADOR
   Frontend → Backend: POST /api/game/:id/move { move: 'e2e4' }
   Backend: Valida y actualiza estado
   Backend → Frontend (WebSocket): 'game:updated'

3. MOVIMIENTO DEL BOT
   Frontend → Backend: POST /api/game/:id/bot-move
   Backend → Python: POST /get-move { fen: 'current_position' }
   Python: Calcula mejor movimiento (Minimax)
   Python → Backend: { move: 'e7e5', evaluation: 0.2 }
   Backend: Actualiza estado
   Backend → Frontend (WebSocket): 'game:bot-move'

4. ACTUALIZACIÓN UI
   Frontend: Recibe evento WebSocket
   Frontend: Actualiza tablero con animación
   Frontend: Muestra turno del jugador
```

---

## 🧠 Motor de Ajedrez - Arquitectura Interna

### Algoritmo Minimax con Alpha-Beta Pruning

```python
# chess-engine/engine.py

import chess
from evaluator import evaluate_position

class ChessEngine:
    def __init__(self, depth=2):
        self.depth = depth
    
    def get_best_move(self, fen: str):
        board = chess.Board(fen)
        best_move = None
        best_value = float('-inf')
        
        for move in board.legal_moves:
            board.push(move)
            value = self.minimax(board, self.depth - 1, 
                                float('-inf'), float('inf'), False)
            board.pop()
            
            if value > best_value:
                best_value = value
                best_move = move
        
        # Añadir factor aleatorio para 400 ELO
        best_value = self._add_noise(best_value)
        
        return best_move, best_value
    
    def minimax(self, board, depth, alpha, beta, maximizing):
        if depth == 0 or board.is_game_over():
            return evaluate_position(board)
        
        if maximizing:
            max_eval = float('-inf')
            for move in board.legal_moves:
                board.push(move)
                eval = self.minimax(board, depth - 1, alpha, beta, False)
                board.pop()
                max_eval = max(max_eval, eval)
                alpha = max(alpha, eval)
                if beta <= alpha:
                    break
            return max_eval
        else:
            min_eval = float('inf')
            for move in board.legal_moves:
                board.push(move)
                eval = self.minimax(board, depth - 1, alpha, beta, True)
                board.pop()
                min_eval = min(min_eval, eval)
                beta = min(beta, eval)
                if beta <= alpha:
                    break
            return min_eval
    
    def _add_noise(self, value):
        # 15% error rate para 400 ELO
        import random
        noise = random.uniform(-0.15, 0.15)
        return value + noise
```

### Función de Evaluación (400 ELO)

```python
# chess-engine/evaluator.py

import chess

PIECE_VALUES = {
    chess.PAWN: 1,
    chess.KNIGHT: 3,
    chess.BISHOP: 3,
    chess.ROOK: 5,
    chess.QUEEN: 9,
    chess.KING: 0
}

# Tablas de posición (simplificadas)
PAWN_TABLE = [
    0,  0,  0,  0,  0,  0,  0,  0,
    5, 10, 10,-20,-20, 10, 10,  5,
    5, -5,-10,  0,  0,-10, -5,  5,
    0,  0,  0, 20, 20,  0,  0,  0,
    5,  5, 10, 25, 25, 10,  5,  5,
   10, 10, 20, 30, 30, 20, 10, 10,
   50, 50, 50, 50, 50, 50, 50, 50,
    0,  0,  0,  0,  0,  0,  0,  0
]

def evaluate_position(board: chess.Board) -> float:
    if board.is_checkmate():
        return -9999 if board.turn else 9999
    
    if board.is_stalemate() or board.is_insufficient_material():
        return 0
    
    score = 0
    
    # Evaluar material
    for piece_type in PIECE_VALUES:
        score += len(board.pieces(piece_type, chess.WHITE)) * PIECE_VALUES[piece_type]
        score -= len(board.pieces(piece_type, chess.BLACK)) * PIECE_VALUES[piece_type]
    
    # Evaluar posición (simplificado para 400 ELO)
    for square in chess.SQUARES:
        piece = board.piece_at(square)
        if piece and piece.piece_type == chess.PAWN:
            pos_value = PAWN_TABLE[square] / 100
            score += pos_value if piece.color == chess.WHITE else -pos_value
    
    return score
```

---

## 📦 Gestión de Estado

### Backend - Game Manager

```typescript
// backend/src/services/gameManager.ts

import { Chess } from 'chess.js';

interface Game {
  id: string;
  chess: Chess;
  moves: string[];
  status: 'active' | 'finished';
  winner?: 'white' | 'black' | 'draw';
}

class GameManager {
  private games: Map<string, Game> = new Map();

  createGame(): Game {
    const id = crypto.randomUUID();
    const game: Game = {
      id,
      chess: new Chess(),
      moves: [],
      status: 'active'
    };
    this.games.set(id, game);
    return game;
  }

  makeMove(gameId: string, move: string): Game {
    const game = this.games.get(gameId);
    if (!game) throw new Error('Game not found');

    const result = game.chess.move(move);
    if (!result) throw new Error('Invalid move');

    game.moves.push(move);

    // Check game over
    if (game.chess.isGameOver()) {
      game.status = 'finished';
      if (game.chess.isCheckmate()) {
        game.winner = game.chess.turn() === 'w' ? 'black' : 'white';
      } else {
        game.winner = 'draw';
      }
    }

    return game;
  }

  getGame(gameId: string): Game | undefined {
    return this.games.get(gameId);
  }
}

export const gameManager = new GameManager();
```

### Frontend - Zustand Store

```typescript
// frontend/src/store/gameStore.ts

import { create } from 'zustand';
import { Chess } from 'chess.js';

interface GameState {
  gameId: string | null;
  chess: Chess;
  moves: string[];
  status: 'idle' | 'active' | 'finished';
  winner: 'white' | 'black' | 'draw' | null;
  
  // Actions
  startGame: (gameId: string) => void;
  makeMove: (move: string) => void;
  reset: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  gameId: null,
  chess: new Chess(),
  moves: [],
  status: 'idle',
  winner: null,

  startGame: (gameId) => set({
    gameId,
    chess: new Chess(),
    moves: [],
    status: 'active',
    winner: null
  }),

  makeMove: (move) => set((state) => {
    const newChess = new Chess(state.chess.fen());
    newChess.move(move);
    
    return {
      chess: newChess,
      moves: [...state.moves, move]
    };
  }),

  reset: () => set({
    gameId: null,
    chess: new Chess(),
    moves: [],
    status: 'idle',
    winner: null
  })
}));
```

---

## 🚀 Puertos y Servicios

| Servicio | Puerto | URL | Descripción |
|----------|--------|-----|-------------|
| Chess Engine (Python) | 5000 | http://localhost:5000 | API REST del motor |
| Backend (Node.js) | 3000 | http://localhost:3000 | API REST + WebSocket |
| Frontend (React) | 5173 | http://localhost:5173 | Interfaz de usuario |

### Configuración CORS

**Backend debe permitir:**
- Origin: `http://localhost:5173` (Frontend)
- Methods: `GET, POST, PUT, DELETE`
- Headers: `Content-Type, Authorization`

**Python debe permitir:**
- Origin: `http://localhost:3000` (Backend)
- Methods: `POST`
- Headers: `Content-Type`

---

## 🔐 Seguridad

### Validación de Datos

**Frontend:**
- Validación con chess.js antes de enviar
- Sanitización de inputs

**Backend:**
- Validación con Zod schemas
- Rate limiting (opcional)
- Validación de UUIDs

**Python:**
- Validación de FEN con python-chess
- Manejo de excepciones

### Error Handling

**Flujo de errores:**
```
Python error → Backend catch → Frontend notification
```

---

## 📊 Performance

### Optimizaciones

**Frontend:**
- React.memo para componentes pesados
- useMemo para cálculos costosos
- Debounce en inputs si aplicable

**Backend:**
- Caché de posiciones frecuentes (opcional)
- Connection pooling para WebSocket
- Async/await para no bloquear

**Python:**
- Alpha-Beta pruning para reducir búsqueda
- Transposition table (opcional para mejora)
- Profundidad limitada (2-3 para 400 ELO)

### Targets de Performance

- Respuesta del bot: < 2 segundos
- Actualización UI: < 100ms
- WebSocket latency: < 50ms

---

## 🧪 Testing Strategy

### Pirámide de Tests

```
        /\
       /  \        E2E (10%)
      /____\       - Partida completa
     /      \      
    /  Integration (30%)
   /____      \    - Python ↔ Backend
  /          __\   - Backend ↔ Frontend
 /   Unit (60%)  \ 
/________________\ - Funciones puras
                   - Componentes aislados
```

---

## 🔄 Extensibilidad Futura

### Posibles Mejoras

1. **Persistencia:**
   - Base de datos (PostgreSQL/MongoDB)
   - Guardar historial de partidas

2. **Autenticación:**
   - JWT tokens
   - OAuth providers

3. **Multijugador:**
   - Matchmaking
   - Rooms de Socket.IO

4. **IA Avanzada:**
   - Niveles de dificultad (200-2000 ELO)
   - Opening books
   - Endgame tablebases
   - Integración con Stockfish completo

5. **Analytics:**
   - Análisis de partidas
   - Gráficos de evaluación
   - Sugerencias de mejora

---

## 📝 Variables de Entorno

### Python (.env)
```bash
FLASK_ENV=development
FLASK_DEBUG=True
PORT=5000
```

### Backend (.env)
```bash
NODE_ENV=development
PORT=3000
PYTHON_ENGINE_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

---

## 🎯 Principios de Diseño

1. **Separation of Concerns:** Cada servicio tiene responsabilidad única
2. **Loose Coupling:** Servicios se comunican vía APIs bien definidas
3. **Fail-Safe:** Manejo de errores robusto en cada capa
4. **Extensible:** Fácil añadir features sin romper existentes
5. **Local-First:** Todo funciona en desarrollo local sin Docker

