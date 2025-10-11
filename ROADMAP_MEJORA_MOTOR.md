# 🚀 Roadmap: Mejora Progresiva del Motor de Ajedrez

**Fecha:** 2025-10-11  
**Objetivo:** Mejorar el motor paso a paso, de forma incremental y verificable  
**Estado Actual:** Motor básico con TT + Move Ordering funcionando  

---

## 📋 **Sistema de Progreso**

Cada mejora está marcada con:
- 🔲 **Pendiente** - No iniciado
- 🔄 **En Progreso** - Trabajando en ello
- ✅ **Completado** - Implementado y funcionando
- ⏸️ **Pausado** - Implementado parcialmente

---

## 🎯 **FASE 1: Optimizaciones Fundamentales** (COMPLETADO)

### ✅ **1.1 Transposition Table (Caché)**
- **Estado:** ✅ COMPLETADO
- **Impacto:** 30-50% más rápido
- **Dificultad:** ⭐⭐⭐
- **Tiempo:** ~2 horas
- **Commit:** 1d110ee

**Qué hace:** Guarda posiciones ya evaluadas en un diccionario para no recalcularlas.

---

### ✅ **1.2 Move Ordering (Priorización)**
- **Estado:** ✅ COMPLETADO
- **Impacto:** 40-60% mejor podas
- **Dificultad:** ⭐⭐⭐
- **Tiempo:** ~2 horas
- **Commit:** 1d110ee

**Qué hace:** Evalúa primero capturas, promociones y jaques para mejorar podas alpha-beta.

---

## 🎯 **FASE 2: Mejoras de Calidad** (SIGUIENTE)

### 🔲 **2.1 Quiescence Search Básica**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +30% calidad (evita blunders)
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~3 horas

**Objetivo:** Evitar el "horizon effect" buscando capturas después de depth=0.

**Pasos:**
1. Crear rama: `git checkout -b feature/quiescence-basic`
2. Implementar método `quiescence_search()` simple (solo capturas, max depth 2)
3. Integrar con minimax en depth=0
4. Probar con posiciones tácticas
5. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/engine.py` - agregar método

**Criterio de éxito:**
- Motor no sacrifica reina por peón
- Ve combinaciones de 2 capturas
- Tests pasan

---

### 🔲 **2.2 Quiescence Search Mejorada**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +10% calidad adicional
- **Dificultad:** ⭐⭐⭐
- **Tiempo:** ~1 hora

**Objetivo:** Ampliar QS para incluir jaques además de capturas.

**Pasos:**
1. Crear rama: `git checkout -b feature/quiescence-checks`
2. Modificar `quiescence_search()` para incluir jaques
3. Aumentar `max_qs_depth` a 4
4. Probar con posiciones de mate
5. Commitear, PR, merge

**Criterio de éxito:**
- Encuentra mates en 3-4 movimientos
- Ve secuencias jaque-captura

---

### 🔲 **2.3 Evaluación de Material Mejorada**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +10% calidad
- **Dificultad:** ⭐⭐
- **Tiempo:** ~2 horas

**Objetivo:** Mejorar la función de evaluación con valores más precisos.

**Pasos:**
1. Crear rama: `git checkout -b feature/better-evaluation`
2. Modificar `evaluator.py`
3. Agregar bonos por:
   - Par de alfiles
   - Torres en columnas abiertas
   - Peones pasados
4. Probar con diferentes posiciones
5. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/evaluator.py`

**Criterio de éxito:**
- Valora correctamente ventajas posicionales
- Prefiere par de alfiles
- Identifica peones pasados

---

## 🎯 **FASE 3: Optimizaciones de Velocidad Avanzadas**

### 🔲 **3.1 Null Move Pruning**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +20-30% velocidad
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~4 horas

**Objetivo:** Podar ramas donde incluso "pasando turno" seguimos ganando.

**Pasos:**
1. Crear rama: `git checkout -b feature/null-move-pruning`
2. Agregar lógica de null move en minimax
3. Solo aplicar si depth >= 3 y no estamos en jaque
4. Reducir depth en 2-3 para la búsqueda null
5. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/engine.py`

**Criterio de éxito:**
- Reduce nodos evaluados en 20-30%
- No introduce errores tácticos
- Solo se aplica en posiciones seguras

---

### 🔲 **3.2 Late Move Reductions (LMR)**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +15-25% velocidad
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~3 horas

**Objetivo:** Buscar movimientos prometedores a profundidad completa, menos prometedores a menor profundidad.

**Pasos:**
1. Crear rama: `git checkout -b feature/late-move-reductions`
2. Modificar minimax para reducir depth en movimientos tardíos
3. No aplicar LMR en capturas, promociones o jaques
4. Re-buscar si encuentra algo bueno
5. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/engine.py`

