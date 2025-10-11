# ♟️ Chess App - Ajedrez vs Bot 400 ELO

**🔗 Repositorio:** https://github.com/rflvz/chess-app

Aplicación de ajedrez con arquitectura híbrida Python + TypeScript. Juega contra un bot calibrado a ~400 ELO con interfaz web moderna.

## 🏗️ Arquitectura

```
Frontend (React/TS)  ←→  Backend (Node.js/TS)  ←→  Chess Engine (Python)
    Puerto 5173             Puerto 3000              Puerto 5000
```

### Stack Tecnológico

- **Chess Engine**: Python 3.10+ con `python-chess` y Flask
- **Backend**: Node.js 18+ con TypeScript, Express y Socket.IO
- **Frontend**: React 18 con TypeScript, Vite y TailwindCSS

## 🌳 Estrategia de Branching

Este proyecto usa **Git Flow simplificado** para organizar el desarrollo. Ver detalles completos en **[docs/BRANCHING.md](docs/BRANCHING.md)**.

### Ramas Principales
- **`main`** - Código en producción
- **`develop`** - Rama de integración

### Ramas por Agente
- **`feature/chess-engine`** - Agente 1 (Python)
- **`feature/backend-api`** - Agente 2 (Node.js/TS)
- **`feature/frontend-ui`** - Agente 3 (React/TS)

