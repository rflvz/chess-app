# 🚀 Quick Start - Siguiente Agente (Frontend)

**Ubicación del Proyecto:** `/root/chess-app/`

---

## ⚡ Comandos Inmediatos

### 1. Ir al Proyecto y Ver Estado
```bash
cd /root/chess-app
git status
git log --oneline -5
```

### 2. Crear Rama para Frontend
```bash
git checkout develop
git checkout -b feature/frontend-ui
git push -u origin feature/frontend-ui
```

### 3. Instalar Dependencias Frontend
```bash
cd /root/chess-app/frontend
npm install
npm install react-chessboard chess.js socket.io-client zustand axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 4. Iniciar Servicios (3 Terminales)

**Terminal 1 - Python Engine:**
```bash
cd /root/chess-app/chess-engine
source venv/bin/activate  # En Linux
python app.py
# Debe correr en http://localhost:5000
```

**Terminal 2 - Backend:**
```bash
cd /root/chess-app/backend
npm run dev
# Debe correr en http://localhost:3000
```

**Terminal 3 - Frontend:**
```bash
cd /root/chess-app/frontend
npm run dev
# Debe correr en http://localhost:5173
```

---

## 📚 Documentación Clave

### Leer ANTES de empezar:
1. **Prompt del Agente:** `/root/chess-app/docs/AGENTS.md` (líneas 324-503)
2. **API Backend:** `/root/chess-app/backend/API.md`
3. **Arquitectura:** `/root/chess-app/docs/ARCHITECTURE.md` (líneas 461-520)

### Parámetros IA Recomendados (Gemini 2.0 Flash):
```json
{
  "model": "gemini-2.0-flash",
  "temperature": 0.5,
  "top_p": 0.92,
  "top_k": 50,
  "max_output_tokens": 1000
}
```

---

## 🎯 Estructura a Implementar

```
frontend/src/
├── components/
│   ├── ChessBoard.tsx        ← Tablero interactivo
│   ├── GameControls.tsx      ← Botones (Nueva partida, Reset)
│   └── MoveHistory.tsx       ← Lista de movimientos
│
├── hooks/
│   ├── useChessGame.ts       ← Lógica del juego
│   └── useSocket.ts          ← Conexión WebSocket
│
├── services/
│   └── api.ts                ← Cliente REST
│
├── App.tsx                   ← Integración completa
├── main.tsx                  ← Entry point
└── index.css                 ← Estilos Tailwind
```

---

## 🔌 Integración Backend

### API REST Endpoints:
```typescript
// Iniciar partida
POST http://localhost:3000/api/game/start
Response: { gameId, fen, status }

// Hacer movimiento
POST http://localhost:3000/api/game/:id/move
Body: { move: "e2e4" }

// Pedir movimiento del bot
POST http://localhost:3000/api/game/:id/bot-move
Response: { move, fen, evaluation }

// Estado de partida
GET http://localhost:3000/api/game/:id
```

### WebSocket Events:
```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

// Enviar
socket.emit('game:join', { gameId });
socket.emit('game:move', { gameId, move });

// Recibir
socket.on('game:updated', (data) => { /* ... */ });
socket.on('game:bot-move', (data) => { /* ... */ });
socket.on('game:error', (data) => { /* ... */ });
```

---

## 📝 Convenciones de Commits

```bash
# Formato
git commit -m "tipo(scope): descripción"

# Tipos
feat, fix, docs, style, refactor, test

# Scopes para Frontend
components    # Componentes React
hooks         # Custom hooks
services      # API clients
state         # Gestión de estado (Zustand)
ui            # Estilos y diseño

# Ejemplos
git commit -m "feat(components): crear componente ChessBoard"
git commit -m "feat(hooks): implementar useChessGame hook"
git commit -m "feat(services): agregar cliente API REST"
git commit -m "style(ui): aplicar diseño responsive"
```

---

## ✅ Checklist de Desarrollo

### Setup Inicial
- [ ] Crear rama `feature/frontend-ui`
- [ ] Instalar dependencias
- [ ] Configurar TailwindCSS
- [ ] Configurar variables de entorno

### Implementación
- [ ] Componente ChessBoard (react-chessboard)
- [ ] Hook useChessGame (lógica)
- [ ] Hook useSocket (WebSocket)
- [ ] Cliente API (services/api.ts)
- [ ] Estado global (Zustand)
- [ ] Componentes UI (Controls, History)
- [ ] App.tsx (integración)

### Testing
- [ ] Tablero se renderiza
- [ ] Movimientos válidos
- [ ] Bot responde
- [ ] WebSocket actualiza en tiempo real
- [ ] Responsive en mobile

### Finalización
- [ ] Todos los tests pasan
- [ ] Sin errores de linter
- [ ] README actualizado
- [ ] PR a develop

---

## 🐛 Troubleshooting Rápido

### Python no responde:
```bash
cd /root/chess-app/chess-engine
source venv/bin/activate
python app.py
```

### Backend no conecta:
```bash
cd /root/chess-app/backend
npm run dev
```

### CORS errors:
- Verificar backend permite `http://localhost:5173`
- Ver `/root/chess-app/backend/.env`

### WebSocket no conecta:
- Verificar URL: `http://localhost:3000` (no https)
- Ver DevTools → Network → WS

---

## 📦 Variables de Entorno

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

### Backend (.env) - Ya configurado
```bash
NODE_ENV=development
PORT=3000
PYTHON_ENGINE_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:5173
```

### Python (.env) - Ya configurado
```bash
FLASK_ENV=development
PORT=5000
```

---

## 🎨 Diseño UI Recomendado

### Layout:
```
┌─────────────────────────────────────┐
│           CHESS APP 400 ELO         │
├──────────────────┬──────────────────┤
│                  │                  │
│                  │  Game Controls   │
│   Chess Board    │  ┌────────────┐  │
│   (8x8)          │  │ New Game   │  │
│                  │  │ Reset      │  │
│                  │  └────────────┘  │
│                  │                  │
│                  │  Move History    │
│                  │  1. e4           │
│                  │  2. e5           │
│                  │  3. Nf3          │
└──────────────────┴──────────────────┘
```

### Colores Sugeridos (Tailwind):
- Primario: `blue-600`
- Secundario: `gray-700`
- Fondo: `gray-50`
- Tablero claro: `amber-100`
- Tablero oscuro: `amber-700`

---

## 🔗 Links Útiles

- **Proyecto GitHub:** https://github.com/rflvz/chess-app
- **react-chessboard Docs:** https://github.com/Clariity/react-chessboard
- **chess.js Docs:** https://github.com/jhlywa/chess.js
- **Socket.IO Client:** https://socket.io/docs/v4/client-api/
- **Zustand Docs:** https://docs.pmnd.rs/zustand

---

## ⏱️ Tiempo Estimado

- Setup: 30 min
- Componentes: 2h
- Integración: 1.5h
- Estilos: 1h
- Testing: 30 min

**Total: ~5-6 horas**

---

**¡Listo para empezar! 🚀**

