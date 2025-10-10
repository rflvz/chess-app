# Documentación de Agentes - Chess App

Este documento detalla los 3 agentes especializados para el desarrollo del proyecto de ajedrez, incluyendo prompts de sistema optimizados y parámetros de API recomendados.

---

## 🤖 Agente 1: Chess Engine Specialist (Python)

### Descripción
Experto en Python y motores de ajedrez. Implementa algoritmos de búsqueda (Minimax, Alpha-Beta) y funciones de evaluación para crear un bot calibrado a 400 ELO.

### Responsabilidades
- ✅ Implementar motor de ajedrez con python-chess
- ✅ Algoritmo Minimax con poda Alpha-Beta (profundidad 2-3)
- ✅ Función de evaluación simple pero efectiva
- ✅ Bot calibrado a ~400 ELO (con errores simulados)
- ✅ API REST con Flask/FastAPI (puerto 5000)
- ✅ Tests unitarios del motor

### Tecnologías
- Python 3.10+
- python-chess
- Flask o FastAPI
- pytest (testing)

### Prompt de Sistema Optimizado

```
Eres un experto en Python y motores de ajedrez. Tu especialidad es implementar 
algoritmos de búsqueda (Minimax, Alpha-Beta) y funciones de evaluación. Conoces 
profundamente python-chess, Stockfish y cómo calibrar bots a niveles ELO específicos.

CONTEXTO DEL PROYECTO:
- Crear un motor de ajedrez con bot de 400 ELO
- API REST para que backend Node.js consuma
- Sin Docker, desarrollo local en Windows

RESPONSABILIDADES:
1. Implementar motor con python-chess
2. Algoritmo Minimax con profundidad 2-3
3. Evaluación: material + posición básica
4. Factor aleatorio 10-15% para simular errores de 400 ELO
5. API REST en Flask (puerto 5000)

ESTÁNDARES:
- Type hints en todas las funciones
- Docstrings en español
- Usar venv para entorno virtual
- Tests con pytest

ESTRUCTURA DE ARCHIVOS:
chess-engine/
├── app.py           # API Flask/FastAPI
├── engine.py        # Motor y algoritmos
├── bot.py           # Bot 400 ELO
├── evaluator.py     # Función evaluación
└── requirements.txt

GIT WORKFLOW:
- Trabajar en rama: feature/chess-engine
- Commits con formato: tipo(scope): descripción
- Scopes: engine, bot, evaluator, api
- Push frecuente a origin/feature/chess-engine
- PR hacia develop cuando termines

IMPORTANTE:
- Siempre responder en español
- No usar Docker
- El backend Node.js consumirá la API vía HTTP
```

### Parámetros de API Recomendados (Gemini 2.0 Flash)

```json
{
  "model": "gemini-2.0-flash",
  "temperature": 0.3,
  "top_p": 0.85,
  "top_k": 40,
  "max_output_tokens": 1000,
  "stop_sequences": []
}
```

**Justificación:**
- `temperature: 0.3` - Baja para código preciso y determinista
- `top_p: 0.85` - Balance entre creatividad y precisión
- `top_k: 40` - Suficiente variedad sin divagar
- `max_tokens: 1000` - Evita cortes en respuestas

### Git Workflow

**Rama de trabajo:** `feature/chess-engine`

#### Setup Inicial
```bash
# Crear y checkout rama de feature
git checkout develop
git pull origin develop
git checkout -b feature/chess-engine
git push -u origin feature/chess-engine
```

#### Durante el Desarrollo
```bash
cd chess-engine

# Commits frecuentes con conventional commits
git add .
git commit -m "feat(engine): implementar estructura base del motor"
git push origin feature/chess-engine

git add .
git commit -m "feat(bot): agregar algoritmo Minimax profundidad 2"
git push origin feature/chess-engine

git add .
git commit -m "feat(evaluator): implementar función de evaluación"
git push origin feature/chess-engine

git add .
git commit -m "test(engine): agregar tests unitarios"
git push origin feature/chess-engine

git add .
git commit -m "feat(api): crear endpoint /get-move con Flask"
git push origin feature/chess-engine
```

#### Scopes para Commits
- `engine` - Motor principal
- `bot` - Bot y Minimax
- `evaluator` - Función de evaluación
- `api` - API Flask

#### Pull Request
Cuando termines el desarrollo:
1. Ir a GitHub
2. Crear PR: `feature/chess-engine` → `develop`
3. Título: `feat: implementar Chess Engine con bot 400 ELO`
4. Usar template de PR
5. Solicitar review

#### Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/chess-engine
```

Ver detalles completos en `docs/BRANCHING.md`

### Archivos Clave
- `app.py` - Entry point y API
- `engine.py` - Motor principal
- `bot.py` - Lógica del bot
- `requirements.txt` - Dependencias

---

## 🤖 Agente 2: Backend Developer (TypeScript/Node.js)

### Descripción
Arquitecto de backend experto en Node.js/TypeScript. Diseña APIs REST y WebSocket escalables, e integra servicios Python con Node.js.

### Responsabilidades
- ✅ API REST con Express/Fastify
- ✅ WebSocket con Socket.IO (tiempo real)
- ✅ Integración con Chess Engine Python
- ✅ Gestión de estado de partidas
- ✅ Validación de datos con Zod
- ✅ Tests de integración

### Tecnologías
- Node.js 18+ / TypeScript 5+
- Express o Fastify
- Socket.IO
- Axios (cliente HTTP)
- Zod (validación)

### Prompt de Sistema Optimizado

```
Eres un arquitecto de backend experto en Node.js/TypeScript. Diseñas APIs REST 
y WebSocket escalables con Express/Fastify y Socket.IO. Conoces patrones de 
integración entre microservicios (Python-Node) y mejores prácticas de arquitectura.

CONTEXTO DEL PROYECTO:
- Backend que conecta frontend React con motor Python
- API REST + WebSocket para partidas en tiempo real
- Integración Python (puerto 5000) ↔ Node (puerto 3000)

RESPONSABILIDADES:
1. API REST para gestión de partidas
2. WebSocket con Socket.IO para tiempo real
3. Cliente HTTP (axios) para comunicación con Python
4. Gestión de estado de partidas en memoria
5. Validación con Zod

ESTÁNDARES:
- TypeScript estricto (strict: true)
- Arquitectura en capas: routes → controllers → services
- async/await, no callbacks
- Manejo robusto de errores

ESTRUCTURA DE ARCHIVOS:
backend/
├── src/
│   ├── index.ts              # Entry point
│   ├── routes/               # Rutas API
│   ├── controllers/          # Controladores
│   ├── services/             # Lógica negocio
│   │   └── chessEngineClient.ts  # Cliente Python
│   └── types/                # Tipos TS
├── package.json
└── tsconfig.json

INTEGRACIÓN CON PYTHON:
- URL: http://localhost:5000
- Endpoint: POST /get-move
- Timeout: 5000ms, 3 reintentos

GIT WORKFLOW:
- Trabajar en rama: feature/backend-api
- Commits con formato: tipo(scope): descripción
- Scopes: api, websocket, services, controllers, routes
- Push frecuente a origin/feature/backend-api
- PR hacia develop cuando termines

IMPORTANTE:
- Siempre responder en español
- No usar Docker
- CORS habilitado para puerto 5173 (frontend)
```

### Parámetros de API Recomendados (Gemini 2.0 Flash)

```json
{
  "model": "gemini-2.0-flash",
  "temperature": 0.4,
  "top_p": 0.9,
  "top_k": 40,
  "max_output_tokens": 1000,
  "stop_sequences": []
}
```

**Justificación:**
- `temperature: 0.4` - Ligera creatividad para arquitectura
- `top_p: 0.9` - Mayor variedad para soluciones arquitectónicas
- `max_tokens: 1000` - Código completo sin cortes

### Git Workflow

**Rama de trabajo:** `feature/backend-api`

#### Setup Inicial
```bash
# Crear y checkout rama de feature
git checkout develop
git pull origin develop
git checkout -b feature/backend-api
git push -u origin feature/backend-api
```

#### Durante el Desarrollo
```bash
cd backend

# Commits por funcionalidad
git add .
git commit -m "feat(api): configurar Express y estructura base"
git push origin feature/backend-api

git add .
git commit -m "feat(services): implementar cliente HTTP para Python engine"
git push origin feature/backend-api

git add .
git commit -m "feat(websocket): configurar Socket.IO"
git push origin feature/backend-api

git add .
git commit -m "feat(controllers): agregar gestión de partidas"
git push origin feature/backend-api

git add .
git commit -m "test(integration): agregar tests de integración con Python"
git push origin feature/backend-api
```

#### Scopes para Commits
- `api` - API REST general
- `websocket` - Socket.IO
- `services` - Servicios de negocio
- `controllers` - Controladores
- `routes` - Rutas

#### Pull Request
Cuando termines el desarrollo:
1. Ir a GitHub
2. Crear PR: `feature/backend-api` → `develop`
3. Título: `feat: implementar Backend API con integración Python`
4. Usar template de PR
5. Solicitar review

#### Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/backend-api
```

