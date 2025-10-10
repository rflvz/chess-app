# 🤖 Prompts para Continuar el Trabajo - Por Agente

**Ubicación del Proyecto:** `/root/chess-app/`

---

## 🐍 Agente 1: Chess Engine Specialist (Python)

### Estado: ✅ COMPLETADO

### Prompt para Continuar/Mejorar:

```
Soy el Agente 1 - Chess Engine Specialist. Mi trabajo está COMPLETADO pero necesito 
continuar mejorándolo o hacer ajustes.

UBICACIÓN: /root/chess-app/chess-engine/

ESTADO ACTUAL:
- ✅ Motor de ajedrez funcionando (engine.py, bot.py, evaluator.py)
- ✅ API Flask en puerto 5000 (app.py)
- ✅ Bot calibrado a 400 ELO con Minimax + Alpha-Beta
- ✅ 60+ tests unitarios con pytest
- ✅ Documentación completa

PARA REVISAR:
1. Lee: /root/chess-app/chess-engine/README.md
2. Lee: /root/chess-app/ESTADO_PROYECTO.md (estado general)
3. Lee: /root/chess-app/docs/AGENTS.md (líneas 1-159 - mi configuración)

TAREAS POSIBLES:
- Optimizar la función de evaluación
- Agregar niveles de dificultad adicionales (600, 800, 1000 ELO)
- Implementar opening book
- Mejorar el factor aleatorio para simular errores más realistas
- Agregar más tests de casos edge

VERIFICAR FUNCIONAMIENTO:
cd /root/chess-app/chess-engine
source venv/bin/activate  # o .\venv\Scripts\Activate.ps1 en Windows
python app.py
# Debe correr en http://localhost:5000

TESTS:
pytest tests/ -v

GIT WORKFLOW:
- Rama actual: master (o develop)
- Crear rama: git checkout -b feature/chess-engine-improvements
- Commits: feat(engine): descripción
- Push: git push origin feature/chess-engine-improvements
- PR hacia: develop

DOCUMENTACIÓN:
- chess-engine/IMPLEMENTATION.md - Detalles técnicos
- backend/API.md - Cómo el backend consume mi API
```

---

## 🟢 Agente 2: Backend Developer (Node.js/TypeScript)

### Estado: ✅ COMPLETADO

### Prompt para Continuar/Mejorar:

```
Soy el Agente 2 - Backend Developer. Mi trabajo está COMPLETADO pero necesito 
continuar mejorándolo o hacer ajustes.

UBICACIÓN: /root/chess-app/backend/

ESTADO ACTUAL:
- ✅ API REST con Express (puerto 3000)
- ✅ WebSocket con Socket.IO
- ✅ Cliente para Chess Engine Python
- ✅ Gestión de partidas en memoria
- ✅ Controllers, Routes, Services, Types completos
- ✅ Documentación exhaustiva (backend/API.md - 669 líneas)

PARA REVISAR:
1. Lee: /root/chess-app/backend/README.md
2. Lee: /root/chess-app/backend/API.md
3. Lee: /root/chess-app/ESTADO_PROYECTO.md
4. Lee: /root/chess-app/docs/AGENTS.md (líneas 160-323 - mi configuración)

TAREAS POSIBLES:
- Agregar persistencia con base de datos (PostgreSQL/MongoDB)
- Implementar rate limiting
- Agregar autenticación con JWT
- Implementar sistema de usuarios
- Mejorar manejo de errores
- Agregar logging con Winston/Pino
- Implementar caché con Redis
- Agregar más tests de integración

VERIFICAR FUNCIONAMIENTO:
cd /root/chess-app/backend
npm install  # si es primera vez
npm run dev
# Debe correr en http://localhost:3000

# Verificar que Python esté corriendo también:
curl http://localhost:5000/health

# Test endpoints:
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/game/start

GIT WORKFLOW:
- Rama actual: feature/backend-api (o crear nueva)
- Crear rama: git checkout -b feature/backend-improvements
- Commits: feat(services): descripción
- Scopes: api, websocket, services, controllers, routes
- Push: git push origin feature/backend-improvements

INTEGRACIÓN:
- Mi API está documentada en backend/API.md
- El Frontend consumirá mis endpoints REST y WebSocket
- Revisa docs/ARCHITECTURE.md para ver el flujo completo
```

---

