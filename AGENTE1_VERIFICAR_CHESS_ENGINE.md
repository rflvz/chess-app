# 🐍 AGENTE 1: Verificar y Validar Chess Engine - PRIORIDAD 0

**ESTE DEBE SER TU PRIMER TRABAJO (antes que nada)**

---

## ⚠️ SITUACIÓN ACTUAL

El Chess Engine tiene:
- ✅ Código completo (838 líneas)
- ✅ Tests completos (770 líneas)
- ❌ **Venv NO creado**
- ❌ **Dependencias NO instaladas**
- ❌ **Tests NUNCA ejecutados**
- ❌ **No sabemos si funciona**

---

## 🎯 TU MISIÓN

Verificar que el Chess Engine Python funciona correctamente.

**Tiempo estimado:** 2-3 horas  
**Prioridad:** 🔴 CRÍTICA 0 (antes que todo)  
**Bloqueante para:** Backend tests

---

## 📋 CHECKLIST DE TRABAJO

### Fase 1: Setup del Entorno (15 min)

- [ ] Crear entorno virtual (venv)
- [ ] Activar venv
- [ ] Instalar dependencias
- [ ] Verificar instalación

### Fase 2: Ejecutar Tests (30 min)

- [ ] Ejecutar pytest
- [ ] Verificar que todos pasen
- [ ] Si fallan → documentar errores
- [ ] Coverage report

### Fase 3: Arreglar Bugs (variable)

- [ ] Si tests fallan, arreglar código
- [ ] Re-ejecutar tests
- [ ] Iterar hasta que pasen

### Fase 4: Verificar API (30 min)

- [ ] Ejecutar servidor Flask
- [ ] Probar endpoint /get-move
- [ ] Verificar respuestas válidas
- [ ] Probar casos edge

### Fase 5: Documentar (15 min)

- [ ] Documentar bugs encontrados
- [ ] Actualizar README si necesario
- [ ] Commit y push

---

## 🚀 PASO A PASO DETALLADO

### 1. Setup del Entorno Virtual

```bash
cd /root/chess-app/chess-engine

# Crear venv
python3 -m venv venv

# Activar venv
# En Linux/Mac:
source venv/bin/activate

# En Windows:
# .\venv\Scripts\Activate.ps1

# Verificar que estás en venv
which python  # Debe mostrar: .../chess-engine/venv/bin/python
python --version  # Debe mostrar Python 3.10+
```

### 2. Instalar Dependencias

```bash
# Dentro del venv activado
pip install --upgrade pip
pip install -r requirements.txt

# Verificar instalación
pip list
# Debe mostrar: python-chess, flask, flask-cors, pytest
```

### 3. Ejecutar Tests

```bash
# Ejecutar todos los tests
pytest tests/ -v

# Con coverage
pytest tests/ -v --cov=. --cov-report=html

# Ver reporte
# Se genera en: htmlcov/index.html
```

### 4. Escenarios Esperados

#### ✅ Escenario A: Todos los tests pasan

```bash
$ pytest tests/ -v

tests/test_bot.py::test_bot_initialization PASSED
tests/test_bot.py::test_get_move PASSED
tests/test_engine.py::test_minimax PASSED
tests/test_evaluator.py::test_evaluate_material PASSED
...

====== 60 passed in 5.23s ======
```

**Acción:** Continuar a Fase 4 (Verificar API)

---

#### ❌ Escenario B: Tests fallan

```bash
$ pytest tests/ -v

tests/test_bot.py::test_bot_initialization FAILED
tests/test_engine.py::test_minimax ERROR
...

====== 15 failed, 45 passed in 8.15s ======
```

**Acción:** 
1. Leer errores cuidadosamente
2. Identificar el problema
3. Arreglar código
4. Re-ejecutar tests
5. Iterar hasta que pasen

**Errores comunes:**
- Imports incorrectos
- Versiones de dependencias
- Lógica en el código
- Configuración de pytest

---

#### ⚠️ Escenario C: Error al ejecutar pytest

```bash
$ pytest tests/

ModuleNotFoundError: No module named 'chess'
```

**Acción:**
- Verificar que venv esté activado
- Reinstalar dependencias: `pip install -r requirements.txt`
- Verificar requirements.txt tiene `python-chess`

---

### 5. Verificar API Flask

```bash
# Ejecutar servidor (con venv activado)
python app.py

# Debe mostrar:
# * Running on http://127.0.0.1:5000
# * Running on http://0.0.0.0:5000

# En otra terminal, probar endpoint:
curl -X POST http://localhost:5000/get-move \
  -H "Content-Type: application/json" \
  -d '{"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"}'

# Debe retornar algo como:
# {"move":"e2e4","evaluation":0.15}
```

### 6. Probar Casos Edge

```bash
# Test 1: Posición intermedia
curl -X POST http://localhost:5000/get-move \
  -H "Content-Type: application/json" \
  -d '{"fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"}'

# Test 2: FEN inválido (debe retornar error)
curl -X POST http://localhost:5000/get-move \
  -H "Content-Type: application/json" \
  -d '{"fen":"invalid"}'
# Debe retornar error 400

# Test 3: Sin FEN (debe retornar error)
curl -X POST http://localhost:5000/get-move \
  -H "Content-Type: application/json" \
  -d '{}'
# Debe retornar error 400
```