**Criterio de éxito:**
- Busca depth completo en primeros 3-4 movimientos
- Reduce depth en movimientos 5+
- Mantiene calidad de juego

---

## 🎯 **FASE 4: Features Avanzadas**

### 🔲 **4.1 Iterative Deepening**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +20% velocidad + mejor UX
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~4 horas

**Objetivo:** Buscar depth=1, 2, 3... hasta agotar tiempo. Siempre devuelve algo.

**Pasos:**
1. Crear rama: `git checkout -b feature/iterative-deepening`
2. Agregar método `get_best_move_timed(fen, max_time)`
3. Loop: for depth in range(1, 10)
4. Usar resultados de depth anterior para move ordering
5. Detener si tiempo casi agotado
6. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/engine.py`
- `chess-engine/app.py` - usar tiempo según ELO

**Criterio de éxito:**
- Siempre responde (nunca timeout)
- Usa tiempo completo disponible
- Mejor calidad con más tiempo

---

### 🔲 **4.2 Aspiration Windows**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +10-15% velocidad
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~3 horas

**Objetivo:** Buscar con ventana estrecha de alpha-beta basada en evaluación anterior.

**Pasos:**
1. Crear rama: `git checkout -b feature/aspiration-windows`
2. En iterative deepening, usar ventana alrededor de eval anterior
3. Si falla, re-buscar con ventana completa
4. Típico: [eval-50, eval+50]
5. Commitear, PR, merge

**Criterio de éxito:**
- Más podas en búsquedas profundas
- Calidad mantenida
- Velocidad mejorada

---

### 🔲 **4.3 Killer Moves Heuristic**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +10-15% velocidad
- **Dificultad:** ⭐⭐⭐
- **Tiempo:** ~2 horas

**Objetivo:** Recordar movimientos que causaron podas para probarlos primero en posiciones hermanas.

**Pasos:**
1. Crear rama: `git checkout -b feature/killer-moves`
2. Mantener tabla de killer moves [depth][killer1, killer2]
3. Probar killer moves inmediatamente después de TT
4. Actualizar cuando hay poda beta
5. Commitear, PR, merge

**Criterio de éxito:**
- Mejora move ordering sin costo
- Más podas tempranas
- Compatible con otras optimizaciones

---

## 🎯 **FASE 5: Performance Extremo** (AVANZADO)

### 🔲 **5.1 Principal Variation Table**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +15-20% velocidad
- **Dificultad:** ⭐⭐⭐⭐⭐
- **Tiempo:** ~5 horas

**Objetivo:** Guardar la mejor variante encontrada y usarla para move ordering.

---

### 🔲 **5.2 Paralelización (Lazy SMP)**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** 2-4x velocidad (con 4 cores)
- **Dificultad:** ⭐⭐⭐⭐⭐
- **Tiempo:** ~8 horas

**Objetivo:** Evaluar movimientos en paralelo usando multiprocessing.

**Pasos:**
1. Crear rama: `git checkout -b feature/parallel-search`
2. Dividir movimientos entre workers
3. Cada worker busca independientemente
4. Combinar resultados
5. Manejar sincronización de TT
6. Commitear, PR, merge

**Archivos a modificar:**
- `chess-engine/engine.py` - agregar `get_best_move_parallel()`

**Criterio de éxito:**
- 2-4x más rápido en máquinas multi-core
- Sin race conditions
- Resultados correctos

---

### 🔲 **5.3 Bitboards (Reescritura Mayor)**
- **Estado:** 🔲 PENDIENTE (OPCIONAL)
- **Impacto:** 5-10x velocidad
- **Dificultad:** ⭐⭐⭐⭐⭐
- **Tiempo:** ~20+ horas

**NOTA:** Esto requiere reescribir el motor casi completamente. Solo para expertos.

---

## 🎯 **FASE 6: Inteligencia de Juego**

### 🔲 **6.1 Opening Book (Libro de Aperturas)**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** Mejor apertura, más rápido
- **Dificultad:** ⭐⭐
- **Tiempo:** ~3 horas

**Objetivo:** Usar movimientos de libro en primeros 8-10 movimientos.

**Pasos:**
1. Crear rama: `git checkout -b feature/opening-book`
2. Descargar o crear archivo JSON con aperturas comunes
3. Agregar método `get_opening_move(fen)`
4. Usar en `app.py` antes de llamar al motor
5. Commitear, PR, merge

**Archivos nuevos:**
- `chess-engine/openings.json` - Base de datos
- `chess-engine/opening_book.py` - Lógica

**Criterio de éxito:**
- Respuesta instantánea en apertura
- Aperturas variadas
- Transición suave a motor cuando sale del libro

---

### 🔲 **6.2 Endgame Tablebase (Finales)**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** Juego perfecto en finales
- **Dificultad:** ⭐⭐⭐
- **Tiempo:** ~4 horas

**Objetivo:** Consultar Syzygy tablebases para finales con ≤5 piezas.

**Pasos:**
1. Crear rama: `git checkout -b feature/tablebase`
2. Instalar `python-chess` con soporte syzygy
3. Descargar tablebases 3-4-5 piezas
4. Consultar antes del motor
5. Commitear, PR, merge

**Criterio de éxito:**
- Juego perfecto en K+Q vs K
- Mate forzado en finales ganadores
- No consulta en medio juego (muchas piezas)

---

### 🔲 **6.3 Reconocimiento de Patrones**
- **Estado:** 🔲 PENDIENTE
- **Impacto:** +20% calidad posicional
- **Dificultad:** ⭐⭐⭐⭐
- **Tiempo:** ~5 horas

**Objetivo:** Reconocer patrones comunes y bonificar/penalizar.

**Patrones:**
- Rey débil (peones movidos, sin enroque)
- Estructura de peones (doblados, aislados, pasados)
- Pieza mala (alfil encerrado, caballo en esquina)
- Superioridad de espacio

---

## 🎯 **FASE 7: Machine Learning** (FUTURO)

### 🔲 **7.1 Evaluación con Red Neuronal**
- **Estado:** 🔲 PENDIENTE (Proyecto Completo)
- **Impacto:** Evaluación de calidad profesional
- **Dificultad:** ⭐⭐⭐⭐⭐
- **Tiempo:** Varias semanas

**NOTA:** Requiere dataset de partidas, entrenamiento, etc. Proyecto aparte.

---

## 📊 **Progreso General**

```
Optimizaciones Básicas:     ████████████████████ 100% (2/2)
Mejoras de Calidad:         ░░░░░░░░░░░░░░░░░░░░   0% (0/3)
Optimizaciones Avanzadas:   ░░░░░░░░░░░░░░░░░░░░   0% (0/3)
Inteligencia de Juego:      ░░░░░░░░░░░░░░░░░░░░   0% (0/3)

