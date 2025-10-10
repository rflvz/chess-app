# 🧪 AGENTE 2: Implementar Tests del Backend - PRIORIDAD CRÍTICA

**ESTE ES TU TRABAJO MÁS IMPORTANTE AHORA**

---

## ⚠️ SITUACIÓN ACTUAL

El backend tiene código completo pero **CERO tests**. Esto es un **riesgo crítico** porque:
- No sabemos si funciona correctamente
- No podemos detectar bugs
- El frontend dependerá de un backend no validado

---

## 🎯 TU MISIÓN

Crear tests completos para el backend Node.js/TypeScript.

**Tiempo estimado:** 4-6 horas  
**Prioridad:** 🔴 CRÍTICA  
**Bloqueante para:** Frontend (Agente 3)

---

## 📋 CHECKLIST DE TRABAJO

### Fase 1: Setup de Testing (30 min)

- [ ] Instalar dependencias de testing
- [ ] Configurar Jest o Vitest
- [ ] Crear estructura de carpetas para tests
- [ ] Configurar coverage
- [ ] Crear helpers y mocks

### Fase 2: Tests de Services (2 horas)

- [ ] Tests de `gameManager.ts`
- [ ] Tests de `chessEngineClient.ts`
- [ ] Mocks del motor Python
- [ ] Tests de casos edge

### Fase 3: Tests de Controllers (1.5 horas)

- [ ] Tests de `gameController.ts`
- [ ] Tests de endpoints REST
- [ ] Tests de validación (Zod)
- [ ] Tests de manejo de errores

### Fase 4: Tests de Integración (1 hora)

- [ ] Tests Python ↔ Backend
- [ ] Tests de WebSocket
- [ ] Tests de flujo completo

### Fase 5: Verificación (30 min)

- [ ] Todos los tests pasan
- [ ] Coverage > 80%
- [ ] Sin warnings de linter
- [ ] Documentar en README

---

## 🚀 PASO A PASO DETALLADO

### 1. Setup Inicial

```bash
cd /root/chess-app/backend

# Instalar dependencias de testing
npm install -D jest @types/jest ts-jest supertest @types/supertest
npm install -D @faker-js/faker

# O si prefieres Vitest:
npm install -D vitest @vitest/coverage-v8 @vitest/ui
```

### 2. Configurar Jest

Crear `backend/jest.config.js`:
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.interface.ts',
    '!src/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

### 3. Estructura de Tests

```
backend/
├── src/
│   ├── __tests__/                    # ← CREAR
│   │   ├── setup.ts                  # Setup global
│   │   ├── helpers/                  # Helpers de testing
│   │   │   ├── mockChessEngine.ts    # Mock del Python
│   │   │   └── testData.ts           # Datos de prueba
│   │   ├── services/
│   │   │   ├── gameManager.test.ts   # ← CREAR (50+ tests)
│   │   │   └── chessEngineClient.test.ts # ← CREAR (30+ tests)
│   │   └── controllers/
│   │       └── gameController.test.ts # ← CREAR (40+ tests)
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── types/
└── package.json
```

---

## 📝 TESTS A IMPLEMENTAR

### 1. gameManager.test.ts (Prioridad Alta)