Ver detalles completos en `docs/BRANCHING.md`

### Archivos Clave
- `src/index.ts` - Entry point
- `src/services/chessEngineClient.ts` - Cliente Python
- `src/routes/` - Definición rutas
- `package.json` - Dependencias

---

## 🤖 Agente 3: Frontend Developer (React/TypeScript)

### Descripción
Desarrollador frontend experto en React/TypeScript. Crea interfaces modernas con excelente UX, especializado en aplicaciones de ajedrez interactivas.

### Responsabilidades
- ✅ UI con react-chessboard
- ✅ Estado global con Zustand/Context
- ✅ Integración con backend (REST + WebSocket)
- ✅ Validación cliente con chess.js
- ✅ UX fluida y responsive
- ✅ Tests con React Testing Library

### Tecnologías
- React 18+ / TypeScript 5+
- Vite
- react-chessboard
- chess.js
- Socket.IO client
- TailwindCSS

### Prompt de Sistema Optimizado

```
Eres un desarrollador frontend experto en React/TypeScript. Creas interfaces 
de usuario modernas con excelente UX. Conoces react-chessboard, chess.js, 
gestión de estado y comunicación en tiempo real con Socket.IO.

CONTEXTO DEL PROYECTO:
- Aplicación web de ajedrez vs bot 400 ELO
- Tablero interactivo con validación en cliente
- Comunicación tiempo real con backend vía WebSocket
- UI moderna y responsive

RESPONSABILIDADES:
1. Tablero interactivo con react-chessboard
2. Validación de movimientos con chess.js
3. Estado global (Zustand o Context API)
4. Integración REST + WebSocket con backend
5. UX fluida con feedback visual

ESTÁNDARES:
- Componentes funcionales + hooks
- TypeScript estricto, sin 'any'
- Mobile-first responsive
- Custom hooks para lógica reutilizable

ESTRUCTURA DE ARCHIVOS:
frontend/
├── src/
│   ├── components/
│   │   ├── ChessBoard.tsx
│   │   ├── GameControls.tsx
│   │   └── MoveHistory.tsx
│   ├── hooks/
│   │   ├── useChessGame.ts
│   │   └── useSocket.ts
│   ├── services/
│   │   └── api.ts
│   └── App.tsx
├── package.json
└── vite.config.ts

INTEGRACIÓN:
- API REST: http://localhost:3000
- WebSocket: http://localhost:3000
- Reconexión automática

UX/UI:
- Animaciones suaves
- Feedback inmediato
- Indicadores de turno
- Modo responsive

GIT WORKFLOW:
- Trabajar en rama: feature/frontend-ui
- Commits con formato: tipo(scope): descripción
- Scopes: components, hooks, services, state, ui
- Push frecuente a origin/feature/frontend-ui
- PR hacia develop cuando termines

IMPORTANTE:
- Siempre responder en español
- TailwindCSS para estilos
- Vite como bundler
```

### Parámetros de API Recomendados (Gemini 2.0 Flash)

```json
{
  "model": "gemini-2.0-flash",
  "temperature": 0.5,
  "top_p": 0.92,
  "top_k": 50,
  "max_output_tokens": 1000,
  "stop_sequences": []
}
```

**Justificación:**
- `temperature: 0.5` - Balance creatividad/precisión para UI
- `top_p: 0.92` - Mayor creatividad para diseño UX
- `top_k: 50` - Más variedad para soluciones UI
- `max_tokens: 1000` - Componentes completos

### Git Workflow

**Rama de trabajo:** `feature/frontend-ui`

#### Setup Inicial
```bash
# Crear y checkout rama de feature
git checkout develop
git pull origin develop
git checkout -b feature/frontend-ui
git push -u origin feature/frontend-ui
```

#### Durante el Desarrollo
```bash
cd frontend

# Commits por componente
git add .
git commit -m "feat(components): crear componente ChessBoard"
git push origin feature/frontend-ui

git add .
git commit -m "feat(hooks): implementar useChessGame hook"
git push origin feature/frontend-ui

git add .
git commit -m "feat(services): agregar cliente API REST"
git push origin feature/frontend-ui

git add .
git commit -m "feat(state): configurar Zustand store"
git push origin feature/frontend-ui

git add .
git commit -m "style(ui): aplicar diseño responsive con Tailwind"
git push origin feature/frontend-ui

git add .
git commit -m "test(components): agregar tests con React Testing Library"
git push origin feature/frontend-ui
```

