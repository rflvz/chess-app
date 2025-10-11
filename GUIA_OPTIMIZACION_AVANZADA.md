# 🚀 Guía de Optimización Avanzada del Motor de Ajedrez

**Fecha:** 2025-10-11  
**Estado:** Guía de mejoras futuras  
**Dificultad:** Intermedia a Avanzada  

---

## 📊 **Estado Actual del Rendimiento**

### **Tiempos de Respuesta Actuales:**
| Nivel | Depth | Tiempo | Posiciones Evaluadas |
|-------|-------|--------|---------------------|
| 400   | 2     | ~1s    | ~900               |
| 800   | 3     | ~2s    | ~27,000            |
| 1000  | 3     | ~3s    | ~27,000            |
| 1600  | 3     | ~3-5s  | ~27,000            |

**Factor de Ramificación Promedio:** ~30 movimientos por posición

---

## 🎯 **Técnicas de Optimización (por Impacto)**

### **1. Transposition Table (Caché de Posiciones)** ⭐⭐⭐⭐⭐

**Impacto:** Mejora de **30-50%** en velocidad  
**Dificultad:** Media  
**Esfuerzo:** 2-3 horas  

#### **¿Qué es?**
Una tabla hash que almacena posiciones ya evaluadas para no recalcularlas.

#### **Problema que resuelve:**
En ajedrez, muchas secuencias de movimientos llegan a la misma posición:
```
e2-e4, e7-e5, Ng1-f3
vs
Ng1-f3, e7-e5, e2-e4
↓
Misma posición final
```

#### **Implementación:**

```python
# engine.py
class ChessEngine:
    def __init__(self, depth: int = 3):
        self.depth = depth
        self.nodes_searched = 0
        self.transposition_table = {}  # ✨ NUEVO
        self.tt_hits = 0  # Estadística
    
    def get_best_move(self, fen: str) -> Tuple[Optional[chess.Move], float]:
        # Limpiar cache vieja (mantener solo últimos 10k)
        if len(self.transposition_table) > 10000:
            # Mantener solo 50% más recientes
            items = list(self.transposition_table.items())
            self.transposition_table = dict(items[-5000:])
        
        board = chess.Board(fen)
        self.nodes_searched = 0
        self.tt_hits = 0
        
        # ... resto del código
    
    def minimax(self, board, depth, alpha, beta, maximizing_player):
        self.nodes_searched += 1
        
        # ✨ NUEVO: Buscar en transposition table
        board_hash = hash(board.board_fen())  # Hash sin contadores
        if board_hash in self.transposition_table:
            stored_depth, stored_value = self.transposition_table[board_hash]
            if stored_depth >= depth:
                self.tt_hits += 1
                return stored_value
        
        # Condiciones de parada
        if depth == 0 or board.is_game_over():
            return evaluate_position(board)
        
        legal_moves = list(board.legal_moves)
        
        if maximizing_player:
            max_eval = float('-inf')
            for move in legal_moves:
                board.push(move)
                eval_score = self.minimax(board, depth - 1, alpha, beta, False)
                board.pop()
                
                max_eval = max(max_eval, eval_score)
                alpha = max(alpha, eval_score)
                
                if beta <= alpha:
                    break
            
            # ✨ NUEVO: Guardar en transposition table
            self.transposition_table[board_hash] = (depth, max_eval)
            return max_eval
        
        else:
            min_eval = float('inf')
            for move in legal_moves:
                board.push(move)
                eval_score = self.minimax(board, depth - 1, alpha, beta, True)
                board.pop()
                
                min_eval = min(min_eval, eval_score)
                beta = min(beta, eval_score)
                
                if beta <= alpha:
                    break
            
            # ✨ NUEVO: Guardar en transposition table
            self.transposition_table[board_hash] = (depth, min_eval)
            return min_eval
    
    def get_stats(self):
        return {
            'nodes_searched': self.nodes_searched,
            'depth': self.depth,
            'tt_hits': self.tt_hits,
            'tt_hit_rate': f"{(self.tt_hits / self.nodes_searched * 100):.1f}%" if self.nodes_searched > 0 else "0%"
        }
```

