# Workflow de Desarrollo - Chess App

Este documento describe el flujo de trabajo completo entre agentes, dependencias, checklist de verificación y mejores prácticas.

---

## 🎯 Orden de Ejecución de Agentes

### Secuencia Obligatoria

```
┌─────────────────────────────────────────────────┐
│  AGENTE 1: Chess Engine (Python)                │
│  • Motor de ajedrez independiente               │
│  • Sin dependencias externas                    │
│  • Base para los demás servicios                │
└─────────────────────┬───────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│  AGENTE 2: Backend (Node.js/TypeScript)         │
│  • Depende de Agente 1                          │
│  • Consume API Python (puerto 5000)             │
│  • Expone API para frontend                     │
└─────────────────────┬───────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│  AGENTE 3: Frontend (React/TypeScript)          │
│  • Depende de Agente 2                          │
│  • Consume API backend (puerto 3000)            │
│  • Interfaz de usuario final                    │
└─────────────────────────────────────────────────┘
```

---

## 📋 Flujo de Trabajo Detallado

### 🔵 FASE 1: Chess Engine (Python)

#### Tiempo Estimado: 2-3 horas

#### Checklist Pre-inicio
- [x] Python 3.10+ instalado ✅ 2025-10-10
- [x] Carpeta `chess-engine/` creada ✅ 2025-10-10
- [x] `.cursorrules` de chess-engine revisado ✅ 2025-10-10

#### Tareas del Agente 1
1. **Setup Inicial (15 min)**
   - [x] Crear `venv` virtual environment ✅ 2025-10-10
   - [x] Crear `requirements.txt` con dependencias: ✅ 2025-10-10
     ```txt
     python-chess==1.999
     flask==3.0.0
     flask-cors==4.0.0
     ```
   - [x] Instalar dependencias ✅ 2025-10-10

2. **Implementar Motor (1 hora)**
   - [x] `engine.py` - Clase ChessEngine ✅ 2025-10-10
   - [x] Validación de movimientos con python-chess ✅ 2025-10-10
   - [x] Generación de movimientos legales ✅ 2025-10-10

3. **Implementar Bot 400 ELO (45 min)**
   - [ ] `bot.py` - Algoritmo Minimax
   - [ ] Profundidad: 2-3 niveles
   - [ ] `evaluator.py` - Función de evaluación:
     - Material: P=1, N=3, B=3, R=5, Q=9
     - Tablas de posición básicas
     - Factor aleatorio 10-15%

4. **API REST (30 min)**
   - [ ] `app.py` - Flask application
   - [ ] Endpoint `POST /get-move`
   - [ ] CORS habilitado
   - [ ] Manejo de errores

5. **Testing (30 min)**
   - [ ] Tests de movimientos válidos
   - [ ] Tests de evaluación
   - [ ] Tests de API

#### Verificación Post-Agente 1
```bash
# Iniciar servidor
cd chess-engine
.\venv\Scripts\Activate.ps1
python app.py

# Debe mostrar:
# * Running on http://127.0.0.1:5000

# Test con curl (PowerShell)
$body = @{
    fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:5000/get-move -Method Post -Body $body -ContentType "application/json"

# Debe retornar:
# { "move": "e2e4", "evaluation": 0.2 }
```

#### ✅ Criterios de Aceptación Agente 1
- [ ] API corre en puerto 5000
- [ ] Endpoint `/get-move` responde correctamente
- [ ] Bot hace movimientos válidos
- [ ] Movimientos parecen de nivel 400 ELO (con errores ocasionales)

---

### 🟢 FASE 2: Backend (Node.js/TypeScript)

#### Tiempo Estimado: 2-3 horas

#### Checklist Pre-inicio
- [ ] ✅ Agente 1 completado y verificado
- [ ] Python API corriendo en puerto 5000
- [ ] Node.js 18+ instalado
- [ ] Carpeta `backend/` creada

#### Tareas del Agente 2
1. **Setup Inicial (20 min)**
   - [ ] `npm init -y`
   - [ ] Instalar dependencias:
     ```bash
     npm install express socket.io axios zod cors
     npm install -D typescript @types/node @types/express @types/cors ts-node-dev
     ```
   - [ ] Configurar `tsconfig.json`
   - [ ] Configurar scripts en `package.json`

2. **Estructura de Proyecto (15 min)**
   - [ ] Crear carpetas: `src/routes`, `src/controllers`, `src/services`, `src/types`
   - [ ] `src/index.ts` - Entry point