### Convenciones de Commits
Seguimos [Conventional Commits](https://www.conventionalcommits.org/):
```
tipo(scope): descripción

Tipos: feat, fix, docs, refactor, test, style, chore
Scopes: engine, bot, api, websocket, components, hooks, etc.
```

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor lee:
- **[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)** - Guía completa de contribución
- **[docs/BRANCHING.md](docs/BRANCHING.md)** - Estrategia de Git y workflow
- **[docs/AGENTS.md](docs/AGENTS.md)** - Configuración de agentes especializados

### Quick Start para Contribuidores
1. Fork el repositorio
2. Crea tu rama: `git checkout -b feature/nombre-feature`
3. Commit tus cambios: `git commit -m 'feat(scope): descripción'`
4. Push a tu fork: `git push origin feature/nombre-feature`
5. Abre un Pull Request hacia `develop`

## 📋 Prerequisitos

- **Python** 3.10 o superior
- **Node.js** 18 o superior
- **npm** o **yarn**
- **Git**

## 🚀 Inicio Rápido (Recomendado)

### Opción 1: Script Automático (Más Fácil) ⭐

```bash
# Clonar el repositorio
git clone https://github.com/rflvz/chess-app.git
cd chess-app

# Iniciar todos los servicios con UN solo comando
./start-server.sh

# Presiona Ctrl+C para detener todo
# O usa: ./stop-server.sh
```

El script automáticamente:
- ✅ Verifica dependencias
- ✅ Limpia puertos en uso
- ✅ Inicia Chess Engine, Backend y Frontend
- ✅ Espera a que cada servicio esté listo
- ✅ Muestra logs en tiempo real
- ✅ Abre el navegador automáticamente

Ver documentación completa en **[SCRIPTS_README.md](SCRIPTS_README.md)**

---

### Opción 2: Instalación Manual

## 🚀 Instalación Manual

### 1. Clonar el repositorio

```bash
git clone https://github.com/rflvz/chess-app.git
cd chess-app
```

### 2. Instalar dependencias root (opcional para scripts)

```bash
npm install
```

### 3. Setup Chess Engine (Python)

```powershell
cd chess-engine
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

### 4. Setup Backend (Node.js)

```bash
cd backend
npm install
cd ..
```

### 5. Setup Frontend (React)

```bash
cd frontend
npm install
cd ..
```

## 🎮 Uso

### Opción 1: Script Automatizado (Recomendado)

**PowerShell:**
```powershell
.\scripts\start-dev.ps1
```

Esto abrirá 3 ventanas de terminal con cada servicio.

### Opción 2: Con Concurrently (Requiere npm install en root)

```bash
npm run dev
```

### Opción 3: Manual en 3 Terminales

**Terminal 1 - Chess Engine:**
```powershell
cd chess-engine
.\venv\Scripts\Activate.ps1
python app.py
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### Acceder a la aplicación

Abre tu navegador en: **http://localhost:5173**

## 📚 Documentación

- **[AGENTS.md](docs/AGENTS.md)** - Configuración de agentes Cursor con prompts optimizados
- **[WORKFLOW.md](docs/WORKFLOW.md)** - Flujo de trabajo de desarrollo entre agentes
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Arquitectura técnica completa del sistema

## 🗂️ Estructura del Proyecto

```
chess-app/
├── chess-engine/          # Motor de ajedrez Python ✅ COMPLETADO
│   ├── venv/              # Entorno virtual Python
│   ├── app.py             # API Flask ✅
│   ├── engine.py          # Algoritmo Minimax ✅
│   ├── bot.py             # Bot 400 ELO ✅
│   ├── evaluator.py       # Función de evaluación ✅
│   ├── tests/             # 60+ tests unitarios ✅
│   ├── example_usage.py   # Ejemplo standalone ✅
│   ├── README.md          # Documentación completa ✅
│   └── requirements.txt   # Dependencias Python ✅
│
├── backend/               # Backend Node.js/TypeScript
│   ├── src/
│   │   ├── routes/        # Rutas API
│   │   ├── controllers/   # Controladores
│   │   ├── services/      # Lógica de negocio
│   │   └── types/         # Tipos TypeScript
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/              # Frontend React/TypeScript
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API clients
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                  # Documentación
│   ├── AGENTS.md          # Configuración de agentes
│   ├── WORKFLOW.md        # Flujo de trabajo
│   └── ARCHITECTURE.md    # Arquitectura técnica
│
├── scripts/               # Scripts de desarrollo
│   └── start-dev.ps1      # Script PowerShell de inicio
│
├── .cursorrules           # Reglas Cursor globales
├── package.json           # Scripts root
└── README.md
```

## 🎯 Características del Bot

El bot está calibrado para jugar a nivel de ~400 ELO:

- **Algoritmo**: Minimax con poda Alpha-Beta
- **Profundidad**: 2-3 niveles de búsqueda
- **Evaluación**: Material + posición básica
- **Errores simulados**: Factor aleatorio del 10-15%
- **Tiempo de respuesta**: < 2 segundos

### Niveles de Habilidad

| ELO | Profundidad | Características |
|-----|-------------|-----------------|
| 400 | 2-3 | Errores frecuentes, no prevé tácticas complejas |

## 🧪 Testing

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm test
```

### Python
```bash
cd chess-engine
.\venv\Scripts\Activate.ps1
pytest
```

### Todos los tests
```bash
npm run test:all
```

## 🔧 Configuración

### Variables de Entorno

Crea archivos `.env` en cada servicio:

**chess-engine/.env**
```env
FLASK_ENV=development
PORT=5000
```

**backend/.env**
```env
NODE_ENV=development
PORT=3000
PYTHON_ENGINE_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:5173
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Puerto ya en uso
```powershell
# Ver qué proceso usa el puerto 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess

# Detener el proceso
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

### Python venv no activa
```powershell
# Activar manualmente
cd chess-engine
.\venv\Scripts\Activate.ps1
```

### Backend no conecta con Python
1. Verificar que Python esté corriendo en puerto 5000
2. Revisar CORS en Flask
3. Verificar URL en backend: `http://localhost:5000`

### Frontend no conecta con Backend
1. Verificar que Backend esté corriendo en puerto 3000
2. Revisar CORS en Express
3. Verificar variable de entorno `VITE_API_URL`

## 📊 API Endpoints

### Chess Engine (Python)
```
POST /get-move
Body: { "fen": "posición FEN" }
Response: { "move": "e2e4", "evaluation": 0.2 }
```

### Backend (Node.js)
```
POST   /api/game/start          - Iniciar nueva partida
POST   /api/game/:id/move       - Realizar movimiento
GET    /api/game/:id            - Obtener estado de partida
POST   /api/game/:id/bot-move   - Solicitar movimiento del bot
```

### WebSocket Events
```
Client → Server:
  - game:join     { gameId }
  - game:move     { gameId, move }

Server → Client:
  - game:updated  { gameId, fen, lastMove }
  - game:bot-move { gameId, move, fen }
  - game:error    { message }
```

## 🤝 Desarrollo con Agentes

Este proyecto está optimizado para desarrollo con **Cursor Pro** y agentes especializados:

### Agentes Recomendados

1. **Chess Engine Specialist** (Python) - Desarrolla el motor
2. **Backend Developer** (TypeScript) - Desarrolla la API
3. **Frontend Developer** (React) - Desarrolla la UI
4. **QA & Testing Specialist** - Tests E2E, integración y performance

Ver [docs/AGENTS.md](docs/AGENTS.md) para prompts optimizados y configuración.

### Workflow

1. Desarrollar Chess Engine (independiente)
2. Desarrollar Backend (integra con Python)
3. Desarrollar Frontend (integra con Backend)
4. Testing completo (E2E + Integración)

Ver [docs/WORKFLOW.md](docs/WORKFLOW.md) para flujo detallado.

## 📈 Roadmap

- [x] Motor de ajedrez con bot 400 ELO ✅
- [x] API REST Python ✅
- [x] Algoritmo Minimax con Alpha-Beta ✅
- [x] Tests unitarios del motor ✅
- [x] Backend Node.js con WebSocket ✅
- [x] Tests de integración y E2E ✅
- [ ] Frontend React con tablero interactivo
- [ ] Múltiples niveles de dificultad (200-1200 ELO) ⚠️ *Parcial: 200-800 ELO implementado*
- [ ] Sistema de usuarios y autenticación
- [ ] Guardar y cargar partidas
- [ ] Análisis de partidas
- [ ] Opening book
- [ ] Modo multijugador

## 📄 Licencia

MIT

## 👥 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 🙏 Agradecimientos

- [python-chess](https://python-chess.readthedocs.io/) - Biblioteca de ajedrez para Python
- [react-chessboard](https://github.com/Clariity/react-chessboard) - Componente de tablero para React
- [chess.js](https://github.com/jhlywa/chess.js) - Lógica de ajedrez en JavaScript

---

**Desarrollado con ♟️ y ☕**