**Ventajas:**
- ✅ Fácil de implementar
- ✅ Gran impacto en velocidad
- ✅ No cambia la calidad del juego

**Limitación:**
- Usa más memoria (~50-100 MB para 10k posiciones)

---

### **2. Move Ordering (Ordenar Movimientos)** ⭐⭐⭐⭐⭐

**Impacto:** Mejora de **40-60%** en eficiencia de podas  
**Dificultad:** Media  
**Esfuerzo:** 3-4 horas  

#### **¿Qué es?**
Evaluar primero los movimientos más prometedores para que las podas alpha-beta sean más efectivas.

#### **Problema que resuelve:**
Alpha-Beta funciona mejor cuando evalúa primero los mejores movimientos:

```
Orden malo:     Evaluar 1000 posiciones antes de podar
Orden bueno:    Evaluar 50 posiciones y podar el resto
```

#### **Implementación:**

```python
# engine.py
def order_moves(self, board: chess.Board, moves: List[chess.Move]) -> List[chess.Move]:
    """
    Ordena movimientos por prioridad para mejorar podas alpha-beta.
    
    Prioridad:
    1. Capturas de piezas valiosas (QxQ > QxP)
    2. Promociones
    3. Jaques
    4. Movimientos de desarrollo
    5. Resto
    """
    def move_priority(move: chess.Move) -> int:
        priority = 0
        
        # 1. Capturas (más valioso primero)
        if board.is_capture(move):
            captured_piece = board.piece_at(move.to_square)
            moving_piece = board.piece_at(move.from_square)
            
            if captured_piece and moving_piece:
                # MVV-LVA: Most Valuable Victim - Least Valuable Attacker
                piece_values = {
                    chess.PAWN: 100,
                    chess.KNIGHT: 320,
                    chess.BISHOP: 330,
                    chess.ROOK: 500,
                    chess.QUEEN: 900,
                    chess.KING: 0
                }
                victim_value = piece_values[captured_piece.piece_type]
                attacker_value = piece_values[moving_piece.piece_type]
                
                # Priorizar capturar piezas valiosas con piezas baratas
                priority += 10000 + victim_value - attacker_value
        
        # 2. Promociones
        if move.promotion:
            priority += 9000
        
        # 3. Jaques
        board.push(move)
        if board.is_check():
            priority += 5000
        board.pop()
        
        # 4. Desarrollo (mover piezas desde posición inicial)
        if moving_piece:
            from_rank = chess.square_rank(move.from_square)
            if moving_piece.piece_type in [chess.KNIGHT, chess.BISHOP]:
                if (board.turn == chess.WHITE and from_rank == 0) or \
                   (board.turn == chess.BLACK and from_rank == 7):
                    priority += 1000
        
        return priority
    
    # Ordenar de mayor a menor prioridad
    return sorted(moves, key=move_priority, reverse=True)

def minimax(self, board, depth, alpha, beta, maximizing_player):
    self.nodes_searched += 1
    
    # ... código de transposition table ...
    
    if depth == 0 or board.is_game_over():
        return evaluate_position(board)
    
    legal_moves = list(board.legal_moves)
    
    # ✨ NUEVO: Ordenar movimientos
    legal_moves = self.order_moves(board, legal_moves)
    
    # ... resto del código minimax igual ...
```

**Ventajas:**
- ✅ Mejora drásticamente las podas
- ✅ Permite buscar más profundo en mismo tiempo
- ✅ Mejor calidad de juego

---

### **3. Iterative Deepening (Búsqueda Iterativa)** ⭐⭐⭐⭐

**Impacto:** Mejora de **20-30%** + Mejor UX  
**Dificultad:** Media-Alta  
**Esfuerzo:** 4-5 horas  

#### **¿Qué es?**
Buscar primero depth=1, luego depth=2, depth=3... hasta agotar tiempo.