3. **Cliente Chess Engine (30 min)**
   - [ ] `src/services/chessEngineClient.ts`
   - [ ] Función `getBotMove(fen: string)`
   - [ ] Axios configurado con timeout 5000ms
   - [ ] Retry policy (3 intentos)
   - [ ] Manejo de errores

4. **API REST (45 min)**
   - [ ] `src/routes/gameRoutes.ts`
   - [ ] `POST /api/game/start` - Iniciar partida
   - [ ] `POST /api/game/:id/move` - Hacer movimiento
   - [ ] `GET /api/game/:id` - Estado de partida
   - [ ] `POST /api/game/:id/bot-move` - Pedir movimiento bot

5. **WebSocket (45 min)**
   - [ ] Configurar Socket.IO
   - [ ] Events: `game:join`, `game:move`, `game:updated`
   - [ ] Broadcast de movimientos
   - [ ] Manejo de reconexión

6. **Gestión de Estado (30 min)**
   - [ ] `src/services/gameManager.ts`
   - [ ] Map de partidas en memoria
   - [ ] CRUD de partidas

7. **Testing (30 min)**
   - [ ] Tests de integración con Python
   - [ ] Mocks para tests unitarios

#### Verificación Post-Agente 2
```bash
# Terminal 1: Python debe estar corriendo
cd chess-engine
.\venv\Scripts\Activate.ps1
python app.py

# Terminal 2: Backend
cd backend
npm run dev

# Debe mostrar:
# Server running on port 3000

# Test integración
curl -X POST http://localhost:3000/api/game/start

# Debe retornar:
# {
#   "gameId": "uuid-here",
#   "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
#   "status": "active"
# }
```

#### ✅ Criterios de Aceptación Agente 2
- [ ] Backend corre en puerto 3000
- [ ] Integración con Python funciona
- [ ] Endpoints REST responden correctamente
- [ ] WebSocket conecta y emite eventos
- [ ] CORS configurado para puerto 5173

---

### 🔴 FASE 3: Frontend (React/TypeScript)

#### Tiempo Estimado: 2-3 horas

#### Checklist Pre-inicio
- [ ] ✅ Agente 1 y 2 completados
- [ ] Backend corriendo en puerto 3000
- [ ] Python corriendo en puerto 5000
- [ ] Carpeta `frontend/` creada

#### Tareas del Agente 3
1. **Setup Inicial (20 min)**
   - [ ] `npm create vite@latest . -- --template react-ts`
   - [ ] Instalar dependencias:
     ```bash
     npm install react-chessboard chess.js socket.io-client zustand axios
     npm install -D tailwindcss postcss autoprefixer
     npx tailwindcss init -p
     ```

2. **Configuración (15 min)**
   - [ ] Configurar TailwindCSS
   - [ ] `vite.config.ts` con proxy si necesario
   - [ ] Variables de entorno

3. **Servicios (30 min)**
   - [ ] `src/services/api.ts` - Cliente REST
   - [ ] Funciones: `startGame()`, `makeMove()`, `getBotMove()`

4. **Hooks Personalizados (45 min)**
   - [ ] `src/hooks/useSocket.ts` - WebSocket connection
   - [ ] `src/hooks/useChessGame.ts` - Lógica del juego
   - [ ] Estado global con Zustand

5. **Componentes UI (1 hora)**
   - [ ] `src/components/ChessBoard.tsx` - Tablero principal
   - [ ] `src/components/GameControls.tsx` - Botones
   - [ ] `src/components/MoveHistory.tsx` - Historial
   - [ ] `src/components/GameStatus.tsx` - Estado

6. **Integración (30 min)**
   - [ ] `src/App.tsx` - Integrar componentes
   - [ ] Flujo completo: inicio → movimiento → bot → actualización

7. **Estilos y UX (30 min)**
   - [ ] Diseño responsive
   - [ ] Animaciones de movimientos
   - [ ] Estados de loading
   - [ ] Feedback visual

#### Verificación Post-Agente 3
```bash
# Terminal 1: Python
cd chess-engine && .\venv\Scripts\Activate.ps1 && python app.py

# Terminal 2: Backend
cd backend && npm run dev

# Terminal 3: Frontend
cd frontend && npm run dev

# Debe mostrar:
# Local: http://localhost:5173

# Abrir navegador en http://localhost:5173
# Verificar:
# - Tablero se renderiza
# - Click en pieza muestra movimientos
# - Movimiento actualiza tablero
# - Bot responde automáticamente
```