Total: 2/11 (18%)
```

---

## 🎯 **PRÓXIMA TAREA RECOMENDADA**

### **Tarea #3: Quiescence Search Básica**

**¿Por qué empezar aquí?**
- Mayor impacto en calidad de juego
- Evita errores tácticos graves
- Dificultad moderada
- Se construye sobre TT + Move Ordering

**Prompt para implementar:**

```markdown
# PROMPT PARA IMPLEMENTAR QUIESCENCE SEARCH BÁSICA

## Contexto
Tengo un motor de ajedrez con Minimax + Alpha-Beta + Transposition Table + Move Ordering.
Quiero implementar Quiescence Search para evitar el horizon effect.

## Objetivo
Implementar búsqueda de quietud que busque capturas después de depth=0.

## Requisitos
1. Método `quiescence_search(board, alpha, beta, maximizing_player, max_depth=2)`
2. Solo buscar capturas (movimientos "ruidosos")
3. Usar evaluación estática como "stand-pat"
4. Mantener alpha-beta pruning
5. Ordenar capturas con MVV-LVA
6. Integrar en minimax cuando depth=0

## Archivos a modificar
- `chess-engine/engine.py` - agregar método y integrar

## Tests
Posición de test (mate del pastor):
```python
fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4"
# Debe encontrar Qxf7# (mate)
```

## Criterios de Éxito
- [ ] Motor no sacrifica piezas valiosas por error
- [ ] Ve combinaciones de 2 capturas
- [ ] Tests pasan
- [ ] Código documentado