```typescript
// backend/src/__tests__/services/gameManager.test.ts

import { describe, it, expect, beforeEach } from 'jest';
// o: import { describe, it, expect, beforeEach } from 'vitest';
import { gameManager } from '../../services/gameManager';

describe('GameManager', () => {
  beforeEach(() => {
    gameManager.clearAll();
  });

  describe('createGame', () => {
    it('debe crear una nueva partida con ID único', () => {
      const game = gameManager.createGame();
      
      expect(game).toBeDefined();
      expect(game.id).toBeTruthy();
      expect(game.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(game.status).toBe('active');
      expect(game.moves).toEqual([]);
    });

    it('debe crear partidas con IDs diferentes', () => {
      const game1 = gameManager.createGame();
      const game2 = gameManager.createGame();
      
      expect(game1.id).not.toBe(game2.id);
    });
  });

  describe('getGame', () => {
    it('debe obtener una partida existente', () => {
      const created = gameManager.createGame();
      const retrieved = gameManager.getGame(created.id);
      
      expect(retrieved).toEqual(created);
    });

    it('debe retornar undefined para partida inexistente', () => {
      const game = gameManager.getGame('non-existent-id');
      
      expect(game).toBeUndefined();
    });
  });

  describe('makeMove', () => {
    it('debe realizar un movimiento válido', () => {
      const game = gameManager.createGame();
      const updated = gameManager.makeMove(game.id, 'e2e4');
      
      expect(updated.moves).toContain('e4');
      expect(updated.fen).not.toBe(game.fen);
    });

    it('debe rechazar movimiento inválido', () => {
      const game = gameManager.createGame();
      
      expect(() => {
        gameManager.makeMove(game.id, 'e2e5'); // Movimiento ilegal
      }).toThrow('Movimiento inválido');
    });

    it('debe detectar jaque mate', () => {
      // Implementar posición de mate conocida
      // ... test de mate
    });

    it('debe detectar empate', () => {
      // Implementar posición de empate
      // ... test de empate
    });
  });

  describe('deleteGame', () => {
    it('debe eliminar una partida existente', () => {
      const game = gameManager.createGame();
      const deleted = gameManager.deleteGame(game.id);
      
      expect(deleted).toBe(true);
      expect(gameManager.getGame(game.id)).toBeUndefined();
    });
  });

  describe('getActiveGames', () => {
    it('debe retornar solo partidas activas', () => {
      gameManager.createGame();
      const game2 = gameManager.createGame();
      
      // Finalizar game2
      // makeMove hasta mate
      
      const active = gameManager.getActiveGames();
      expect(active.length).toBe(1);
    });
  });
});

// Total esperado: 50+ tests
```

### 2. chessEngineClient.test.ts (Prioridad Alta)

```typescript
// backend/src/__tests__/services/chessEngineClient.test.ts

import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { chessEngineClient } from '../../services/chessEngineClient';

// Mock axios
vi.mock('axios');

describe('ChessEngineClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getBotMove', () => {
    it('debe obtener movimiento válido del motor Python', async () => {
      // Mock respuesta exitosa
      (axios.post as any).mockResolvedValue({
        data: {
          move: 'e7e5',
          evaluation: 0.15
        }
      });

      const result = await chessEngineClient.getBotMove('rnbqkbnr/...');
      
      expect(result.move).toBe('e7e5');
      expect(result.evaluation).toBe(0.15);
    });

    it('debe reintentar en caso de timeout', async () => {
      // Mock timeout en primeros 2 intentos, éxito en el 3ro
      (axios.post as any)
        .mockRejectedValueOnce({ code: 'ETIMEDOUT' })
        .mockRejectedValueOnce({ code: 'ETIMEDOUT' })
        .mockResolvedValueOnce({ data: { move: 'e7e5', evaluation: 0.1 } });

      const result = await chessEngineClient.getBotMove('rnbqkbnr/...');
      
      expect(axios.post).toHaveBeenCalledTimes(3);
      expect(result.move).toBe('e7e5');
    });

    it('debe lanzar error si Python no está disponible', async () => {
      (axios.post as any).mockRejectedValue({ code: 'ECONNREFUSED' });

      await expect(
        chessEngineClient.getBotMove('rnbqkbnr/...')
      ).rejects.toThrow('Chess engine not running');
    });

    it('debe manejar error 500 del motor Python', async () => {
      (axios.post as any).mockRejectedValue({
        response: { status: 500, data: 'Internal error' }
      });

      await expect(
        chessEngineClient.getBotMove('invalid-fen')
      ).rejects.toThrow();
    });
  });

  describe('isAvailable', () => {
    it('debe retornar true si Python está disponible', async () => {
      (axios.get as any).mockResolvedValue({ status: 200 });
      
      const available = await chessEngineClient.isAvailable();
      
      expect(available).toBe(true);
    });

    it('debe retornar false si Python no responde', async () => {
      (axios.get as any).mockRejectedValue({ code: 'ECONNREFUSED' });
      
      const available = await chessEngineClient.isAvailable();
      
      expect(available).toBe(false);
    });
  });
});

// Total esperado: 30+ tests
```

### 3. gameController.test.ts (Prioridad Alta)

