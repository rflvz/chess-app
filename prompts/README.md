# 📚 Prompts para Mejorar el Motor de Ajedrez

Esta carpeta contiene **prompts listos para usar** que puedes copiar y pegar en Cursor para ir implementando mejoras al motor paso a paso.

---

## 🎯 **Cómo Usar Estos Prompts**

### **Paso 1: Elegir la siguiente optimización**

Ver `/ROADMAP_MEJORA_MOTOR.md` para orden recomendado.

### **Paso 2: Abrir el prompt correspondiente**

```bash
prompts/
  ├── PROMPT_QUIESCENCE_SEARCH.md      ← #3 Próxima recomendada
  ├── PROMPT_ITERATIVE_DEEPENING.md    ← #4
  ├── PROMPT_OPENING_BOOK.md           ← #5 (fácil, gran impacto)
  └── PROMPT_NULL_MOVE_PRUNING.md      ← #6 (avanzado)
```

### **Paso 3: Copiar COMPLETO el prompt**

Seleccionar TODO el contenido del archivo `.md` y copiarlo.

### **Paso 4: Nueva sesión de Cursor**

Pegar el prompt en una nueva conversación de Cursor.

### **Paso 5: Seguir instrucciones**

El prompt incluye:
- Contexto completo
- Requisitos detallados
- Código de ejemplo
- Tests
- Flujo Git completo
- Criterios de éxito

### **Paso 6: Hacer PR**

Seguir el flujo Git del prompt para crear Pull Request.

---

## 📋 **Prompts Disponibles**

### **🟢 Fáciles (2-3 horas)**

#### **Opening Book** 📚
- **Archivo:** `PROMPT_OPENING_BOOK.md`
- **Impacto:** Alto (velocidad en apertura)
- **Dificultad:** ⭐⭐
- **Próxima:** Recomendada si quieres algo rápido

**¿Qué hace?**
Respuestas instantáneas en los primeros 8-10 movimientos usando base de datos de aperturas.

**Beneficios:**
- Respuesta: 0.01s vs 3s
- Aperturas sólidas
- Variación de juego

---

### **🟡 Intermedias (3-5 horas)**

#### **Quiescence Search** 🎯
- **Archivo:** `PROMPT_QUIESCENCE_SEARCH.md`
- **Impacto:** Alto (calidad)
- **Dificultad:** ⭐⭐⭐⭐
- **Próxima:** MÁS RECOMENDADA

**¿Qué hace?**
Evita el horizon effect buscando capturas después de depth=0.

**Beneficios:**
- Evita blunders tácticos (-80%)
- Ve combinaciones de capturas
- Mejor evaluación

---

#### **Iterative Deepening** ⏱️
- **Archivo:** `PROMPT_ITERATIVE_DEEPENING.md`
- **Impacto:** Medio-Alto (robustez)
- **Dificultad:** ⭐⭐⭐⭐

**¿Qué hace?**
Busca depth=1, 2, 3... hasta agotar tiempo. Siempre devuelve algo.

**Beneficios:**
- Nunca timeout
- Usa todo el tiempo disponible
- Mejor UX (progreso visible)

---

### **🔴 Avanzadas (5+ horas)**

#### **Null Move Pruning** ⚡
- **Archivo:** `PROMPT_NULL_MOVE_PRUNING.md`
- **Impacto:** Medio (velocidad)
- **Dificultad:** ⭐⭐⭐⭐

**¿Qué hace?**
Poda ramas donde incluso "pasando turno" seguimos ganando.

**Beneficios:**
- +20-30% más rápido
- Más agresivo en podas

**⚠️ Advertencia:** Puede introducir bugs en zugzwang

---

## 🎯 **Orden Recomendado**

```
Completadas:
  1. ✅ Transposition Table
  2. ✅ Move Ordering

Próximas (en orden):
  3. 🔲 Quiescence Search      ← EMPEZAR AQUÍ (mejor calidad)
  4. 🔲 Opening Book           ← O AQUÍ (más fácil, gran UX)
  5. 🔲 Iterative Deepening
  6. 🔲 Null Move Pruning
```

### **¿Cuál elegir?**

**Si quieres:**
- ✨ **Mejor calidad de juego:** Quiescence Search
- ⚡ **Mejor UX (velocidad visible):** Opening Book
- 🔧 **Más robustez:** Iterative Deepening
- 🚀 **Más velocidad:** Null Move Pruning

**Mi recomendación:** **Quiescence Search** (mayor impacto en calidad)

---

## 💡 **Consejos Generales**

### **Antes de implementar:**
1. Leer el prompt completo
2. Entender el problema que resuelve
3. Ver ejemplos de código
4. Tener clara la integración

### **Durante implementación:**
1. Crear rama feature
2. Implementar incrementalmente
3. Probar frecuentemente
4. Commits pequeños

### **Antes del PR:**
1. Ejecutar tests
2. Verificar linting
3. Probar con benchmark
4. Documentar cambios

### **Después del merge:**
1. Actualizar ROADMAP_MEJORA_MOTOR.md
2. Marcar tarea como completada
3. Limpiar rama
4. Elegir siguiente tarea

---

## 📊 **Impacto Acumulativo**

Si implementas todas en orden:

| Después de | Velocidad | Calidad | ELO Estimado |
|------------|-----------|---------|--------------|
| TT + Move Ordering ✅ | 2-3x | Baseline | ~400-1200 |
| + Quiescence | 2-3x | +40% | ~600-1400 |
| + Opening Book | 2-3x* | +40% | ~600-1400 |
| + Iterative Deepening | 3-4x | +40% | ~600-1400 |
| + Null Move | 4-5x | +40% | ~800-1600 |

*Instantáneo en apertura

---

## 🔗 **Links Útiles**

- **Chess Programming Wiki:** https://www.chessprogramming.org/
  - Quiescence Search: https://www.chessprogramming.org/Quiescence_Search
  - Null Move: https://www.chessprogramming.org/Null_Move_Pruning
  - Iterative Deepening: https://www.chessprogramming.org/Iterative_Deepening

- **Roadmap completo:** `/ROADMAP_MEJORA_MOTOR.md`
- **Guía de optimizaciones:** `/GUIA_OPTIMIZACION_AVANZADA.md`
- **Flujo Git:** `/FLUJO_GIT_CORRECTO.md`

---

## 📝 **Plantilla de Progreso**

Copia esto en tu propio archivo para seguir tu progreso:

```markdown
# Mi Progreso - Mejoras del Motor

## Completadas
- [x] Transposition Table (2025-10-11)
- [x] Move Ordering (2025-10-11)
- [ ] Quiescence Search
- [ ] Opening Book
- [ ] Iterative Deepening
- [ ] Null Move Pruning

## Notas
- TT funciona excelente, 30-50% hit rate
- Move Ordering mejora podas notablemente
- Próximo: Empezar Quiescence Search
```

---

## 🚀 **¡Empieza Ahora!**

1. Abrir `PROMPT_QUIESCENCE_SEARCH.md` (o el que prefieras)
2. Copiar TODO el contenido
3. Pegar en nueva sesión de Cursor
4. Seguir instrucciones
5. Hacer PR
6. ✅ ¡Una optimización más completada!

---

**Cada prompt es autónomo y completo. ¡Solo copia y pega!** 📋✨

