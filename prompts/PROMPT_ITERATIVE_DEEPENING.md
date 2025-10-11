# 🎯 PROMPT: Implementar Iterative Deepening

**Copiar y pegar este prompt completo en una nueva sesión de Cursor**

---

## Contexto del Proyecto

Tengo un motor de ajedrez en Python con:
- ✅ Minimax + Alpha-Beta
- ✅ Transposition Table
- ✅ Move Ordering
- ✅ Quiescence Search (opcional)
- 📂 Archivo: `chess-engine/engine.py`

## Objetivo

Implementar **Iterative Deepening** - búsqueda incremental con límite de tiempo.

### ¿Qué es Iterative Deepening?

Buscar a depth=1, luego depth=2, depth=3... hasta agotar tiempo:

```
Sin ID:
  Depth 3 fijo: 3 segundos
  Si termina en 2s: desperdicia 1s
  Si necesita 4s: timeout!

Con ID:
  Depth 1: 0.01s → Tiene movimiento
  Depth 2: 0.1s → Mejor movimiento
  Depth 3: 1.5s → Aún mejor
  Depth 4: Tiempo agotado → Usa depth 3
  
Resultado: Siempre devuelve algo, usa todo el tiempo disponible
```

## Requisitos de Implementación

### 1. Método get_best_move_timed

```python
def get_best_move_timed(
    self,
    fen: str,
    max_time_seconds: float = 3.0
) -> Tuple[Optional[chess.Move], float]:
    """
    Busca mejor movimiento con límite de tiempo usando Iterative Deepening.
    
    Args:
        fen: Posición en notación FEN
        max_time_seconds: Tiempo máximo en segundos
        
    Returns:
        Tupla (mejor_movimiento, evaluación)
    """
```

### 2. Lógica del Método

```python
import time

# Pseudocódigo:

1. Parsear FEN y verificar movimientos legales

2. Inicializar:
   start_time = time.time()
   best_move = legal_moves[0]  # Fallback
   best_eval = -inf o +inf

3. Loop incremental:
   for current_depth in range(1, 10):
       # Verificar tiempo (90% usado = parar)
       if time.time() - start_time > max_time * 0.9:
           break
       
       # Buscar a esta profundidad
       move, eval = self._search_at_depth(fen, current_depth)
       
       # Actualizar mejor movimiento
       best_move = move
       best_eval = eval
       
       # Log progreso
       print(f"✓ Depth {current_depth}: {move} (eval: {eval})")
       
       # Detener si encontramos mate
       if abs(eval) > 9000:
           break

4. Return best_move, best_eval
```

### 3. Método auxiliar _search_at_depth

```python
def _search_at_depth(self, fen: str, depth: int):
    """Busca a profundidad fija (usado por iterative deepening)."""
    board = chess.Board(fen)
    legal_moves = list(board.legal_moves)
    
    # Usar move ordering
    legal_moves = self.order_moves(board, legal_moves)
    
    # ... código similar a get_best_move actual ...
    
    return best_move, best_value
```

### 4. Integración con app.py

```python
# chess-engine/app.py

@app.route('/get-move', methods=['POST'])
def get_move():
    # ... validaciones ...
    
    # Tiempo según ELO
    time_limits = {
        400: 1.0,   # 1 segundo
        600: 1.5,
        800: 2.0,
        1000: 3.0,
        1200: 3.0,
        1400: 4.0,
        1600: 5.0
    }
    max_time = time_limits.get(elo, 3.0)
    
    # Usar búsqueda con tiempo
    move_uci, evaluation = bot.engine.get_best_move_timed(fen, max_time)
```

## Archivos a Modificar

1. `chess-engine/engine.py`:
   - Agregar `get_best_move_timed()`
   - Agregar `_search_at_depth()`
   
2. `chess-engine/app.py`:
   - Modificar `/get-move` para usar tiempo según ELO

## Testing

```python
# Test 1: Verificar que siempre devuelve algo
import time
engine = ChessEngine()
start = time.time()
move, eval = engine.get_best_move_timed(fen, max_time=2.0)
elapsed = time.time() - start

assert move is not None
assert elapsed <= 2.2  # +10% margen
print(f"✓ Devolvió movimiento en {elapsed:.2f}s")

# Test 2: Verificar progreso
# Debe imprimir: Depth 1, Depth 2, Depth 3...

# Test 3: Comparar con búsqueda fija
move_timed, _ = engine.get_best_move_timed(fen, 3.0)
move_fixed, _ = engine.get_best_move(fen)  # depth fijo
# Deberían ser similares o iguales
```

## Criterios de Éxito

- [ ] Método `get_best_move_timed()` implementado
- [ ] Busca incrementalmente (1, 2, 3, 4...)
- [ ] Respeta límite de tiempo (90% usado)
- [ ] Siempre devuelve al menos depth 1
- [ ] Logs muestran progreso
- [ ] Integrado en app.py con tiempo por ELO
- [ ] Tests pasan
- [ ] Sin errores de linting

## Flujo Git

```bash
# Crear rama
git checkout master
git pull origin master
git checkout -b feature/iterative-deepening

# Implementar

# Commit
git add chess-engine/engine.py chess-engine/app.py
git commit -m "feat(engine): implementar Iterative Deepening

- Agregar get_best_move_timed con límite de tiempo
- Búsqueda incremental (depth 1, 2, 3...)
- Usar tiempo según ELO (1s-5s)
- Siempre devuelve resultado (nunca timeout)

Mejora: +20-30% mejor uso del tiempo, nunca falla"

# Push y PR
git push origin feature/iterative-deepening
```

## Beneficios Esperados

- ✅ **Nunca timeout:** Siempre devuelve algo
- ✅ **Mejor uso de tiempo:** Usa todo el tiempo disponible
- ✅ **Progresivo:** Mejor resultado con más tiempo
- ✅ **Logs útiles:** Ves el progreso en consola
- ✅ **Base para PV:** Usa resultado anterior para ordering

## Tiempo Estimado

**Implementación:** 3-4 horas  
**Dificultad:** ⭐⭐⭐⭐  
**Impacto:** Alto (robustez + velocidad)  

---

**¡Adelante con Iterative Deepening!** 🚀