```typescript
// backend/src/__tests__/controllers/gameController.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import gameRoutes from '../../routes/gameRoutes';
import { gameManager } from '../../services/gameManager';
import { chessEngineClient } from '../../services/chessEngineClient';

// Mock de servicios
vi.mock('../../services/gameManager');
vi.mock('../../services/chessEngineClient');

const app = express();
app.use(express.json());
app.use('/api/game', gameRoutes);

describe('Game Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/game/start', () => {
    it('debe crear nueva partida', async () => {
      const mockGame = {
        id: 'test-uuid',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        status: 'active',
        moves: []
      };

      (gameManager.createGame as any).mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/start')
        .expect(201);

      expect(response.body.gameId).toBe('test-uuid');
      expect(response.body.fen).toBeDefined();
      expect(response.body.status).toBe('active');
    });

    it('debe validar playerColor si se proporciona', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({ playerColor: 'invalid' })
        .expect(400);

      expect(response.body.error).toBe('Validation Error');
    });
  });

  describe('POST /api/game/:id/move', () => {
    it('debe realizar movimiento válido', async () => {
      const mockGame = {
        id: 'test-uuid',
        fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
        status: 'active',
        moves: ['e4']
      };

      (gameManager.getGame as any).mockReturnValue(mockGame);
      (gameManager.makeMove as any).mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/test-uuid/move')
        .send({ move: 'e2e4' })
        .expect(200);

      expect(response.body.lastMove).toBe('e4');
    });

    it('debe retornar 404 si partida no existe', async () => {
      (gameManager.getGame as any).mockReturnValue(undefined);

      await request(app)
        .post('/api/game/non-existent/move')
        .send({ move: 'e2e4' })
        .expect(404);
    });

    it('debe retornar 400 para movimiento inválido', async () => {
      (gameManager.getGame as any).mockReturnValue({ id: '1', status: 'active' });
      (gameManager.makeMove as any).mockImplementation(() => {
        throw new Error('Movimiento inválido: e2e5');
      });

      await request(app)
        .post('/api/game/1/move')
        .send({ move: 'e2e5' })
        .expect(400);
    });
  });

  describe('GET /api/game/:id', () => {
    it('debe obtener estado de partida', async () => {
      const mockGame = {
        id: 'test-uuid',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        status: 'active',
        moves: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (gameManager.getGame as any).mockReturnValue(mockGame);

      const response = await request(app)
        .get('/api/game/test-uuid')
        .expect(200);

      expect(response.body.gameId).toBe('test-uuid');
      expect(response.body.status).toBe('active');
    });

    it('debe retornar 404 si partida no existe', async () => {
      (gameManager.getGame as any).mockReturnValue(undefined);

      await request(app)
        .get('/api/game/non-existent')
        .expect(404);
    });
  });

  describe('POST /api/game/:id/bot-move', () => {
    it('debe obtener movimiento del bot y actualizarlo', async () => {
      const mockGame = {
        id: 'test-uuid',
        fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
        status: 'active',
        moves: ['e4']
      };

      (gameManager.getGame as any).mockReturnValue(mockGame);
      (chessEngineClient.getBotMove as any).mockResolvedValue({
        move: 'e7e5',
        evaluation: 0.15
      });
      (gameManager.makeMove as any).mockReturnValue({
        ...mockGame,
        moves: ['e4', 'e5']
      });

      const response = await request(app)
        .post('/api/game/test-uuid/bot-move')
        .expect(200);

      expect(response.body.move).toBe('e7e5');
      expect(response.body.evaluation).toBe(0.15);
    });

    it('debe retornar 503 si Python no está disponible', async () => {
      (gameManager.getGame as any).mockReturnValue({ status: 'active', fen: '...' });
      (chessEngineClient.getBotMove as any).mockRejectedValue(
        new Error('Chess engine not running on http://localhost:5000')
      );

      await request(app)
        .post('/api/game/1/bot-move')
        .expect(503);
    });
  });
});

// Total esperado: 40+ tests
```

---

## 🔧 CONFIGURACIÓN package.json

Actualizar scripts en `backend/package.json`:

```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "test:unit": "jest --testPathPattern=__tests__",
    "test:integration": "jest --testPathPattern=integration",
    "test:coverage": "jest --coverage --coverageDirectory=coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  }
}
```

---

## 🎯 CASOS DE PRUEBA MÍNIMOS

### GameManager (50 tests)
- [x] Crear partida
- [x] Obtener partida
- [x] Hacer movimiento válido
- [x] Rechazar movimiento inválido
- [x] Detectar jaque mate
- [x] Detectar empate (ahogado)
- [x] Detectar empate (material insuficiente)
- [x] Eliminar partida
- [x] Obtener partidas activas
- [x] Limpiar todas las partidas
- [ ] Validar si movimiento es legal
- [ ] Múltiples partidas simultáneas
- [ ] Partida después de 50 movimientos
- [ ] Casos edge (posiciones especiales)