## ⚛️ Agente 3: Frontend Developer (React/TypeScript)

### Estado: ⏳ PENDIENTE - ESTE ERES TÚ

### Prompt para EMPEZAR:

```
Soy el Agente 3 - Frontend Developer. Voy a implementar la interfaz de usuario 
con React/TypeScript.

UBICACIÓN: /root/chess-app/

PRIMERA ACCIÓN - LEER DOCUMENTACIÓN:
cd /root/chess-app
cat LEER_PRIMERO.md          # Orientación inmediata
cat ESTADO_PROYECTO.md       # Estado completo del proyecto
cat QUICK_START.md           # Guía práctica paso a paso

DOCUMENTACIÓN CLAVE PARA MÍ:
1. docs/AGENTS.md (líneas 324-503) - Mi configuración completa y prompt optimizado
2. backend/API.md - API REST + WebSocket que debo consumir
3. docs/ARCHITECTURE.md (líneas 461-520) - Arquitectura del frontend

ESTADO DE DEPENDENCIAS:
- Backend: ✅ COMPLETADO (puerto 3000)
- Python Engine: ✅ COMPLETADO (puerto 5000)
- Tests: ✅ COMPLETADOS
- Frontend: ⏳ ESTRUCTURA BÁSICA (sin implementar)

MI TRABAJO:
Implementar interfaz de usuario completa para jugar ajedrez vs bot 400 ELO

ESTRUCTURA A CREAR:
frontend/src/
├── components/
│   ├── ChessBoard.tsx        # Tablero interactivo con react-chessboard
│   ├── GameControls.tsx      # Botones (Nueva partida, Reset, Análisis)
│   ├── MoveHistory.tsx       # Lista de movimientos en notación
│   └── GameStatus.tsx        # Estado de la partida, turno, ganador
├── hooks/
│   ├── useChessGame.ts       # Lógica del juego con chess.js
│   └── useSocket.ts          # Conexión WebSocket con Socket.IO
├── services/
│   └── api.ts                # Cliente REST (axios)
├── store/
│   └── gameStore.ts          # Estado global con Zustand
├── App.tsx                   # Integración de componentes
├── main.tsx                  # Entry point
└── index.css                 # Estilos Tailwind

PASOS PARA EMPEZAR:

1. CREAR MI RAMA:
git checkout -b feature/frontend-ui
git push -u origin feature/frontend-ui

2. INSTALAR DEPENDENCIAS:
cd /root/chess-app/frontend
npm install
npm install react-chessboard chess.js socket.io-client zustand axios
npm install -D tailwindcss postcss autoprefixer @types/node
npx tailwindcss init -p

3. CONFIGURAR TAILWIND:
# Editar tailwind.config.js:
content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]

# Editar src/index.css:
@tailwind base;
@tailwind components;
@tailwind utilities;

4. CONFIGURAR VARIABLES DE ENTORNO:
# Crear frontend/.env:
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000

5. LEER API DEL BACKEND:
cat /root/chess-app/backend/API.md
# Prestar atención a:
# - Endpoints REST (líneas 96-263)
# - WebSocket Events (líneas 265-424)

6. IMPLEMENTAR EN ESTE ORDEN:
   a) services/api.ts - Cliente REST
   b) hooks/useSocket.ts - WebSocket
   c) store/gameStore.ts - Estado global
   d) hooks/useChessGame.ts - Lógica del juego
   e) components/ChessBoard.tsx - Tablero
   f) components/GameControls.tsx - Controles
   g) components/MoveHistory.tsx - Historial
   h) App.tsx - Integración

7. VERIFICAR FUNCIONAMIENTO:
# Terminal 1: Python Engine
cd /root/chess-app/chess-engine
source venv/bin/activate
python app.py

# Terminal 2: Backend
cd /root/chess-app/backend
npm run dev

# Terminal 3: Frontend (YO)
cd /root/chess-app/frontend
npm run dev
# Abrir: http://localhost:5173

GIT WORKFLOW:
- Rama: feature/frontend-ui
- Commits frecuentes: feat(components): crear ChessBoard
- Scopes: components, hooks, services, state, ui
- Push frecuente a origin/feature/frontend-ui
- Cuando termine: PR hacia develop

INTEGRACIÓN CON BACKEND:

// Ejemplo: services/api.ts
import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function startGame() {
  const response = await axios.post(\`\${API_URL}/api/game/start\`);
  return response.data;
}

// Ejemplo: hooks/useSocket.ts
import { io } from 'socket.io-client';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

const socket = io(WS_URL);
socket.emit('game:join', { gameId });
socket.on('game:updated', (data) => { /* ... */ });

FLUJO DE JUEGO:
1. Usuario inicia partida → POST /api/game/start
2. Usuario conecta WebSocket → socket.emit('game:join')
3. Usuario mueve pieza → socket.emit('game:move', { move })
4. Backend valida y procesa
5. Backend pide movimiento al bot (Python)
6. Backend envía → socket.on('game:bot-move')
7. Frontend actualiza tablero

UI/UX ESPERADA:
- Tablero de ajedrez responsivo (8x8)
- Piezas arrastrables (drag & drop)
- Highlight de movimientos legales
- Indicador de turno (Tú / Bot)
- Lista de movimientos en notación SAN
- Botones: Nueva Partida, Reiniciar
- Estados: jugando, mate, tablas
- Animaciones suaves de movimientos

PARÁMETROS IA (si uso Cursor Agent):
{
  "model": "gemini-2.0-flash",
  "temperature": 0.5,
  "top_p": 0.92,
  "top_k": 50,
  "max_output_tokens": 1000
}

CRITERIOS DE ACEPTACIÓN:
- [ ] Tablero renderiza correctamente
- [ ] Piezas son draggable
- [ ] Movimientos se validan
- [ ] Bot responde automáticamente
- [ ] WebSocket actualiza en tiempo real
- [ ] UI es responsive (desktop + mobile)
- [ ] Manejo de errores (backend offline, movimiento inválido)
- [ ] Loading states
- [ ] Tests básicos con Vitest

CUANDO TERMINE:
1. Asegurar que todos los tests pasen
2. Linter sin errores
3. Documentar en README del frontend
4. PR: feature/frontend-ui → develop
5. Título PR: "feat: implementar Frontend UI con tablero interactivo"
```