#### **Problema que resuelve:**
- Siempre devuelve algo (aunque se acabe el tiempo)
- Usa resultados de búsqueda anterior para ordenar movimientos
- El overhead es mínimo (~10% más nodos)

#### **Implementación:**

```python
# engine.py
import time

class ChessEngine:
    def get_best_move_timed(
        self, 
        fen: str, 
        max_time_seconds: float = 5.0
    ) -> Tuple[Optional[chess.Move], float]:
        """
        Busca el mejor movimiento con límite de tiempo usando Iterative Deepening.
        
        Args:
            fen: Posición en notación FEN
            max_time_seconds: Tiempo máximo en segundos
            
        Returns:
            Tupla (mejor_movimiento, evaluación)
        """
        board = chess.Board(fen)
        legal_moves = list(board.legal_moves)
        
        if not legal_moves:
            return None, evaluate_position(board)
        
        start_time = time.time()
        best_move = legal_moves[0]  # Fallback
        best_eval = float('-inf') if board.turn == chess.WHITE else float('inf')
        
        # Búsqueda iterativa: depth 1, 2, 3, 4...
        for current_depth in range(1, 10):
            if time.time() - start_time > max_time_seconds * 0.9:
                break  # Detener si ya usamos 90% del tiempo
            
            self.depth = current_depth
            self.nodes_searched = 0
            
            print(f"🔍 Buscando depth {current_depth}...")
            
            temp_best_move, temp_best_eval = self._search_depth(board, current_depth)
            
            elapsed = time.time() - start_time
            print(f"   ✅ Depth {current_depth}: {temp_best_move} (eval: {temp_best_eval:.2f}) en {elapsed:.2f}s")
            
            # Actualizar mejor movimiento encontrado
            if temp_best_move:
                best_move = temp_best_move
                best_eval = temp_best_eval
            
            # Detener si encontramos mate o el tiempo se agota
            if abs(temp_best_eval) > 9000 or elapsed > max_time_seconds * 0.9:
                break
        
        total_time = time.time() - start_time
        print(f"🎯 Mejor movimiento: {best_move} (depth máximo: {current_depth}, tiempo: {total_time:.2f}s)")
        
        return best_move, best_eval
    
    def _search_depth(self, board, depth):
        """Búsqueda a profundidad fija (usado por iterative deepening)"""
        legal_moves = list(board.legal_moves)
        
        best_move = None
        best_value = float('-inf') if board.turn == chess.WHITE else float('inf')
        
        for move in legal_moves:
            board.push(move)
            value = self.minimax(board, depth - 1, float('-inf'), float('inf'), board.turn)
            board.pop()
            
            if board.turn == chess.WHITE:
                if value > best_value:
                    best_value = value
                    best_move = move
            else:
                if value < best_value:
                    best_value = value
                    best_move = move
        
        return best_move, best_value
```

**Uso en app.py:**

```python
# chess-engine/app.py
@app.route('/get-move', methods=['POST'])
def get_move():
    # ... código de validación ...
    
    bot.set_difficulty(elo)
    
    # ✨ NUEVO: Usar búsqueda con límite de tiempo
    # Niveles bajos: menos tiempo
    # Niveles altos: más tiempo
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
    
    move_uci, evaluation = bot.engine.get_best_move_timed(fen, max_time)
    
    # ... resto del código ...
```

**Ventajas:**
- ✅ Siempre devuelve algo (nunca falla)
- ✅ Mejor experiencia de usuario (progreso visible)
- ✅ Puede ajustar tiempo según nivel

---

### **4. Quiescence Search (Búsqueda de Quietud)** ⭐⭐⭐⭐

**Impacto:** Mejora de **30-40%** en calidad  
**Dificultad:** Media-Alta  
**Esfuerzo:** 3-4 horas  

#### **¿Qué es?**
Buscar más profundo solo en secuencias tácticas (capturas, jaques).

#### **Problema que resuelve:**
**Horizon Effect** - El bot no ve capturas que ocurren justo después del límite de profundidad:

```
Depth 3:
1. Qxp (captura peón)  ← Se ve bien (+1)
   1... Rxq (captura reina) ← No se ve (depth 4)
   
Resultado: El bot sacrifica la reina por un peón
```

#### **Implementación:**

```python
# engine.py
def minimax(self, board, depth, alpha, beta, maximizing_player):
    self.nodes_searched += 1
    
    # Buscar en transposition table...
    
    # ✨ MODIFICADO: En depth=0, usar quiescence search
    if depth == 0:
        return self.quiescence_search(board, alpha, beta, maximizing_player)
    
    if board.is_game_over():
        return evaluate_position(board)
    
    # ... resto del código igual ...

def quiescence_search(
    self, 
    board: chess.Board, 
    alpha: float, 
    beta: float, 
    maximizing_player: bool,
    max_qs_depth: int = 4
) -> float:
    """
    Búsqueda de quietud: evalúa solo capturas hasta que la posición esté 'tranquila'.
    
    Args:
        board: Tablero actual
        alpha, beta: Límites alpha-beta
        maximizing_player: True para blancas
        max_qs_depth: Profundidad máxima de búsqueda de quietud
        
    Returns:
        Evaluación de la posición quieta
    """
    self.nodes_searched += 1
    
    # Evaluación estática (posición actual)
    stand_pat = evaluate_position(board)
    
    if max_qs_depth == 0 or board.is_game_over():
        return stand_pat
    
    if maximizing_player:
        if stand_pat >= beta:
            return beta
        if alpha < stand_pat:
            alpha = stand_pat
    else:
        if stand_pat <= alpha:
            return alpha
        if beta > stand_pat:
            beta = stand_pat
    
    # Solo evaluar capturas y jaques
    captures = [move for move in board.legal_moves if board.is_capture(move)]
    
    if not captures:
        return stand_pat
    
    # Ordenar capturas (MVV-LVA)
    captures = self.order_moves(board, captures)
    
    for move in captures:
        board.push(move)
        score = self.quiescence_search(board, alpha, beta, not maximizing_player, max_qs_depth - 1)
        board.pop()
        
        if maximizing_player:
            if score >= beta:
                return beta
            if score > alpha:
                alpha = score
        else:
            if score <= alpha:
                return alpha
            if score < beta:
                beta = score
    
    return alpha if maximizing_player else beta
```

**Ventajas:**
- ✅ Evita errores tácticos graves
- ✅ Mejor evaluación de posiciones
- ✅ No aumenta mucho el tiempo (solo capturas)

---

### **5. Null Move Pruning** ⭐⭐⭐

**Impacto:** Mejora de **20-30%** en velocidad  
**Dificultad:** Alta  
**Esfuerzo:** 5-6 horas  

#### **¿Qué es?**
Si nuestra posición es tan buena que incluso pasando el turno seguimos ganando, podemos podar esa rama.

#### **Implementación:**

```python
def minimax(self, board, depth, alpha, beta, maximizing_player, allow_null_move=True):
    # ... código de transposition table ...
    
    if depth == 0:
        return self.quiescence_search(board, alpha, beta, maximizing_player)
    
    if board.is_game_over():
        return evaluate_position(board)
    
    # ✨ NUEVO: Null Move Pruning
    if allow_null_move and depth >= 3 and not board.is_check():
        # Hacer "null move" (pasar turno)
        board.push(chess.Move.null())
        
        # Buscar con profundidad reducida
        null_score = self.minimax(board, depth - 3, -beta, -beta + 1, not maximizing_player, False)
        
        board.pop()
        
        # Si incluso pasando seguimos ganando, podemos podar
        if maximizing_player and null_score >= beta:
            return beta
        if not maximizing_player and null_score <= alpha:
            return alpha
    
    # ... resto del código igual ...
```

---

### **6. Late Move Reductions (LMR)** ⭐⭐⭐

**Impacto:** Mejora de **15-25%** en velocidad  
**Dificultad:** Alta  
**Esfuerzo:** 4-5 horas  