#### ✅ Criterios de Aceptación Agente 3
- [ ] UI se renderiza correctamente
- [ ] Tablero es interactivo
- [ ] Movimientos se validan
- [ ] Bot responde a movimientos
- [ ] WebSocket actualiza en tiempo real
- [ ] Responsive en mobile

---

## 🔄 Workflow Alternativo: Desarrollo Paralelo (Avanzado)

### Prerequisito: Definir Contrato de API

Antes de iniciar desarrollo paralelo, crear especificación OpenAPI:

```yaml
# docs/api-contract.yaml
openapi: 3.0.0
info:
  title: Chess App API
  version: 1.0.0

paths:
  /get-move:
    post:
      summary: Obtener movimiento del bot
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                fen:
                  type: string
      responses:
        '200':
          description: Movimiento calculado
          content:
            application/json:
              schema:
                type: object
                properties:
                  move:
                    type: string
                  evaluation:
                    type: number
```

### Entonces Agente 1 y 2 trabajan en paralelo:
- Agente 2 usa **mocks** hasta que Agente 1 termine
- Comunicación vía contrato, no implementación

---

## ⚠️ Manejo de Problemas Comunes

### Problema: Python API no responde
**Síntomas:** Backend arroja timeout errors  
**Solución:**
1. Verificar que Python esté corriendo: `http://localhost:5000`
2. Revisar logs de Python por errores
3. Aumentar timeout en backend a 10000ms temporalmente

### Problema: WebSocket no conecta
**Síntomas:** Frontend no recibe actualizaciones  
**Solución:**
1. Verificar CORS en backend
2. Revisar URL WebSocket en frontend
3. Verificar logs de conexión en DevTools

### Problema: Movimientos ilegales
**Síntomas:** Bot hace movimientos inválidos  
**Solución:**
1. Verificar validación en Python con python-chess
2. Revisar FEN string se pasa correctamente
3. Debug función de generación de movimientos

---

## 🧪 Testing Strategy

### Tests por Agente

**Agente 1 (Python):**
```bash
cd chess-engine
pytest tests/
```

**Agente 2 (Backend):**
```bash
cd backend
npm test
```

**Agente 3 (Frontend):**
```bash
cd frontend
npm test
```

### Tests de Integración E2E
Después de completar los 3 agentes:
1. Iniciar todos los servicios
2. Jugar partida completa
3. Verificar flujo: Humano → Backend → Python → Bot → Backend → Frontend

---

## 📊 Timeline Estimado

| Fase | Agente | Tiempo | Acumulado |
|------|--------|--------|-----------|
| 1 | Chess Engine | 2-3h | 2-3h |
| 2 | Backend | 2-3h | 4-6h |
| 3 | Frontend | 2-3h | 6-9h |
| Testing | E2E | 1h | 7-10h |

**Total: 1-2 días de desarrollo**

---

## 🚀 Comandos Rápidos

### Desarrollo completo en 3 terminales:

**Terminal 1 (Python):**
```powershell
cd chess-engine
.\venv\Scripts\Activate.ps1
python app.py
```

**Terminal 2 (Backend):**
```powershell
cd backend
npm run dev
```

**Terminal 3 (Frontend):**
```powershell
cd frontend
npm run dev
```

### O con concurrently (después de setup):
```bash
npm run dev  # Inicia todo desde root
```

---

## 📝 Checklist Final

### Pre-Deploy
- [ ] Todos los tests pasan
- [ ] No hay console.errors en frontend
- [ ] Python maneja errores gracefully
- [ ] Backend tiene rate limiting
- [ ] Variables de entorno documentadas

### Documentación
- [ ] README actualizado
- [ ] API documentada
- [ ] Comentarios en código complejo
- [ ] .env.example creado

### Performance
- [ ] Bot responde en < 2 segundos
- [ ] Frontend renderiza en < 100ms
- [ ] No memory leaks en partidas largas

---

## 🎯 Próximos Pasos Después del MVP

1. **Mejoras del Bot:**
   - Niveles de dificultad (200, 400, 800, 1200 ELO)
   - Opening book
   - Endgame tablebases

2. **Features Frontend:**
   - Análisis de partida
   - Deshacer movimiento
   - Guardar/cargar partidas

3. **Backend:**
   - Persistencia en BD
   - Sistema de usuarios
   - Matchmaking

4. **DevOps:**
   - CI/CD pipeline
   - Deploy en cloud
   - Monitoreo con Sentry

