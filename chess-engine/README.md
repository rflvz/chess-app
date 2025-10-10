# Chess Engine - Motor de Ajedrez 400 ELO

Motor de ajedrez en Python con bot calibrado a ~400 ELO, implementado con algoritmo Minimax y poda Alpha-Beta.

## 🚀 Instalación

### 1. Crear entorno virtual

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Configurar variables de entorno

Copiar `env.example` a `.env`:

```powershell
copy env.example .env
```

## 🎮 Uso

### Iniciar el servidor

```bash
python app.py
```

El servidor estará disponible en `http://localhost:5000`

### Endpoints disponibles

#### 1. Health Check
```http
GET /health
```

Respuesta:
```json
{
  "status": "ok",
  "service": "Chess Engine",
  "version": "1.0.0",
  "bot_info": {
    "depth": 2,
    "error_rate": 0.15,
    "suboptimal_move_chance": 0.20,
    "estimated_elo": 450
  }
}
```

#### 2. Obtener Movimiento del Bot
```http
POST /get-move
Content-Type: application/json

{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
}
```

Respuesta:
```json
{
  "move": "e2e4",
  "evaluation": 0.15
}
```

#### 3. Ajustar Dificultad
```http
POST /set-difficulty
Content-Type: application/json

{
  "elo": 400
}
```

Respuesta:
```json
{
  "message": "Dificultad ajustada a ~400 ELO",
  "bot_info": { ... }
}
```

#### 4. Analizar Posición
```http
POST /analyze
Content-Type: application/json

{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
}
```

Respuesta:
```json
{
  "evaluation": 0.0,
  "material_balance": 0.0,
  "is_checkmate": false,
  "is_stalemate": false,
  "is_game_over": false,
  "turn": "white"
}
```

## 🧪 Tests

### Ejecutar todos los tests

```bash
pytest
```

### Ejecutar tests con cobertura

```bash
pytest --cov=. --cov-report=html
```

### Ejecutar tests específicos

```bash
pytest tests/test_evaluator.py -v
pytest tests/test_engine.py -v
pytest tests/test_bot.py -v
```

## 📊 Arquitectura

### Módulos principales

```
chess-engine/
├── evaluator.py    # Función de evaluación (material + posición)
├── engine.py       # Minimax con Alpha-Beta pruning
├── bot.py          # Bot 400 ELO con errores simulados
├── app.py          # API REST con Flask
└── tests/          # Tests unitarios
```

### Algoritmo Minimax

- **Profundidad**: 2-3 niveles (configurable)
- **Poda Alpha-Beta**: Optimiza la búsqueda
- **Evaluación**: Material + tabla de posición de peones

### Calibración 400 ELO

El bot simula un jugador principiante mediante:

1. **Profundidad limitada**: Solo mira 2-3 movimientos adelante
2. **Factor de error**: Añade ruido aleatorio ±15% a la evaluación
3. **Movimientos subóptimos**: 20% de probabilidad de elegir segundo/tercer mejor movimiento

### Configuración por nivel

| ELO | Profundidad | Error Rate | Movimientos Subóptimos |
|-----|-------------|------------|------------------------|
| 200 | 1 | 25% | 40% |
| 400 | 2 | 15% | 20% |
| 600 | 2-3 | 10% | 15% |
| 800 | 3 | 5% | 10% |

## 🔧 Desarrollo

### Estructura del código

**evaluator.py** - Evaluación simple para 400 ELO:
- Material: Valores estándar de piezas
- Posición: Solo tabla de peones (incentiva avance central)
- NO incluye: movilidad, king safety, estructura avanzada

**engine.py** - Motor Minimax:
- Búsqueda recursiva con poda Alpha-Beta
- Estadísticas de nodos buscados
- Profundidad configurable

**bot.py** - Bot con errores simulados:
- Envuelve el motor base
- Añade factor aleatorio a evaluación
- Ocasionalmente elige movimientos subóptimos

**app.py** - API REST:
- Flask con CORS habilitado
- Manejo robusto de errores
- Endpoints para juego y análisis

### Agregar nuevas funcionalidades

Para añadir una función de evaluación más avanzada:

1. Modificar `evaluator.py`
2. Añadir tests en `tests/test_evaluator.py`
3. Ajustar calibración en `bot.py` si es necesario

Para soportar más niveles ELO:

1. Modificar `bot.set_difficulty()` en `bot.py`
2. Añadir tests correspondientes

## 📝 Notas Técnicas

### Notación FEN

El motor utiliza notación FEN (Forsyth-Edwards Notation) para representar posiciones:

```
rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
```

- Posición de las piezas
- Turno (w/b)
- Derechos de enroque (KQkq)
- Casilla en passant
- Contador de medio movimientos
- Número de movimiento

### Notación UCI

Los movimientos se devuelven en formato UCI (Universal Chess Interface):

- Movimiento normal: `e2e4`
- Enroque corto: `e1g1`
- Promoción: `e7e8q`
- En passant: `e5d6`

## 🐛 Troubleshooting

### Puerto 5000 ya en uso

```powershell
# Windows
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

### Módulos no encontrados

Asegurarse de que el venv esté activado:

```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Tests fallan

Verificar que pytest esté instalado:

```bash
pip install pytest pytest-cov
pytest -v
```

## 📈 Performance

### Métricas típicas

- **Tiempo de respuesta**: < 2 segundos (profundidad 2-3)
- **Nodos buscados**: ~100-1000 (varía según posición)
- **Memoria**: < 50 MB

### Optimizaciones aplicadas

- ✅ Poda Alpha-Beta (reduce ~50% de nodos)
- ✅ Profundidad limitada
- ✅ Evaluación simple y rápida

### Posibles mejoras futuras

- Transposition table (memoización de posiciones)
- Move ordering (evaluar mejores movimientos primero)
- Quiescence search (evitar horizon effect)
- Opening book (biblioteca de aperturas)

## 🤝 Integración

Este motor está diseñado para ser consumido por el backend Node.js:

```javascript
// Ejemplo de uso desde Node.js
const response = await axios.post('http://localhost:5000/get-move', {
  fen: currentPosition
});

const { move, evaluation } = response.data;
```

## 📄 Licencia

MIT