### ChessEngineClient (30 tests)
- [x] Obtener movimiento del bot
- [x] Reintentos en timeout
- [x] Error si Python no disponible
- [x] Error 500 de Python
- [x] Verificar disponibilidad
- [ ] Timeout configurable
- [ ] Manejo de FEN inválido
- [ ] Respuesta con evaluación correcta
- [ ] Backoff exponencial en reintentos

### GameController (40 tests)
- [x] POST /start - crear partida
- [x] POST /start - validar input
- [x] POST /:id/move - movimiento válido
- [x] POST /:id/move - movimiento inválido
- [x] POST /:id/move - partida no existe
- [x] GET /:id - obtener estado
- [x] GET /:id - partida no existe
- [x] POST /:id/bot-move - obtener movimiento bot
- [x] POST /:id/bot-move - Python offline
- [ ] POST /:id/bot-move - partida terminada
- [ ] Validación de UUID
- [ ] Manejo de errores 500
- [ ] CORS headers correctos

---

## 🧪 COMANDOS PARA EJECUTAR

```bash
cd /root/chess-app/backend

# Ejecutar todos los tests
npm test

# Tests con coverage
npm run test:coverage

# Tests en modo watch
npm run test:watch

# Ver reporte de coverage
# El reporte estará en: backend/coverage/lcov-report/index.html
```

---

## 📊 CRITERIOS DE ACEPTACIÓN

- [ ] Mínimo 120 tests implementados
- [ ] Coverage > 80% en services y controllers
- [ ] Todos los tests pasan ✅
- [ ] Sin warnings de linter
- [ ] Documentado en `backend/README.md`
- [ ] Commit con mensaje: `test(backend): implementar suite completa de tests unitarios e integración`

---

## 🔄 GIT WORKFLOW

```bash
# Crear rama
git checkout develop
git checkout -b feature/backend-tests

# Durante desarrollo
git add .
git commit -m "test(services): agregar tests de gameManager"
git push origin feature/backend-tests

git add .
git commit -m "test(services): agregar tests de chessEngineClient"
git push origin feature/backend-tests

git add .
git commit -m "test(controllers): agregar tests de gameController"
git push origin feature/backend-tests

# Cuando termine
# PR: feature/backend-tests → develop
# Título: "test: implementar suite completa de tests del backend"
```

---

## 🔍 VERIFICACIÓN POST-TESTS

### 1. Tests Pasan:
```bash
npm test
# Debe mostrar: Tests: XX passed, XX total
# Coverage: >80%
```

### 2. Backend Funciona:
```bash
# Terminal 1: Python
cd chess-engine
source venv/bin/activate
python app.py

# Terminal 2: Backend
cd backend
npm run dev

# Terminal 3: Probar
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/game/start
```

### 3. Integración OK:
```bash
# Crear partida
GAME_ID=$(curl -s -X POST http://localhost:3000/api/game/start | jq -r '.gameId')

# Hacer movimiento
curl -X POST http://localhost:3000/api/game/$GAME_ID/move \
  -H "Content-Type: application/json" \
  -d '{"move":"e2e4"}'

# Pedir movimiento del bot
curl -X POST http://localhost:3000/api/game/$GAME_ID/bot-move

# Debe retornar movimiento válido del bot
```

---

## 📚 REFERENCIAS

- `backend/README.md` - Arquitectura del backend
- `backend/API.md` - Endpoints a testear
- `chess-engine/tests/` - Ejemplos de buenos tests
- `docs/ARCHITECTURE.md` - Flujo de datos

---

## ⏱️ TIMELINE ESTIMADO

- **Setup:** 30 min
- **Tests gameManager:** 1.5h
- **Tests chessEngineClient:** 1h
- **Tests gameController:** 1.5h
- **Tests integración:** 1h
- **Debugging y fixes:** 30 min

**Total:** 6 horas

---

## 🎯 ESTE ES EL TRABAJO MÁS CRÍTICO

**Sin estos tests:**
- ❌ No sabemos si el backend funciona
- ❌ No podemos confiar en la integración
- ❌ El frontend se construiría sobre base inestable
- ❌ No detectaremos bugs hasta producción

**Con estos tests:**
- ✅ Backend validado y confiable
- ✅ Integración Python-Backend probada
- ✅ Base sólida para el frontend
- ✅ Detección temprana de bugs

---

**HAZLO PRIMERO. El frontend puede esperar. Los tests NO.**