#### **¿Qué es?**
Buscar movimientos prometedores a profundidad completa, y movimientos menos prometedores a menor profundidad.

---

### **7. Parallel Search (Paralelización)** ⭐⭐⭐⭐

**Impacto:** Mejora de **2-4x** en velocidad (con 4 cores)  
**Dificultad:** Alta  
**Esfuerzo:** 6-8 horas  

#### **Implementación:**

```python
import multiprocessing
from multiprocessing import Pool

class ChessEngine:
    def get_best_move_parallel(self, fen: str, num_workers: int = 4):
        """Busca mejor movimiento usando múltiples cores."""
        board = chess.Board(fen)
        legal_moves = list(board.legal_moves)
        
        if not legal_moves:
            return None, evaluate_position(board)
        
        # Dividir movimientos entre workers
        chunks = [legal_moves[i::num_workers] for i in range(num_workers)]
        
        # Evaluar en paralelo
        with Pool(num_workers) as pool:
            results = pool.starmap(
                self._evaluate_moves_chunk,
                [(fen, chunk, self.depth) for chunk in chunks]
            )
        
        # Combinar resultados
        all_moves = []
        for chunk_results in results:
            all_moves.extend(chunk_results)
        
        # Encontrar mejor
        if board.turn == chess.WHITE:
            best = max(all_moves, key=lambda x: x[1])
        else:
            best = min(all_moves, key=lambda x: x[1])
        
        return best[0], best[1]
    
    def _evaluate_moves_chunk(self, fen, moves, depth):
        """Evalúa un subconjunto de movimientos (llamado por worker)."""
        board = chess.Board(fen)
        results = []
        
        for move in moves:
            board.push(move)
            value = self.minimax(board, depth - 1, float('-inf'), float('inf'), board.turn)
            board.pop()
            results.append((move, value))
        
        return results
```

---

## 📊 **Comparación de Técnicas**

| Técnica | Impacto | Dificultad | Esfuerzo | Recomendado |
|---------|---------|------------|----------|-------------|
| **Transposition Table** | 30-50% | Media | 2-3h | ⭐⭐⭐⭐⭐ |
| **Move Ordering** | 40-60% | Media | 3-4h | ⭐⭐⭐⭐⭐ |
| **Iterative Deepening** | 20-30% | Media-Alta | 4-5h | ⭐⭐⭐⭐ |
| **Quiescence Search** | 30-40% (calidad) | Media-Alta | 3-4h | ⭐⭐⭐⭐ |
| **Null Move Pruning** | 20-30% | Alta | 5-6h | ⭐⭐⭐ |
| **Late Move Reductions** | 15-25% | Alta | 4-5h | ⭐⭐⭐ |
| **Parallel Search** | 2-4x | Alta | 6-8h | ⭐⭐⭐⭐ |

---

## 🎯 **Plan de Implementación Recomendado**

### **Fase 1: Optimizaciones Básicas (1 semana)**
1. ✅ Transposition Table (día 1-2)
2. ✅ Move Ordering (día 3-4)
3. ✅ Testing y ajustes (día 5-7)

**Resultado esperado:** 2-3x más rápido

### **Fase 2: Mejoras de Calidad (1 semana)**
1. ✅ Quiescence Search (día 1-3)
2. ✅ Iterative Deepening (día 4-5)
3. ✅ Testing y benchmarks (día 6-7)

**Resultado esperado:** Mejor calidad + mismo tiempo

### **Fase 3: Optimizaciones Avanzadas (2 semanas)**
1. ✅ Null Move Pruning (semana 1)
2. ✅ Late Move Reductions (semana 2)
3. ✅ Testing extensivo

**Resultado esperado:** 3-4x más rápido que original

### **Fase 4: Paralelización (opcional)**
1. ✅ Parallel Search
2. ✅ Optimización de memoria
3. ✅ Profiling y ajustes

**Resultado esperado:** 5-8x más rápido que original

---

## 🧪 **Benchmark para Medir Mejoras**