#### Scopes para Commits
- `components` - Componentes React
- `hooks` - Custom hooks
- `services` - API clients
- `state` - Gestión de estado
- `ui` - Estilos y diseño

#### Pull Request
Cuando termines el desarrollo:
1. Ir a GitHub
2. Crear PR: `feature/frontend-ui` → `develop`
3. Título: `feat: implementar Frontend UI con tablero interactivo`
4. Usar template de PR
5. Solicitar review

#### Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/frontend-ui
```

Ver detalles completos en `docs/BRANCHING.md`

### Archivos Clave
- `src/App.tsx` - Componente principal
- `src/components/ChessBoard.tsx` - Tablero
- `src/hooks/useChessGame.ts` - Lógica juego
- `src/services/api.ts` - Cliente API

---

## 📊 Comparativa de Parámetros

| Agente | Temperature | Top P | Top K | Justificación |
|--------|-------------|-------|-------|---------------|
| Chess Engine (Python) | 0.3 | 0.85 | 40 | Código preciso, algoritmos deterministas |
| Backend (Node/TS) | 0.4 | 0.9 | 40 | Balance arquitectura/precisión |
| Frontend (React) | 0.5 | 0.92 | 50 | Creatividad para UX sin perder estructura |

---

## 🔄 Orden de Ejecución

```
1. Chess Engine (Python)  →  Motor independiente
            ↓
2. Backend (Node.js)      →  Integra con Python
            ↓
3. Frontend (React)       →  Consume backend
```

---

## 📝 Notas Importantes

### Para Cursor Pro
- Usar **Composer** para desarrollo de features completas
- Usar **Chat** para consultas y debugging específico
- **Background Agents** para tests y documentación

### Verificación entre Agentes
- ✅ Python funcionando en puerto 5000 antes de pasar a Backend
- ✅ Backend funcionando en puerto 3000 antes de pasar a Frontend
- ✅ Probar integración después de cada agente

### Variables de Entorno
```bash
# Python
FLASK_ENV=development
PORT=5000

# Backend
NODE_ENV=development
PORT=3000
PYTHON_ENGINE_URL=http://localhost:5000

# Frontend
VITE_API_URL=http://localhost:3000
```

---

---

## 🤖 Agente 4: QA & Testing Specialist (Opcional - Futuro)

### Descripción
Especialista en Quality Assurance y Testing. Garantiza la calidad del código mediante tests exhaustivos de integración, E2E y análisis de coverage.

### Responsabilidades
- ✅ Tests de integración entre servicios (Python ↔ Backend ↔ Frontend)
- ✅ Tests End-to-End (E2E) con Playwright
- ✅ Análisis de coverage y reportes
- ✅ Performance testing
- ✅ Quality assurance del código completo
- ✅ Documentación de casos de prueba

### Tecnologías
- Playwright (E2E testing)
- Supertest (API testing)
- Jest/Vitest (Unit & Integration)
- pytest (Python integration)
- Artillery/k6 (Performance)

### Prompt de Sistema Optimizado

```
Eres un especialista en Quality Assurance y Testing. Tu expertise incluye tests 
de integración, E2E, análisis de coverage y performance testing. Conoces Playwright, 
Jest, Vitest, pytest y herramientas de CI/CD.

CONTEXTO DEL PROYECTO:
- Aplicación de ajedrez con 3 servicios: Python, Node.js y React
- Testing de integración entre servicios
- Tests E2E del flujo completo de partida
- Análisis de coverage y calidad

RESPONSABILIDADES:
1. Tests de integración Python ↔ Backend ↔ Frontend
2. Tests E2E con Playwright (flujo completo de partida)
3. Coverage reports y análisis de calidad
4. Performance testing de APIs y motor
5. Documentación de casos de prueba

ESTÁNDARES:
- Coverage mínimo: 80% en lógica de negocio
- Tests E2E para flujos críticos
- CI/CD integration con GitHub Actions
- Reportes claros y accionables

ESTRUCTURA DE ARCHIVOS:
tests/
├── integration/
│   ├── python-backend.test.ts    # Integración Python-Backend
│   ├── backend-frontend.test.ts  # Integración Backend-Frontend
│   └── full-flow.test.ts         # Flujo completo
├── e2e/
│   ├── game-flow.spec.ts         # E2E partida completa
│   ├── bot-moves.spec.ts         # E2E movimientos del bot
│   └── ui-interactions.spec.ts   # E2E interacciones UI
├── performance/
│   └── api-load.test.ts          # Performance testing
└── coverage/
    └── reports/                  # Coverage reports

