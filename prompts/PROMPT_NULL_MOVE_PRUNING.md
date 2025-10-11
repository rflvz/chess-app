# 🎯 PROMPT: Implementar Null Move Pruning

**Copiar y pegar este prompt completo en una nueva sesión de Cursor**

---

## Contexto del Proyecto

Motor de ajedrez con:
- ✅ Minimax + Alpha-Beta
- ✅ Transposition Table
- ✅ Move Ordering
- 📂 Archivo: `chess-engine/engine.py`

## Objetivo

Implementar **Null Move Pruning** para podas más agresivas.

### ¿Qué es Null Move Pruning?

Si nuestra posición es tan buena que incluso "pasando el turno" seguimos ganando, podemos asumir que con un movimiento real ganaremos aún más → Podar esa rama.

```
Ejemplo:

Posición: Tenemos +5 de ventaja (torre extra)

Null Move: "Pasar turno" (el oponente mueve dos veces)
Búsqueda: depth-3
Resultado: Aún así +3 (seguimos ganando)

Conclusión: No necesitamos buscar más en esta rama
           → PODAR (return beta)

Ahorro: ~30% de nodos
```

### ⚠️ Cuidado: Zugzwang

No aplicar en posiciones de zugzwang (donde pasar es malo):

```
Zugzwang típico: Final de peones
  Con turno: Ganas
  Sin turno (pasar): Pierdes
```

## Requisitos de Implementación

### 1. Modificar método minimax

```python
def minimax(self, board, depth, alpha, beta, maximizing_player, allow_null_move=True):
    """
    Minimax con Null Move Pruning.
    
    Args:
        allow_null_move: Previene null move recursivo
    """
    
    # ... código de TT ...
    
    # ... condiciones de parada ...
    
    # ✨ NUEVO: Null Move Pruning
    if allow_null_move and depth >= 3 and not board.is_check():
        # No aplicar en final de peones (posible zugzwang)
        num_pieces = len(board.piece_map())
        if num_pieces > 5:  # Solo en medio juego
            
            # Hacer "null move" (pasar turno)
            board.push(chess.Move.null())
            
            # Buscar con profundidad reducida
            null_score = -self.minimax(
                board, 
                depth - 3,  # R=3 (reducción)
                -beta, 
                -beta + 1,  # Ventana nula
                not maximizing_player,
                allow_null_move=False  # No null move recursivo
            )
            
            board.pop()
            
            # Si incluso pasando ganamos → podar
            if null_score >= beta:
                return beta
    
    # ... resto del código normal ...
```

### 2. Parámetros

- **R (Reducción):** 3 (profundidad que se reduce)
- **Min depth:** 3 (solo aplicar si depth >= 3)
- **Excluir:** Posiciones en jaque, finales (< 6 piezas)
- **Recursión:** No null move dentro de null move

## Archivos a Modificar

- `chess-engine/engine.py` - Modificar minimax

## Testing

### Test 1: Ventaja grande
```python
# Posición con ventaja decisiva
fen = "rnbqk3/pppp1ppp/5n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQq - 0 5"
# Negro tiene torre de menos

# Sin NMP: Evalúa todos los movimientos
# Con NMP: Poda muchas ramas (seguimos ganando)

# Verificar: Reduce nodos en ~30%
```

### Test 2: NO aplicar en zugzwang
```python
# Final de peones (zugzwang posible)
fen = "8/8/8/8/8/k1K5/p7/8 w - - 0 1"

# Debe buscar normalmente (no null move)
# Porque pasar puede cambiar resultado
```

### Test 3: NO aplicar en jaque
```python
# Posición con jaque
fen = "rnbqkb1r/pppp1ppp/5n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 3"

# No debe aplicar null move (en jaque)
```

## Criterios de Éxito

- [ ] Null move implementado en minimax
- [ ] Solo se aplica si depth >= 3
- [ ] NO se aplica en jaque
- [ ] NO se aplica en finales (< 6 piezas)
- [ ] NO se aplica recursivamente
- [ ] Reduce nodos en 20-30%
- [ ] No introduce errores en zugzwang
- [ ] Tests pasan

## Flujo Git

```bash
# Crear rama
git checkout master
git pull origin master
git checkout -b feature/null-move-pruning

# Implementar

# Probar con benchmark
cd chess-engine
python benchmark_optimizations.py

# Commit
git add chess-engine/engine.py
git commit -m "feat(engine): implementar Null Move Pruning

- Agregar lógica de null move en minimax
- Reducción R=3, solo si depth>=3
- Excluir jaques y finales (zugzwang)
- No aplicar recursivamente

Mejora: -20-30% nodos evaluados"

# Push y PR
git push origin feature/null-move-pruning
```

## Ajustes Finos (Opcional)

### Reducción Adaptativa

En lugar de R=3 fijo:

```python
# R más agresivo en posiciones tranquilas
if num_pieces > 10:  # Apertura/Medio juego
    R = 3
else:
    R = 2  # Final
```

### Verificación Null Move

Algunas implementaciones hacen búsqueda completa si null move falló:

```python
if null_score >= beta:
    # Verificar con búsqueda reducida
    verification = self.minimax(board, depth - 5, beta - 1, beta, maximizing_player, False)
    if verification >= beta:
        return beta
```

## Beneficios Esperados

- ⚡ **Velocidad:** +20-30% más rápido
- 📊 **Podas:** Más ramas cortadas temprano
- 🎯 **Calidad:** Mantenida (si se implementa bien)
- ⚠️ **Riesgo:** Medio (puede introducir errores si mal implementado)

## Tiempo Estimado

**Implementación:** 3-4 horas  
**Testing:** 1-2 horas  
**Total:** ~5 horas  

**Dificultad:** ⭐⭐⭐⭐  
**Impacto:** Medio-Alto  

---

## ⚠️ Advertencias

1. **No usar en zugzwang:** Finales de peones, posiciones críticas
2. **No en jaque:** Nunca aplicar cuando estamos en jaque
3. **No recursivo:** No null move dentro de null move
4. **Probar mucho:** Esta optimización puede introducir bugs sutiles

---

**¡Null Move Pruning es poderoso pero requiere cuidado!** 🚀⚠️

