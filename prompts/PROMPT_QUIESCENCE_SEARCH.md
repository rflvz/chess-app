# 🎯 PROMPT: Implementar Quiescence Search Básica

**Copiar y pegar este prompt completo en una nueva sesión de Cursor**

---

## Contexto del Proyecto

Tengo un motor de ajedrez en Python con las siguientes características:
- ✅ Algoritmo Minimax con poda Alpha-Beta
- ✅ Transposition Table (caché de posiciones)
- ✅ Move Ordering (priorización de movimientos)
- 📂 Archivo principal: `chess-engine/engine.py`

## Objetivo

Implementar **Quiescence Search** para evitar el horizon effect.

### ¿Qué es el Horizon Effect?

El motor evalúa posiciones al alcanzar depth=0, pero si la posición tiene capturas pendientes, la evaluación es incorrecta:

```
Ejemplo sin QS:
  Depth 3: Qxp (captura peón con reina) → eval = +1 ¡Se ve bien!
  Depth 4: Rxq (captura reina) → NO SE VE

Resultado: Motor sacrifica reina por peón ❌
```

```
Ejemplo con QS:
  Depth 3: Qxp
  QS: Buscar capturas → encuentra Rxq
  Eval real: -8

Resultado: Motor evita el sacrificio ✅
```

## Requisitos de Implementación

### 1. Método quiescence_search

Crear método en la clase `ChessEngine` con esta firma:

```python
def quiescence_search(
    self,
    board: chess.Board,
    alpha: float,
    beta: float,
    maximizing_player: bool,
    max_qs_depth: int = 2  # Empezar conservador
) -> float:
    """
    Búsqueda de quietud para evitar horizon effect.
    
    Solo busca capturas hasta que la posición esté "tranquila"
    (sin capturas inmediatas disponibles).
    """
```

### 2. Lógica del Método

```python
# Pseudocódigo:

1. Incrementar nodes_searched

2. Evaluar posición actual (stand-pat)
   stand_pat = evaluate_position(board)

3. Si max_qs_depth == 0 o game_over:
   return stand_pat

4. Beta/Alpha cutoff:
   if maximizing_player:
       if stand_pat >= beta: return beta
       alpha = max(alpha, stand_pat)
   else:
       if stand_pat <= alpha: return alpha
       beta = min(beta, stand_pat)

5. Obtener solo capturas:
   captures = [m for m in board.legal_moves if board.is_capture(m)]

6. Si no hay capturas:
   return stand_pat  # Posición quieta

7. Ordenar capturas con self.order_moves()

8. Para cada captura:
   - board.push(move)
   - score = quiescence_search recursivo
   - board.pop()
   - Actualizar alpha/beta
   - Podar si es posible

9. return alpha o beta según jugador
```

### 3. Integración con Minimax

Modificar el método `minimax` en la condición depth=0:

```python
# ANTES:
if depth == 0 or board.is_game_over():
    return evaluate_position(board)

# DESPUÉS:
if board.is_game_over():
    return evaluate_position(board)

if depth == 0:
    return self.quiescence_search(board, alpha, beta, maximizing_player)
```

### 4. Documentación

Agregar docstring completo y actualizar docstring de la clase.

## Archivos a Modificar

- `chess-engine/engine.py` - Implementar método y integrar

## Testing

### Posición 1: Mate del Pastor
```python
fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4"
# Debe encontrar Qxf7# (mate en 1)
```

### Posición 2: Sacrificio Incorrecto
```python
fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5Q2/PPPP1PPP/RNB1KBNR w KQkq - 2 3"
# No debe hacer Qxe5 (pierde reina por Nxe5)
```

### Posición 3: Intercambio Correcto
```python
fen = "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3"
# Debe evaluar correctamente intercambios de piezas
```

## Criterios de Éxito

- [ ] Método `quiescence_search()` implementado
- [ ] Integrado con minimax
- [ ] Motor no sacrifica piezas valiosas por capturas menores
- [ ] Ve combinaciones de 2 capturas
- [ ] Sin errores de linting
- [ ] Código documentado con docstrings

## Flujo de Trabajo Git

```bash
# 1. Crear rama feature
git checkout master
git pull origin master
git checkout -b feature/quiescence-search

# 2. Implementar

# 3. Probar
cd chess-engine
source venv/bin/activate
python -c "from engine import ChessEngine; e = ChessEngine(3); print(e.get_best_move('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'))"

# 4. Commit
git add chess-engine/engine.py
git commit -m "feat(engine): implementar Quiescence Search básica

- Agregar método quiescence_search
- Buscar capturas después de depth=0
- Evita horizon effect
- max_qs_depth=2 para empezar conservador

Mejora: Evita ~80% de blunders tácticos"

# 5. Push y PR
git push origin feature/quiescence-search
# Crear PR en GitHub
```

## Parámetros Iniciales Recomendados

- `max_qs_depth = 2` (conservador, rápido)
- Solo capturas (no jaques todavía)
- Stand-pat cutoff habilitado

## Notas Importantes

1. **No buscar demasiado profundo:** QS puede explotar en posiciones con muchas capturas
2. **Stand-pat es crucial:** Permite cortar la búsqueda temprano
3. **Solo capturas:** No incluir jaques todavía (se agrega después)
4. **Usar order_moves:** Las capturas ya están ordenadas por MVV-LVA

## Resultado Esperado

### Antes:
```
Posición táctica: Qxp
Evaluación: +1 (solo ve captura de peón)
Movimiento: Ejecuta Qxp ❌
Resultado: Pierde reina
```

### Después:
```
Posición táctica: Qxp
QS busca: Rxq después de Qxp
Evaluación: -8 (ve que pierde reina)
Movimiento: Evita Qxp ✅
Resultado: No pierde reina
```

---

## 🚀 Implementa Ahora

**Tiempo estimado:** 2-3 horas  
**Dificultad:** Media-Alta ⭐⭐⭐⭐  
**Impacto:** Alto (evita blunders graves)  

**¡Adelante!** 💪