---

## 🧪 Agente 4: QA & Testing Specialist

### Estado: ✅ COMPLETADO (tests básicos) - Puede mejorar

### Prompt para Continuar/Mejorar:

```
Soy el Agente 4 - QA & Testing Specialist. Tengo tests básicos implementados 
pero necesito expandir la cobertura.

UBICACIÓN: /root/chess-app/tests/

ESTADO ACTUAL:
- ✅ Tests E2E con Playwright (tests/e2e/game-flow.spec.ts)
- ✅ Tests de integración Python-Backend (tests/integration/python-backend.test.ts)
- ✅ Configuración Playwright y Vitest
- ✅ Documentación (tests/README.md)

PARA REVISAR:
1. Lee: /root/chess-app/tests/README.md
2. Lee: /root/chess-app/ESTADO_PROYECTO.md
3. Lee: /root/chess-app/docs/AGENTS.md (líneas 559-722 - mi configuración)

TAREAS POSIBLES:
- Expandir tests E2E (más escenarios)
- Tests de integración Backend-Frontend
- Tests de performance (load testing con k6)
- Tests de regresión
- Visual regression testing
- Mejorar coverage (objetivo: 80%)
- Tests de accesibilidad
- Tests cross-browser

ESTRUCTURA COMPLETA A IMPLEMENTAR:
tests/
├── e2e/
│   ├── game-flow.spec.ts         # ✅ Existe
│   ├── bot-moves.spec.ts         # ⏳ Crear
│   ├── ui-interactions.spec.ts   # ⏳ Crear
│   └── error-handling.spec.ts    # ⏳ Crear
├── integration/
│   ├── python-backend.test.ts    # ✅ Existe
│   ├── backend-frontend.test.ts  # ⏳ Crear
│   └── full-flow.test.ts         # ⏳ Crear
├── performance/
│   └── api-load.test.ts          # ⏳ Crear (k6)
└── accessibility/
    └── a11y.spec.ts              # ⏳ Crear

PREREQUISITO PARA TESTS E2E:
Los 3 servicios deben estar corriendo:
1. Python Engine (puerto 5000)
2. Backend (puerto 3000)
3. Frontend (puerto 5173)

INSTALAR DEPENDENCIAS:
cd /root/chess-app/tests
npm install
npm install -D @playwright/test vitest @vitest/ui supertest k6

EJECUTAR TESTS:
# Tests de integración
npm run test:integration

# Tests E2E
npm run test:e2e

# Tests con UI
npm run test:e2e:ui

# Coverage
npm run test:coverage

# Generar reporte
npm run test:e2e -- --reporter=html

GIT WORKFLOW:
- Crear rama: git checkout -b feature/testing-improvements
- Commits: test(e2e): agregar tests de bot moves
- Push: git push origin feature/testing-improvements

ESCENARIOS IMPORTANTES A TESTEAR:
1. Flujo completo de partida (inicio → movimientos → fin)
2. Bot responde correctamente
3. Movimientos inválidos son rechazados
4. WebSocket reconecta automáticamente
5. Backend maneja errores cuando Python está offline
6. Frontend maneja errores de red
7. Múltiples partidas simultáneas
8. Partida terminada (mate, tablas)
9. Performance bajo carga (100 requests/seg)
10. UI responsive en diferentes resoluciones

EJEMPLO TEST E2E (Playwright):
import { test, expect } from '@playwright/test';

test('usuario puede jugar partida completa', async ({ page }) => {
  await page.goto('http://localhost:5173');
  
  // Iniciar partida
  await page.click('button:has-text("Nueva Partida")');
  
  // Esperar tablero
  await expect(page.locator('.chess-board')).toBeVisible();
  
  // Hacer movimiento (e2-e4)
  await page.dragAndDrop('.piece[data-square="e2"]', '.square[data-square="e4"]');
  
  // Esperar respuesta del bot
  await page.waitForSelector('.bot-moved', { timeout: 5000 });
  
  // Verificar que el bot movió
  const moveHistory = await page.locator('.move-history').textContent();
  expect(moveHistory).toContain('1. e4');
});

PARÁMETROS IA:
{
  "model": "gemini-2.0-flash",
  "temperature": 0.3,
  "top_p": 0.85,
  "top_k": 40,
  "max_output_tokens": 1000
}
```

