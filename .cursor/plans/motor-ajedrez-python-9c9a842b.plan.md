<!-- 9c9a842b-990c-423c-806f-7a9cb695c416 e226febb-6b72-46c2-8f7f-4cfa7da0edbb -->
# Plan: Implementación Motor de Ajedrez Python (400 ELO)

## Contexto

Implementar el motor de ajedrez con bot calibrado a ~400 ELO, usando python-chess para la lógica del tablero, algoritmo Minimax con poda Alpha-Beta (profundidad 2-3), y API REST con Flask en puerto 5000.

## Archivos a Crear

### 1. `chess-engine/evaluator.py`

Función de evaluación básica para 400 ELO:

- **Material**: Valores de piezas (peón=1, caballo=3, alfil=3, torre=5, dama=9)
- **Posición**: Tabla simple para peones (incentiva avance central)
- **Condiciones especiales**: Detectar jaque mate, tablas, material insuficiente
- Type hints completos y docstrings en español

### 2. `chess-engine/engine.py`

Motor principal con algoritmo Minimax:

- **Minimax con Alpha-Beta**: Profundidad configurable (default 2-3)
- **Poda Alpha-Beta**: Para optimizar búsqueda
- **Método `get_best_move(fen)`**: Retorna mejor movimiento y evaluación
- Uso de `python-chess.Board` para validación y generación de movimientos
- Type hints y documentación clara

### 3. `chess-engine/bot.py`

Bot calibrado a 400 ELO:

- **Factor aleatorio**: 10-15% de "error" en la evaluación para simular nivel principiante
- **Profundidad limitada**: 2-3 niveles de búsqueda máxima
- **Movimientos subóptimos**: Ocasionalmente elegir segundo o tercer mejor movimiento
- Configuración flexible del nivel de error

### 4. `chess-engine/app.py`

API REST con Flask:

- **Endpoint**: `POST /get-move` (recibe FEN, retorna movimiento)
- **CORS**: Habilitado para puerto 3000 (backend)
- **Manejo de errores**: Validación de FEN, timeouts, excepciones
- **Puerto**: 5000
- Variables de entorno con python-dotenv

### 5. `chess-engine/.env`

Configuración del servicio:

```env
FLASK_ENV=development
FLASK_DEBUG=True
PORT=5000
```

### 6. `chess-engine/tests/test_evaluator.py`

Tests unitarios para evaluación:

- Evaluar posición inicial (debe ser ~0)
- Detectar jaque mate correctamente
- Validar valores de material

### 7. `chess-engine/tests/test_engine.py`

Tests para motor:

- Verificar que encuentra mate en 1
- Validar que Alpha-Beta funciona
- Comprobar profundidad configurable

### 8. `chess-engine/tests/test_bot.py`

Tests para bot:

- Verificar que añade factor aleatorio
- Comprobar que retorna movimientos válidos
- Validar nivel de error configurado

## Detalles Técnicos Clave

### Evaluación (400 ELO)

- Solo material + tabla básica de peones
- NO implementar: movilidad, estructura de peones avanzada, king safety
- Mantener simple para simular jugador principiante

### Minimax

```python
def minimax(board, depth, alpha, beta, maximizing):
    if depth == 0 or board.is_game_over():
        return evaluate_position(board)
    # ... implementación recursiva
```

### API Contract

```json
Request: POST /get-move
{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
}

Response:
{
  "move": "e2e4",
  "evaluation": 0.15
}
```

## Estándares

- ✅ Type hints en todas las funciones
- ✅ Docstrings en español
- ✅ Código limpio y documentado
- ✅ Tests con pytest (>80% cobertura)
- ✅ Sin usar Docker

### To-dos

- [ ] Crear evaluator.py con función de evaluación de posiciones (material + tabla de peones)
- [ ] Implementar engine.py con algoritmo Minimax y poda Alpha-Beta
- [ ] Crear bot.py con lógica de 400 ELO (factor aleatorio 10-15%)
- [ ] Implementar app.py con API REST Flask y endpoint /get-move
- [ ] Crear archivo .env con configuración de Flask
- [ ] Crear tests unitarios para evaluator, engine y bot