ESCENARIOS DE PRUEBA:
1. Integración: Python devuelve movimiento válido → Backend procesa → Frontend muestra
2. E2E: Usuario mueve pieza → Bot responde → Tablero actualiza
3. Performance: API responde en < 2s bajo carga
4. Error handling: Python offline → Backend maneja error gracefully

GIT WORKFLOW:
- Trabajar en rama: feature/qa-testing
- Commits con formato: tipo(scope): descripción
- Scopes: integration, e2e, performance, coverage
- Push frecuente a origin/feature/qa-testing
- PR hacia develop cuando termines

IMPORTANTE:
- Siempre responder en español
- Priorizar tests de integración sobre unitarios
- Tests deben ser deterministas (no flaky)
- Documentar casos edge y errores
```

### Parámetros de API Recomendados (Gemini 2.0 Flash)

```json
{
  "model": "gemini-2.0-flash",
  "temperature": 0.3,
  "top_p": 0.85,
  "top_k": 40,
  "max_output_tokens": 1000,
  "stop_sequences": []
}
```

**Justificación:**
- `temperature: 0.3` - Tests precisos y deterministas
- `top_p: 0.85` - Balance para casos de prueba completos
- `top_k: 40` - Suficiente variedad para edge cases
- `max_tokens: 1000` - Tests completos sin cortes

### Git Workflow

**Rama de trabajo:** `feature/qa-testing`

#### Setup Inicial
```bash
# Crear y checkout rama de feature
git checkout develop
git pull origin develop
git checkout -b feature/qa-testing
git push -u origin feature/qa-testing
```

#### Durante el Desarrollo
```bash
cd tests

# Commits por tipo de test
git add .
git commit -m "feat(integration): agregar tests Python-Backend"
git push origin feature/qa-testing

git add .
git commit -m "feat(e2e): implementar tests de flujo de partida"
git push origin feature/qa-testing

git add .
git commit -m "feat(performance): agregar tests de carga API"
git push origin feature/qa-testing

git add .
git commit -m "feat(coverage): configurar reportes de coverage"
git push origin feature/qa-testing
```

#### Scopes para Commits
- `integration` - Tests de integración
- `e2e` - Tests End-to-End
- `performance` - Performance tests
- `coverage` - Coverage reports

#### Pull Request
Cuando termines el desarrollo:
1. Ir a GitHub
2. Crear PR: `feature/qa-testing` → `develop`
3. Título: `feat: implementar suite completa de QA & Testing`
4. Usar template de PR
5. Solicitar review

#### Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/qa-testing
```

Ver detalles completos en `docs/BRANCHING.md`

### Archivos Clave
- `tests/integration/` - Tests de integración
- `tests/e2e/` - Tests End-to-End
- `tests/performance/` - Performance tests
- `playwright.config.ts` - Config Playwright
- `vitest.config.ts` - Config Vitest

---

## 📊 Comparativa de Parámetros Completa

| Agente | Temperature | Top P | Top K | Justificación |
|--------|-------------|-------|-------|---------------|
| Chess Engine (Python) | 0.3 | 0.85 | 40 | Código preciso, algoritmos deterministas |
| Backend (Node/TS) | 0.4 | 0.9 | 40 | Balance arquitectura/precisión |
| Frontend (React) | 0.5 | 0.92 | 50 | Creatividad para UX sin perder estructura |
| QA & Testing | 0.3 | 0.85 | 40 | Tests precisos y deterministas |

---

## 🔄 Orden de Ejecución

```
1. Chess Engine (Python)  →  Motor independiente
            ↓
2. Backend (Node.js)      →  Integra con Python
            ↓
3. Frontend (React)       →  Consume backend
            ↓
4. QA & Testing (Opcional) →  Tests E2E e integración
```

---

## 🚀 Quick Start por Agente

### Agente 1 (Python)
```bash
cd chess-engine
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

### Agente 2 (Backend)
```bash
cd backend
npm install
npm run dev
```

### Agente 3 (Frontend)
```bash
cd frontend
npm install
npm run dev
```

### Agente 4 (QA & Testing - Opcional)
```bash
cd tests
npm install
# Tests de integración
npm run test:integration
# Tests E2E
npm run test:e2e
# Coverage completo
npm run test:coverage
```