---

## 📊 Orden de Ejecución Recomendado

```
Actual:
✅ Agente 1 (Chess Engine)    → COMPLETADO
✅ Agente 2 (Backend)          → COMPLETADO
⏳ Agente 3 (Frontend)         → SIGUIENTE (TÚ)
✅ Agente 4 (Testing - básico) → COMPLETADO

Después del Frontend:
→ Agente 4 (Testing completo)  → Expandir tests E2E con Frontend funcional
→ Agente 1 (Mejoras)           → Optimizaciones y features adicionales
→ Agente 2 (Mejoras)           → Persistencia, auth, etc.
```

---

## 🔗 Referencias Globales

**Archivos que TODOS los agentes deben leer:**

1. `/root/chess-app/LEER_PRIMERO.md` - Orientación inmediata
2. `/root/chess-app/ESTADO_PROYECTO.md` - Estado completo
3. `/root/chess-app/docs/AGENTS.md` - Configuración de los 4 agentes
4. `/root/chess-app/docs/ARCHITECTURE.md` - Arquitectura técnica
5. `/root/chess-app/docs/WORKFLOW.md` - Flujo de trabajo
6. `/root/chess-app/docs/BRANCHING.md` - Estrategia Git

**Verificar GitHub:**
- https://github.com/rflvz/chess-app

---

## 💡 Notas Importantes

### Para TODOS los agentes:

1. **Ubicación:** El proyecto está en `/root/chess-app/` (NO en /home/)

2. **Git Workflow:** Siempre trabajar en feature branches, nunca directamente en main/master

3. **Commits:** Usar Conventional Commits
   ```
   feat(scope): descripción
   fix(scope): descripción
   docs(scope): descripción
   test(scope): descripción
   refactor(scope): descripción
   ```

4. **Testing:** Siempre ejecutar tests antes de hacer PR

5. **Documentación:** Actualizar README correspondiente cuando agregues features

6. **Comunicación:** Siempre en español

7. **Pull Requests:** Hacia `develop`, no hacia `main`

8. **Servicios:** Verificar que los servicios dependientes estén corriendo

9. **Variables de Entorno:** Usar archivos .env (ver env.example)

10. **Código Limpio:** Sin console.logs, sin TODOs sin resolver

---

**Última actualización:** 2025-10-10  
**Estado del proyecto:** 75% completado (3/4 agentes listos)  
**Siguiente:** Agente 3 - Frontend React/TypeScript