```python
# tests/benchmark.py
import time
from engine import ChessEngine
from bot import ChessBot400

def benchmark_position(fen: str, depth: int, iterations: int = 3):
    """Benchmark de una posición específica."""
    engine = ChessEngine(depth=depth)
    
    times = []
    nodes = []
    
    for i in range(iterations):
        start = time.time()
        move, eval = engine.get_best_move(fen)
        elapsed = time.time() - start
        
        times.append(elapsed)
        nodes.append(engine.nodes_searched)
        
        print(f"  Run {i+1}: {elapsed:.3f}s, {engine.nodes_searched:,} nodes")
    
    avg_time = sum(times) / len(times)
    avg_nodes = sum(nodes) / len(nodes)
    nps = avg_nodes / avg_time
    
    print(f"\n📊 Promedio: {avg_time:.3f}s, {avg_nodes:,} nodes, {nps:,.0f} nps")
    
    return avg_time, avg_nodes, nps

# Posiciones de test
TEST_POSITIONS = {
    'inicial': 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    'medio_juego': 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQ - 0 8',
    'tactica': 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
}

if __name__ == '__main__':
    print("🚀 Benchmark del Motor de Ajedrez\n")
    
    for name, fen in TEST_POSITIONS.items():
        print(f"\n{'='*50}")
        print(f"📍 Posición: {name}")
        print(f"{'='*50}")
        
        for depth in [2, 3, 4]:
            print(f"\n🔍 Depth {depth}:")
            benchmark_position(fen, depth)
```

**Uso:**
```bash
cd chess-engine
python tests/benchmark.py
```

---

## 📈 **Resultados Esperados**

### **Antes (actual):**
```
Depth 3, Posición medio juego:
- Tiempo: 3.5s
- Nodos: 27,000
- NPS: 7,700
```

### **Después (Fase 1: TT + Move Ordering):**
```
Depth 3, Posición medio juego:
- Tiempo: 1.2s ⚡
- Nodos: 12,000 ⚡
- NPS: 10,000
```

### **Después (Fase 2: + Quiescence + Iterative):**
```
Depth 4, Posición medio juego:
- Tiempo: 2.5s ⚡
- Nodos: 20,000 ⚡
- NPS: 8,000
- Calidad: +200 ELO ✨
```

### **Después (Fase 3: + Null Move + LMR):**
```
Depth 5, Posición medio juego:
- Tiempo: 3.0s ⚡
- Nodos: 25,000 ⚡
- NPS: 8,300
- Calidad: +400 ELO ✨
```

---

## 🎓 **Lecciones Importantes**

### **1. No todo es velocidad**
- Quiescence Search mejora calidad más que velocidad
- A veces es mejor depth=4 con buena evaluación que depth=5 con evaluación mala

### **2. Medir antes de optimizar**
- Usar benchmarks consistentes
- Comparar apples-to-apples (misma posición, mismo depth)

### **3. Optimizaciones interactúan**
- Transposition Table + Move Ordering = Mejor que suma de partes
- Implementar en orden recomendado

### **4. Diminishing Returns**
- Primeras optimizaciones: 2-3x mejora
- Últimas optimizaciones: 10-20% mejora
- Elegir según tiempo disponible

---

## 📚 **Recursos para Aprender Más**

1. **Chess Programming Wiki:** https://www.chessprogramming.org/
2. **Stockfish Source Code:** Motor más fuerte del mundo
3. **Lichess Bot:** Implementación práctica

---

## 🎯 **¿Por Dónde Empezar?**

**Para este proyecto, recomiendo:**

1. **Semana 1:** Transposition Table (más impacto, menos esfuerzo)
2. **Semana 2:** Move Ordering (gran mejora en podas)
3. **Semana 3:** Quiescence Search (mejor calidad)

**Después de esto, el motor será 3-4x más rápido y jugará mucho mejor!** 🚀

---

**¿Quieres que implemente alguna de estas técnicas?** Puedo empezar por la que prefieras. 💪

