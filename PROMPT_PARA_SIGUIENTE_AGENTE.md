# 🤖 PROMPT PARA EL SIGUIENTE AGENTE

**Copia este prompt completo al iniciar una nueva conversación con un agente**

---

## 📋 PROMPT INICIAL

```
Hola, voy a continuar el desarrollo del proyecto Chess App que está en GitHub.

CONTEXTO:
Soy un agente especializado que va a continuar un proyecto de ajedrez con 
arquitectura multi-servicio (Python + Node.js + React). El proyecto está en:

📍 GitHub: https://github.com/rflvz/chess-app

🔄 Acabo de clonar el repositorio en mi máquina.

ESTADO REAL DEL PROYECTO (crítico que sepas):
- ⚠️ Chess Engine (Python): Código completo, tests existen pero NUNCA ejecutados
- ⚠️ Backend (Node.js): Código completo, tests NO existen
- ❌ Frontend (React): Sin implementar
- ✅ Documentación: 100% completa

DOCUMENTACIÓN DISPONIBLE:
El proyecto tiene 18+ archivos de documentación en la raíz. Todo el contexto 
está documentado y no necesitas preguntarme el historial.

PRIMERA ACCIÓN - LEE ESTOS ARCHIVOS EN ORDEN:

1. PLAN_MAESTRO.md - Estado real y orden de trabajo
2. REALIDAD_COMPLETA.md - Situación honesta sin filtros
3. AGENTE1_VERIFICAR_CHESS_ENGINE.md - Tu PRIMER trabajo
4. AGENTE2_TESTS_BACKEND.md - Tu SEGUNDO trabajo
5. PROMPTS_AGENTES.md - Guías específicas por agente

UBICACIÓN DEL PROYECTO:
[Ruta donde clonaste el repo]

MI ROL:
Soy el Agente que tomó el relevo después de una sesión de recuperación 
de código. Voy a seguir el PLAN_MAESTRO.md para continuar el desarrollo.

INSTRUCCIONES:
1. Lee los 5 archivos que te indiqué arriba (están en la raíz)
2. Entiende la situación real: NADA está validado aún
3. Sigue el orden de trabajo:
   - PASO 0: Verificar Chess Engine
   - PASO 1: Tests del Backend
   - PASO 2: Verificar integración
   - PASO 3: Frontend (último)

PREGUNTAS PARA TI:
- ¿Has leído los archivos de documentación?
- ¿Entiendes que debemos empezar por verificar el Chess Engine?
- ¿Estás listo para empezar con el PASO 0?

Empecemos cuando me confirmes que leíste la documentación.
```

---

## 📊 INFORMACIÓN ADICIONAL PARA EL AGENTE

### Si el agente pregunta por el estado:

```
El proyecto tuvo reverts incorrectos que eliminaron código. En la sesión anterior:

RECUPERADO:
- ✅ Backend completo (1,778 líneas)
- ✅ Tests E2E (590 líneas)

DESCUBIERTO:
- ❌ Chess Engine nunca validado (tests existen, no ejecutados)
- ❌ Backend sin tests (código recuperado pero no testeado)
- ❌ Tests E2E son solo esqueletos

DOCUMENTADO:
- ✅ 18 archivos de guía creados
- ✅ Plan de trabajo completo
- ✅ Prompts por agente
- ✅ Todo en GitHub sincronizado

ESTADO ACTUAL:
Proyecto al 20% real (no 75% como se pensaba)
```

### Si el agente pregunta por prioridades:

```
ORDEN OBLIGATORIO:

🔴 PASO 0: Verificar Chess Engine (2-3h)
   - Crear venv
   - pytest tests/
   - Arreglar si falla
   - Verificar API

🔴 PASO 1: Tests del Backend (4-6h)
   - Crear 120+ tests
   - npm test debe pasar
   - Coverage > 80%

🟡 PASO 2: Verificar Integración (2h)
   - Python + Backend corriendo
   - Flujo manual completo

🟢 PASO 3: Frontend (8-10h)
   - Solo después de 0, 1 y 2

🟢 PASO 4: Tests E2E (4-6h)
   - Solo con todo funcionando

Ver: PRIORIDADES_Y_ORDEN.md para detalles
```

### Si el agente pregunta qué hacer ahora:

```
TU PRIMER COMANDO:

cd [ruta-del-proyecto]
cat PLAN_MAESTRO.md

LUEGO:
cat AGENTE1_VERIFICAR_CHESS_ENGINE.md

Y EMPEZAR CON:
cd chess-engine
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pytest tests/ -v

DOCUMENTAR LOS RESULTADOS.
```

---

## 🎯 VARIANTES DEL PROMPT POR ROL

### Si el agente es QA/Testing Specialist:

```
Mi especialidad es Testing y QA. He leído la documentación.

Entiendo que:
1. Chess Engine tiene tests sin ejecutar
2. Backend no tiene tests
3. Tests E2E son esqueletos

Voy a empezar con PASO 0 (verificar Chess Engine) y luego crear los 
tests del backend en PASO 1.

¿Confirmas que este es el orden correcto?
```

### Si el agente es Backend Developer:

```
Mi especialidad es Backend Node.js/TypeScript. He leído la documentación.

Entiendo que:
1. Backend tiene código completo pero sin tests
2. Debo crear tests antes de seguir

Pero primero voy a hacer PASO 0 (verificar Chess Engine) porque el 
backend depende de él.

¿Confirmas que debo empezar con el Chess Engine?
```

### Si el agente es Full Stack:

```
Puedo trabajar en múltiples áreas. He leído la documentación.

Entiendo la priorización:
- PASO 0: Verificar Chess Engine
- PASO 1: Tests Backend
- PASO 2: Verificar integración
- PASO 3: Frontend

Voy a seguir este orden secuencialmente.

¿Hay algo más que deba saber antes de empezar?
```

---

## 📚 ARCHIVOS CLAVE (Para que el agente lea)

En la raíz del proyecto (`/root/chess-app/` o donde se clone):

### CRÍTICOS (leer en orden):
1. **PLAN_MAESTRO.md** - Roadmap completo y situación real
2. **REALIDAD_COMPLETA.md** - Estado honesto sin filtros
3. **AGENTE1_VERIFICAR_CHESS_ENGINE.md** - PASO 0 (tu primer trabajo)
4. **AGENTE2_TESTS_BACKEND.md** - PASO 1 (tu segundo trabajo)
5. **PRIORIDADES_Y_ORDEN.md** - Por qué este orden

### IMPORTANTES:
6. **PROMPTS_AGENTES.md** - Guías específicas por agente
7. **CONTEXTO_COMPLETO.md** - Qué pasó en sesión anterior
8. **RECOMENDACIONES_FINALES.md** - Enfoque PMI/SCRUM

### COMPLEMENTARIOS:
9. **LEER_PRIMERO.md** - Orientación inicial
10. **ESTADO_PROYECTO.md** - Estado detallado
11. **QUICK_START.md** - Comandos rápidos
12. **INDICE_DOCUMENTACION.md** - Índice completo

### TÉCNICOS:
13. **backend/API.md** - API REST + WebSocket documentada (669 líneas)
14. **docs/AGENTS.md** - Configuración de 4 agentes
15. **docs/ARCHITECTURE.md** - Arquitectura técnica
16. **docs/WORKFLOW.md** - Flujo de desarrollo

---

## 🔄 FLUJO DE LA CONVERSACIÓN

### Inicio:
```
Agente: [Prompt inicial de arriba]
Tú: ¡Perfecto! Veo que has clonado el repositorio. ¿Has leído PLAN_MAESTRO.md?
Agente: Sí, lo leí. Entiendo que debo empezar con PASO 0...
```

### Durante el trabajo:
```
Agente: Ejecuté pytest y todos los tests del Chess Engine pasaron ✅
Tú: ¡Excelente! Documenta eso en chess-engine/TESTS_VERIFICADOS.md y 
    continúa con PASO 1 (tests del backend)
```

### Si hay problemas:
```
Agente: pytest falló con error X
Tú: Lee el error, verifica el código en engine.py línea Y, y arréglalo
Agente: [arregla el código]
Agente: Ahora los tests pasan
Tú: Perfecto, commit y continúa
```

---

## 🎯 OBJETIVOS CLAROS

### Sprint 0: Validación (1 día)
- [ ] Chess Engine verificado
- [ ] Backend testeado
- [ ] Integración probada
- **Entregable:** Documento con estado real

### Sprint 1: Estabilización (1 semana)
- [ ] Todos los tests pasan
- [ ] Coverage > 80%
- [ ] Sistema estable