---

## 🐛 TROUBLESHOOTING

### Error: pytest: command not found

**Solución:**
```bash
pip install pytest
```

### Error: ModuleNotFoundError: No module named 'chess'

**Solución:**
```bash
pip install python-chess
```

### Error: Tests fallan masivamente

**Posibles causas:**
1. Código tiene bugs no detectados
2. Tests están mal escritos
3. Dependencias de versión incorrecta

**Acción:**
1. Leer el primer error
2. Entender qué espera el test
3. Ver si el código hace eso
4. Arreglar código o test
5. Re-ejecutar

### Error: API no inicia

**Solución:**
```bash
# Verificar puerto 5000 libre
lsof -i :5000
# Si está ocupado, matar proceso
kill -9 <PID>
```

---

## 📝 BUGS COMUNES A BUSCAR

### En el Código:

1. **Imports incorrectos:**
   ```python
   # Mal:
   from bot import ChessBot
   # Bien:
   from .bot import ChessBot
   ```

2. **Tipos incorrectos:**
   ```python
   # Si usa type hints, verificar que sean correctos
   def get_move(fen: str) -> chess.Move:  # Correcto
   ```

3. **Evaluación incorrecta:**
   - Verificar que valores de piezas sean correctos
   - Verificar tablas de posición

4. **Minimax:**
   - Verificar poda Alpha-Beta
   - Verificar profundidad

---

## ✅ CRITERIOS DE ACEPTACIÓN

Al finalizar esta tarea:

- [ ] venv creado y funcional
- [ ] Todas las dependencias instaladas
- [ ] **Todos los tests de pytest pasan** ✅
- [ ] Coverage > 80%
- [ ] API Flask ejecuta sin errores
- [ ] Endpoint /get-move responde correctamente
- [ ] Bot genera movimientos válidos
- [ ] Movimientos parecen nivel 400 ELO
- [ ] Sin errores en logs
- [ ] Documentado en `chess-engine/TESTS_VERIFICADOS.md` (crear)

---

## 📊 DOCUMENTAR RESULTADOS

Crear archivo `chess-engine/TESTS_VERIFICADOS.md`:

```markdown
# Tests Verificados - Chess Engine

## Fecha: [fecha]

## Tests Ejecutados:
- Total: XX tests
- Pasaron: XX
- Fallaron: XX
- Skipped: XX

## Coverage:
- Líneas: XX%
- Funciones: XX%
- Branches: XX%

## Bugs Encontrados:
1. [Descripción del bug]
   - Archivo: bot.py línea 45
   - Fix: [cómo se arregló]

## API Verificada:
- ✅ Servidor inicia correctamente
- ✅ Endpoint /get-move responde
- ✅ Movimientos son válidos
- ✅ Nivel ~400 ELO confirmado

## Notas:
[Cualquier observación adicional]
```

---

## 🔄 GIT WORKFLOW

```bash
# Si haces cambios (fixes de bugs):
git checkout -b fix/chess-engine-tests-validation

# Commits
git add .
git commit -m "test(engine): verificar y corregir tests de pytest"

git add .
git commit -m "fix(bot): corregir evaluación de posición"

# Push
git push origin fix/chess-engine-tests-validation

# PR hacia develop
```

---

## 📚 REFERENCIAS

- `chess-engine/README.md` - Documentación del motor
- `chess-engine/IMPLEMENTATION.md` - Detalles de implementación
- `requirements.txt` - Dependencias necesarias
- `pytest.ini` - Configuración de pytest

---

## ⏱️ TIMELINE

```
Hora 0:00 - Setup venv (15 min)
Hora 0:15 - Instalar deps (10 min)
Hora 0:25 - Ejecutar tests (5 min)
Hora 0:30 - Arreglar bugs (1-2 horas variable)
Hora 2:30 - Verificar API (30 min)
Hora 3:00 - Documentar (15 min)

Total: 3h 15min (si no hay bugs)
       4-6h (si hay bugs que arreglar)
```

---

## 🎯 ESTE ES EL TRABAJO MÁS IMPORTANTE

**Sin esto validado:**
- ❌ No sabemos si Chess Engine funciona
- ❌ Backend puede estar integrando un motor roto
- ❌ Todo lo demás se construye sobre arena

**Con esto validado:**
- ✅ Base sólida confirmada
- ✅ Podemos confiar en el motor
- ✅ Backend puede integrarse con confianza
- ✅ Tests del backend pueden usar el motor real

---

## 🚨 HAZLO AHORA - ANTES QUE NADA

```bash
cd /root/chess-app/chess-engine
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pytest tests/ -v
```

**Resultado esperado:** Tests pasan ✅  
**Resultado realista:** Algunos pueden fallar ⚠️

**Documenta todo lo que encuentres.**

---

**Este es el Paso 0 (antes del 1). No se puede saltar.**