## Flujo de trabajo
1. `git checkout -b feature/quiescence-basic`
2. Implementar
3. Probar
4. Commitear
5. Push y PR
```

---

## 🎓 **PROMPTS PARA CADA FASE**

---

### **PROMPT #4: Quiescence Search con Jaques**

```markdown
# Objetivo
Extender Quiescence Search para incluir jaques además de capturas.

# Contexto
Ya tengo QS básica que solo busca capturas. Quiero que también busque jaques
para ver mates más profundos.

# Requisitos
1. Modificar `quiescence_search()` para incluir jaques
2. Solo jaques que den captura o que sean parte de mate
3. Limitar profundidad (max_qs_depth=4)
4. Mantener eficiencia

# Test
```python
# Mate en 3 con jaques
fen = "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K2R b KQkq - 0 4"
# Debe encontrar que blancas tienen mate forzado
```

# Flujo
`git checkout -b feature/quiescence-checks`
```

---

### **PROMPT #5: Mejora de Evaluación**

```markdown
# Objetivo
Mejorar función de evaluación con bonos posicionales.

# Contexto
Evaluador actual solo considera material y posición de piezas.
Quiero agregar bonos por ventajas estratégicas.

# Requisitos
1. Modificar `evaluator.py`
2. Agregar bonos por:
   - Par de alfiles (+50 centipawns)
   - Torres en columnas abiertas (+25)
   - Peones pasados (+20-50 según fila)
   - Rey seguro en apertura (+20)
3. No romper evaluación existente

# Tests
- Posición con par de alfiles debe evaluarse mejor
- Peón pasado en fila 7 debe valer mucho

# Flujo
`git checkout -b feature/better-evaluation`
```

---

### **PROMPT #6: Null Move Pruning**

```markdown
# Objetivo
Implementar Null Move Pruning para búsquedas más rápidas.

# Contexto
Motor actual busca todos los movimientos. Quiero podar ramas donde
incluso "pasando turno" seguimos ganando.

# Requisitos
1. Agregar lógica de null move en minimax
2. Solo si depth >= 3 y no estamos en jaque
3. Hacer "null move" (board.push(chess.Move.null()))
4. Buscar con depth-3 y ventana [-beta, -beta+1]
5. Si null_score >= beta, podar (return beta)
6. No aplicar dos veces seguidas

# Tests
Verificar que no introduce errores en:
- Posiciones de zugzwang (pasar es malo)
- Finales de peones
- Posiciones tácticas

# Flujo
`git checkout -b feature/null-move-pruning`
```

---

### **PROMPT #7: Opening Book**

```markdown
# Objetivo
Implementar libro de aperturas para respuestas instantáneas.

# Contexto
Motor tarda 1-3s en apertura. Quiero usar movimientos de libro
para responder instantáneamente.

# Requisitos
1. Crear archivo `openings.json` con aperturas populares
2. Formato: { "fen": ["move1", "move2", ...] }
3. Método `get_opening_move(fen)` que devuelve movimiento aleatorio del libro
4. Usar en `app.py` antes de llamar al motor
5. Mínimo 20-30 aperturas

# Aperturas a incluir
- Italiana (e4 e5 Nf3 Nc6 Bc4)
- Española (e4 e5 Nf3 Nc6 Bb5)
- Siciliana (e4 c5)
- Francesa (e4 e6)
- Caro-Kann (e4 c6)

# Flujo
`git checkout -b feature/opening-book`
```

---

### **PROMPT #8: Iterative Deepening**

```markdown
# Objetivo
Implementar búsqueda iterativa con límite de tiempo.

# Contexto
Motor busca a profundidad fija. Quiero que busque incrementalmente
(depth 1, 2, 3...) hasta agotar tiempo disponible.

# Requisitos
1. Método `get_best_move_timed(fen, max_time_seconds)`
2. Loop: for depth in range(1, 10)
3. Guardar mejor movimiento encontrado
4. Detener si tiempo > 90% del límite
5. Usar PV (principal variation) de depth anterior para ordering
6. Siempre devolver algo (incluso si solo depth 1)

# Tiempo por ELO
- 400 ELO: 1.0s
- 800 ELO: 2.0s  
- 1000 ELO: 3.0s
- 1400 ELO: 4.0s
- 1600 ELO: 5.0s

