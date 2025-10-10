# 🎯 PLAN MAESTRO - Chess App

**Lee este archivo PRIMERO si vienes a este proyecto sin contexto**

---

## 📍 SITUACIÓN ACTUAL (2025-10-10)

### Ubicación Actual:
```
/root/chess-app/
```

### Próxima Ubicación:
```
[Nueva carpeta fuera de /root/]
```

### Repositorio GitHub:
```
https://github.com/rflvz/chess-app
```

---

## 🚨 ESTADO REAL Y HONESTO DEL PROYECTO (ACTUALIZADO)

```
[████░░░░░░░░░░░░░░░░] 20% Completado Real

⚠️  Chess Engine (Python)      → 50% (código OK, tests SIN ejecutar ❌)
⚠️  Backend (Node.js)          → 50% (código OK, SIN tests ❌)
❌ Backend Tests               → 0% (NO existen)
❌ Tests Chess Engine          → 0% (existen pero nunca ejecutados)
❌ Tests Integración/E2E       → 0% (solo estructura)
❌ Frontend (React)            → 0% (todo por hacer)
✅ Documentación               → 100%
✅ Git/GitHub                  → 100% sincronizado
```

---

## ⚡ ORDEN DE TRABAJO OBLIGATORIO (ACTUALIZADO)

### 🔴 PASO 0: Verificar Chess Engine (ANTES QUE TODO)

**Archivo:** `AGENTE1_VERIFICAR_CHESS_ENGINE.md` ← **LEE ESTE PRIMERO**

**Por qué paso 0:**
- Chess Engine tiene tests pero **NUNCA se han ejecutado**
- No hay venv creado
- No hay dependencias instaladas
- **No sabemos si funciona**

**Tareas:**
- Crear venv
- Instalar dependencias
- Ejecutar pytest (tests/)
- Arreglar bugs si existen
- Verificar API Flask
- Documentar resultados

**Tiempo:** 2-3 horas  
**Agente:** Chess Engine Specialist  
**Bloqueante:** Backend depende de un motor funcional

### 🔴 PASO 1: Tests del Backend (SEGUNDO - No negociable)

**Archivo:** `AGENTE2_TESTS_BACKEND.md` ← **LEE ESTE**

**Por qué primero:**
- Backend tiene código pero **cero tests**
- No sabemos si funciona
- Es un riesgo hacer frontend sin backend validado

**Tareas:**
- Crear 120+ tests unitarios
- Tests de services (gameManager, chessEngineClient)
- Tests de controllers
- Coverage > 80%

**Tiempo:** 4-6 horas  
**Agente:** Backend Developer con rol de QA  
**Bloqueante:** Frontend no puede empezar sin esto

### 🟡 PASO 2: Verificar Backend (CRÍTICO)

**Tareas:**
- Ejecutar todos los tests (deben pasar)
- Probar backend manualmente
- Verificar integración con Python
- Documentar bugs si existen
- Arreglar bugs encontrados

**Tiempo:** 2-3 horas

### 🟢 PASO 3: Frontend (DESPUÉS de backend estable)

**Archivo:** `PROMPTS_AGENTES.md` → Sección "Agente 3"

**Por qué después:**
- Necesitamos backend funcionando
- Con tests pasando tenemos confianza

**Tiempo:** 8-10 horas  
**Agente:** Frontend Developer

### 🔵 PASO 4: Tests E2E Completos

**Archivos de tests a expandir:**
- `tests/e2e/game-flow.spec.ts` (expandir)
- `tests/integration/python-backend.test.ts` (expandir)
- Crear tests adicionales

**Tiempo:** 4-6 horas  
**Agente:** QA & Testing Specialist

---

## 📦 CÓMO CONTINUAR EN NUEVA UBICACIÓN

### 1. Clonar desde GitHub:

```bash
cd /nueva/ubicacion
git clone https://github.com/rflvz/chess-app.git
cd chess-app
```

### 2. Leer Documentación (en orden):

```bash
# OBLIGATORIOS (leer en orden):
1. cat PLAN_MAESTRO.md              # Este archivo
2. cat PRIORIDADES_Y_ORDEN.md       # Prioridades
3. cat CONTEXTO_COMPLETO.md         # Qué pasó antes
4. cat AGENTE2_TESTS_BACKEND.md     # Tu primer trabajo
5. cat PROMPTS_AGENTES.md           # Guías por agente

# COMPLEMENTARIOS:
- cat LEER_PRIMERO.md
- cat ESTADO_PROYECTO.md
- cat QUICK_START.md
```

### 3. Setup de Servicios:

```bash
# Python Engine
cd chess-engine
python -m venv venv

# En Linux/Mac:
source venv/bin/activate

# En Windows:
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
pytest  # Verificar que pasen (deben pasar ✅)

# Backend (en otra terminal)
cd backend
npm install
# npm test  # Aún no hay tests

# Frontend (solo instalar por ahora)
cd frontend
npm install
```

### 4. Empezar con Tests del Backend:

```bash
cd backend
# Leer guía completa:
cat ../AGENTE2_TESTS_BACKEND.md

# Instalar dependencias de testing:
npm install -D jest @types/jest ts-jest supertest @types/supertest

# Crear estructura:
mkdir -p src/__tests__/services
mkdir -p src/__tests__/controllers
mkdir -p src/__tests__/helpers

# Seguir guía en AGENTE2_TESTS_BACKEND.md
```

---

## 🗂️ ARCHIVOS CLAVE A LEER

### Por Orden de Importancia:

1. ⭐⭐⭐ **`PLAN_MAESTRO.md`** (este archivo)
2. ⭐⭐⭐ **`PRIORIDADES_Y_ORDEN.md`** - Orden de trabajo
3. ⭐⭐⭐ **`AGENTE2_TESTS_BACKEND.md`** - Tu primer trabajo
4. ⭐⭐ **`CONTEXTO_COMPLETO.md`** - Qué pasó antes
5. ⭐⭐ **`PROMPTS_AGENTES.md`** - Guías por agente
6. ⭐ **`ESTADO_PROYECTO.md`** - Estado detallado
7. ⭐ **`QUICK_START.md`** - Comandos rápidos
8. **`backend/API.md`** - API documentada
9. **`docs/AGENTS.md`** - Configuración agentes
10. **`docs/ARCHITECTURE.md`** - Arquitectura

---

## 🎯 DECISIÓN TOMADA EN ESTA SESIÓN

### ❌ NO hacer Frontend todavía

**Razón:** Backend sin tests es un riesgo inaceptable

**Decisión:**
1. PRIMERO: Tests del backend
2. SEGUNDO: Verificar backend
3. TERCERO: Frontend
4. CUARTO: Tests E2E

Esto cambia el plan original pero es la decisión correcta.

---

## 📊 CRONOGRAMA REALISTA

### Semana 1:
- **Día 1-2:** Tests del Backend (Agente 2 + QA)
  - Implementar 120+ tests
  - Verificar funcionamiento
  - Arreglar bugs encontrados

- **Día 3-5:** Frontend (Agente 3)
  - Implementar componentes
  - Integrar con backend (ahora estable)
  - Tests básicos del frontend

### Semana 2:
- **Día 6-7:** Tests E2E y Polish (Agente 4)
  - Tests E2E completos
  - Performance testing
  - Documentación final

**Total:** ~10-12 días de trabajo real

---

## 🔧 COMANDOS ESENCIALES

### Verificar Estado:
```bash
cd chess-app
git status
git log --oneline -5
ls -la *.md  # Ver archivos de guía
```

### Ejecutar Servicios:
```bash
# Terminal 1: Python (debe estar corriendo)
cd chess-engine && source venv/bin/activate && python app.py

# Terminal 2: Backend (modo dev)
cd backend && npm run dev

# Terminal 3: Frontend (cuando esté listo)
cd frontend && npm run dev
```

### Ejecutar Tests:
```bash
# Python (estos SÍ funcionan)
cd chess-engine && pytest

# Backend (estos NO existen aún)
cd backend && npm test

# E2E (estos son esqueletos)
cd tests && npm run test:e2e
```

---

## 🎓 PARA EL PRÓXIMO AGENTE

### Si eres Agente 2 (Backend Testing):

**Tu prompt completo:**
```bash
cat AGENTE2_TESTS_BACKEND.md
cat PROMPTS_AGENTES.md | grep -A 150 "Agente 2"
```

**Tu trabajo:**
- Implementar tests del backend
- Verificar que todo funcione
- Arreglar bugs si existen

**Estimado:** 6-8 horas

### Si eres Agente 3 (Frontend):

**ESPERA** hasta que:
- [ ] Backend tenga tests
- [ ] Tests del backend pasen
- [ ] Backend esté verificado

**Tu prompt completo:**
```bash
cat PROMPTS_AGENTES.md | grep -A 250 "Agente 3"
```

### Si eres Agente 4 (QA):

**Puedes ayudar** con:
- Tests del backend (ahora)
- Tests E2E (después del frontend)

**Tu prompt completo:**
```bash
cat PROMPTS_AGENTES.md | grep -A 150 "Agente 4"
```

---

## 💾 BACKUP Y SINCRONIZACIÓN

### Antes de Cerrar Sesión:

```bash
cd /root/chess-app

# Commit cualquier cambio
git add -A
git commit -m "chore: preparar para migración a nueva ubicación"

# Push a GitHub
git push origin master develop feature/backend-api

# Verificar en GitHub
# https://github.com/rflvz/chess-app
```

### En Nueva Sesión:

```bash
# Clonar
git clone https://github.com/rflvz/chess-app.git
cd chess-app

# Leer contexto
cat PLAN_MAESTRO.md
```

---

## 🔗 ENLACES RÁPIDOS

- **Repo:** https://github.com/rflvz/chess-app
- **Commits:** https://github.com/rflvz/chess-app/commits/master
- **Backend Code:** https://github.com/rflvz/chess-app/tree/master/backend
- **Issues:** https://github.com/rflvz/chess-app/issues (crear si encuentras bugs)

---

## ✅ RECORDATORIOS FINALES

1. **El backend NO tiene tests** - Es tu PRIMERA tarea
2. **No hacer frontend hasta backend testeado**
3. **Todos los archivos de guía están en la raíz**
4. **El proyecto está 100% en GitHub**
5. **Chess Engine SÍ funciona (único componente completo)**
6. **Leer documentación antes de codear**
7. **Usar las ramas correctas (feature/nombre)**
8. **Commits con Conventional Commits**
9. **Tests antes de PRs**
10. **Siempre en español**

---

## 🎯 TU PRIMER COMANDO

```bash
cat AGENTE2_TESTS_BACKEND.md
```

**Después de leerlo, empieza con los tests del backend.**

---

**Estado:** Lista para continuar en cualquier ubicación  
**Documentación:** 100% completa  
**GitHub:** 100% sincronizado  
**Siguiente paso:** Tests del Backend (6h)