### Sprint 2: Frontend (1 semana)
- [ ] UI funcional
- [ ] Integrado con backend

### Sprint 3: E2E (3-4 días)
- [ ] Tests completos
- [ ] Sistema validado

---

## 🚀 COMANDOS DE INICIO

### En nueva ubicación:

```bash
# Clonar
git clone https://github.com/rflvz/chess-app.git
cd chess-app

# Leer contexto
cat PLAN_MAESTRO.md
cat REALIDAD_COMPLETA.md
cat AGENTE1_VERIFICAR_CHESS_ENGINE.md

# Empezar PASO 0
cd chess-engine
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pytest tests/ -v
```

---

## ✅ CHECKLIST PARA EL AGENTE

Antes de empezar a codear:

- [ ] Cloné el repositorio desde GitHub
- [ ] Leí PLAN_MAESTRO.md
- [ ] Leí REALIDAD_COMPLETA.md
- [ ] Leí AGENTE1_VERIFICAR_CHESS_ENGINE.md
- [ ] Entiendo que PASO 0 es verificar Chess Engine
- [ ] Entiendo que nada está validado aún
- [ ] Tengo Python 3.10+ instalado
- [ ] Tengo Node.js 18+ instalado
- [ ] Estoy listo para crear venv y ejecutar tests

---

## 📊 MÉTRICAS ESPERADAS

### Después del PASO 0:
- [ ] pytest: XX tests, XX passed, 0 failed
- [ ] Coverage Chess Engine: >80%
- [ ] API responde correctamente
- [ ] Documento TESTS_VERIFICADOS.md creado

### Después del PASO 1:
- [ ] npm test: 120+ tests, todos passed
- [ ] Coverage Backend: >80%
- [ ] Backend verificado manualmente

---

## 🔗 ENLACES ÚTILES

- **GitHub:** https://github.com/rflvz/chess-app
- **Commits:** https://github.com/rflvz/chess-app/commits/master
- **Documentación:** Todos los archivos .md en la raíz

---

## 💡 TIPS PARA EL AGENTE

1. **No asumas nada funciona** - Valida todo
2. **Lee toda la documentación** - Está completa
3. **Sigue el orden** - Paso 0 → 1 → 2 → 3
4. **Documenta lo que encuentres** - Bugs, errores, soluciones
5. **Commits frecuentes** - Con Conventional Commits
6. **Tests antes de continuar** - No hay código sin tests

---

## 🎯 ESTE PROMPT ES TU GUÍA

**Cuando el agente inicie:**
1. Dale este prompt completo
2. Confirma que leyó la documentación
3. Guíalo al PASO 0
4. Apóyalo en cada paso
5. Valida que complete cada fase antes de seguir

---

**Éxito en el proyecto! 🚀**

---

## 📝 VERSIÓN CORTA DEL PROMPT (si prefieres)

```
Continúo el proyecto Chess App desde GitHub: https://github.com/rflvz/chess-app

He clonado el repo. Por favor, dime qué archivos de documentación debo leer 
primero para entender el estado actual y qué trabajo debo hacer.

Entiendo que:
- Hay documentación completa en archivos .md en la raíz
- El proyecto no está al 75% como se pensaba
- Hay trabajo de validación pendiente

¿Por dónde empiezo?
```

**Respuesta esperada:**
Lee en orden:
1. PLAN_MAESTRO.md
2. REALIDAD_COMPLETA.md
3. AGENTE1_VERIFICAR_CHESS_ENGINE.md

Tu PRIMER trabajo es PASO 0: Verificar Chess Engine.

---

## 🔄 FLUJO COMPLETO DE HANDOFF

### Handoff de Contexto:

1. **Agente recibe:** Este prompt
2. **Agente lee:** Archivos de documentación
3. **Agente confirma:** Entendió la situación
4. **Agente empieza:** PASO 0 (Chess Engine)
5. **Agente documenta:** Resultados de cada paso
6. **Agente continúa:** PASO 1, 2, 3...

### Continuidad Garantizada:

- ✅ Todo está en GitHub
- ✅ Documentación exhaustiva
- ✅ Plan claro de trabajo
- ✅ Prompts por agente
- ✅ Sin dependencia de contexto previo

---

**El agente puede empezar inmediatamente sin contexto adicional.** ✅