# Flujo
`git checkout -b feature/iterative-deepening`
```

---

## 📚 **Recursos y Referencias**

### **Para cada implementación:**

1. **Antes de empezar:**
   - Leer Chess Programming Wiki sobre el tema
   - Ver ejemplos en Stockfish/Leela

2. **Durante implementación:**
   - Commits pequeños y frecuentes
   - Tests después de cada cambio
   - Documentar decisiones

3. **Antes de PR:**
   - Probar con benchmark
   - Verificar que no rompe nada
   - Documentar en README

---

## 🎯 **Orden Recomendado de Implementación**

```
1. ✅ Transposition Table        (HECHO)
2. ✅ Move Ordering              (HECHO)
3. 🔲 Quiescence Search Básica   ← EMPEZAR AQUÍ
4. 🔲 Mejor Evaluación
5. 🔲 Quiescence + Jaques
6. 🔲 Iterative Deepening
7. 🔲 Opening Book
8. 🔲 Null Move Pruning
9. 🔲 Killer Moves
10. 🔲 Late Move Reductions
11. 🔲 Paralelización (opcional)
```

---

## ✅ **Checklist Antes de Cada Tarea**

### **Preparación:**
- [ ] Leer sobre la técnica
- [ ] Entender el problema que resuelve
- [ ] Tener tests en mente

### **Implementación:**
- [ ] Crear rama feature
- [ ] Implementar cambio mínimo viable
- [ ] Probar que funciona
- [ ] Agregar tests
- [ ] Documentar

### **Finalización:**
- [ ] Commit con mensaje descriptivo
- [ ] Push a GitHub
- [ ] Crear PR
- [ ] Auto-revisar
- [ ] Merge
- [ ] Limpiar rama

---

## 🎮 **Cómo Usar Este Roadmap**

### **Para cada tarea:**

1. **Copiar el PROMPT correspondiente**
2. **Usarlo en una sesión nueva de Cursor**
3. **Seguir los pasos del prompt**
4. **Hacer PR**
5. **Marcar como completada aquí**
6. **Pasar a la siguiente**

### **Actualizar progreso:**

Cuando completes una tarea, marca en este archivo:
```markdown
### ✅ **2.1 Quiescence Search Básica**
- **Estado:** ✅ COMPLETADO
- **Commit:** abc1234
- **Fecha:** 2025-10-12
```

---

## 📈 **Mejoras Esperadas (Acumulativas)**

| Fase | Velocidad | Calidad | Nivel ELO |
|------|-----------|---------|-----------|
| Inicial | 1x | Baseline | ~400-1000 |
| Fase 1 ✅ | 2-3x | Baseline | ~400-1200 |
| Fase 2 | 2-3x | +50% | ~600-1400 |
| Fase 3 | 4-5x | +50% | ~800-1600 |
| Fase 4 | 5-7x | +70% | ~1000-1800 |
| Fase 5 | 10-15x | +100% | ~1400-2200 |

---

## 🎓 **Principios de Mejora Incremental**

### **1. Una cosa a la vez**
- No mezclar optimizaciones
- Una feature = una rama = un PR

### **2. Medir siempre**
- Benchmark antes
- Benchmark después
- Comparar resultados

### **3. Tests obligatorios**
- Test por cada feature
- Verificar que no rompe existente

### **4. Documentar todo**
- README actualizado
- Comentarios en código
- Decisiones documentadas

---

## 💡 **Cómo Elegir la Siguiente Tarea**

### **Criterios:**

1. **Impacto vs Esfuerzo:** Priorizar high impact, low effort
2. **Dependencias:** Hacer prerequisitos primero
3. **Interés:** Trabajar en lo que te motive
4. **Tiempo disponible:** Tareas cortas para sesiones cortas

### **Recomendación actual:**

```
SIGUIENTE: Quiescence Search Básica
- Alto impacto en calidad
- Se construye sobre lo existente
- ~3 horas de trabajo
- Evita errores muy visibles
```

---

## 📞 **Soporte**

### **Si te atascas:**

1. Ver `/GUIA_OPTIMIZACION_AVANZADA.md`
2. Consultar Chess Programming Wiki
3. Revisar código de Stockfish
4. Hacer preguntas específicas

### **Si algo no funciona:**

1. Hacer benchmark para medir
2. Revisar logs
3. Agregar debug prints
4. Revertir y empezar de nuevo si es necesario

---

## 🚀 **¡Empecemos!**

**Próxima acción:** Copiar el **PROMPT #3** y usarlo para implementar Quiescence Search Básica.

**Estimación:** Con este roadmap, en 2-3 semanas puedes tener un motor de ~1600-1800 ELO.

---

**¡Mejora incremental FTW!** 🎉

