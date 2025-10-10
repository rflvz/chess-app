# Comandos Git para Commitear Correcciones

**Nota:** Hay un problema de permisos con git que debe resolverse primero:

```bash
git config --global --add safe.directory /home/raflvz/Documentos/GitHub/chess-app
```

Una vez resuelto, ejecutar estos comandos:

## 1. Crear rama

```bash
cd /home/raflvz/Documentos/GitHub/chess-app
git checkout -b fix/chess-engine-tests
```

## 2. Hacer commits

### Commit 1: Corregir mapeo de dificultad
```bash
git add chess-engine/bot.py
git commit -m "fix(bot): corregir mapeo de dificultad 200 ELO a depth=1

- Cambiar condición de elo_level < 200 a elo_level <= 200
- Ahora el nivel 200 ELO correctamente usa depth=1
- Test test_set_difficulty_200_elo ahora pasa"
```

### Commit 2: Corregir parámetro maximizing_player
```bash
git add chess-engine/engine.py
git commit -m "fix(engine): corregir parámetro maximizing_player en minimax

- Cambiar 'not board.turn' a 'board.turn' después de push()
- Después de board.push(), el turno ya cambió al oponente
- Esto corrige la evaluación en el algoritmo minimax
- El motor ahora explora correctamente todos los nodos necesarios"
```

### Commit 3: Corregir FEN en test
```bash
git add chess-engine/tests/test_bot.py
git commit -m "fix(tests): corregir FEN en test_handles_few_legal_moves

- FEN anterior '8/8/8/8/8/2k5/1q6/K7' era jaque mate (0 movimientos)
- Nuevo FEN '8/8/8/8/8/p1k5/8/K7' tiene 2 movimientos legales
- Test ahora verifica correctamente posiciones con pocos movimientos"
```

### Commit 4: Ajustar límite en test de poda
```bash
git add chess-engine/tests/test_engine.py
git commit -m "fix(tests): ajustar límite de nodos en test de poda alpha-beta

- Aumentar límite de 5000 a 6500 nodos
- El límite anterior estaba basado en comportamiento incorrecto
- Con minimax corregido, el motor explora ~5628 nodos correctamente"
```

### Commit 5: Agregar documentación
```bash
git add chess-engine/TESTS_VERIFICADOS.md
git commit -m "docs(engine): documentar verificación y bugs corregidos en tests

- Documentar 4 bugs encontrados y sus soluciones
- Incluir resultados de tests (58/58 pasando)
- Incluir métricas de coverage (>85% en módulos principales)
- Verificación de API Flask exitosa"
```

## 3. Push de la rama

```bash
git push origin fix/chess-engine-tests
```

## 4. Crear Pull Request

Desde GitHub, crear PR de `fix/chess-engine-tests` hacia `develop` con el siguiente texto:

---

**Título:** `fix: corregir bugs en Chess Engine y tests`

**Descripción:**

## 🐛 Bugs Corregidos

1. **Bug #1:** Mapeo de dificultad 200 ELO incorrecto (`bot.py`)
2. **Bug #2:** Parámetro `maximizing_player` incorrecto en minimax (`engine.py`)
3. **Bug #3:** FEN inválido en `test_handles_few_legal_moves` (`test_bot.py`)
4. **Bug #4:** Límite de nodos obsoleto en test de poda alpha-beta (`test_engine.py`)

## ✅ Resultados

- **Tests:** 58/58 pasando ✅
- **Coverage:** >85% en módulos principales ✅
- **API:** Verificada y funcionando ✅

## 📝 Archivos Modificados

- `chess-engine/bot.py`
- `chess-engine/engine.py`
- `chess-engine/tests/test_bot.py`
- `chess-engine/tests/test_engine.py`
- `chess-engine/TESTS_VERIFICADOS.md` (nuevo)

Ver `TESTS_VERIFICADOS.md` para detalles completos de cada bug y su solución.

---

