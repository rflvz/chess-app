# 🔄 Flujo Git Correcto - A Partir de Ahora

**Fecha:** 2025-10-11  
**Estado:** 📋 Plan de Acción  

---

## ⚠️ **Situación Actual (Problema Detectado)**

### **Lo que pasó:**
- ✅ El proyecto tenía un flujo con ramas (`develop`, `feature/*`)
- ❌ Hemos estado desarrollando directamente en `master`
- ❌ Resultado: `develop` está 36 commits atrás
- ❌ Conflictos masivos al intentar sincronizar

### **Estado de las ramas:**
```
master:   36 commits adelante, TODO funcional ✅
develop:  36 commits atrás, conflictos masivos ❌
feature/*: Ramas viejas obsoletas ❌
```

---

## ✅ **SOLUCIÓN: GitHub Flow (Simple y Efectivo)**

### **Flujo Recomendado desde AHORA:**

```
main/master (rama principal)
    ↓
  Todo el código funcional y probado
    ↓
feature/nombre-feature
    ↓
  Desarrollo de nueva feature
    ↓
Pull Request
    ↓
Revisión + Merge a master
```

---

## 🎯 **Reglas del Nuevo Flujo**

### **1. Master = Sagrado** 🛡️

```bash
❌ NUNCA hacer commit directo a master
❌ NUNCA hacer push directo a master
✅ SOLO merge vía Pull Request
```

### **2. Cada Feature = Una Rama** 🌿

```bash
# Siempre empezar desde master actualizado
git checkout master
git pull origin master

# Crear rama para la feature
git checkout -b feature/nombre-descriptivo

# Ejemplos:
git checkout -b feature/quiescence-search
git checkout -b fix/promotion-bug
git checkout -b docs/update-readme
```

### **3. Trabajo en la Rama** 💻

```bash
# Hacer cambios
# ...

# Commits frecuentes
git add .
git commit -m "feat: implementar X"
git commit -m "test: agregar tests para X"
git commit -m "docs: documentar X"
```

### **4. Push de la Rama** ⬆️

```bash
# Subir rama a GitHub
git push origin feature/nombre-descriptivo
```

### **5. Crear Pull Request** 📝

**En GitHub:**
1. Ir al repositorio
2. Verás "Compare & pull request"
3. Llenar descripción:
   ```markdown
   ## ¿Qué hace este PR?
   - Implementa X
   - Arregla Y
   
   ## Testing
   - ✅ Tests unitarios pasando
   - ✅ Probado manualmente
   
   ## Screenshots (si aplica)
   ```
4. Crear PR

### **6. Revisión y Merge** ✔️

**Revisar:**
- ✅ Tests pasan
- ✅ Código limpio
- ✅ Sin errores de linting
- ✅ Documentación actualizada

**Merge:**
- Usar "Squash and merge" o "Merge commit"
- Escribir mensaje descriptivo

### **7. Limpiar** 🧹

```bash
# Después del merge
git checkout master
git pull origin master

# Borrar rama local
git branch -d feature/nombre-descriptivo

# Borrar rama remota (opcional, GitHub puede hacerlo auto)
git push origin --delete feature/nombre-descriptivo
```

---

## 📋 **Comandos del Día a Día**

### **Iniciar nueva feature:**
```bash
git checkout master
git pull origin master
git checkout -b feature/mi-nueva-feature
```

### **Trabajar:**
```bash
# Hacer cambios...
git add .
git commit -m "feat: descripción"
```

### **Subir y crear PR:**
```bash
git push origin feature/mi-nueva-feature
# Ir a GitHub → Crear PR
```

### **Después del merge:**
```bash
git checkout master
git pull origin master
git branch -d feature/mi-nueva-feature
```

---

## 🛠️ **Configuración Recomendada**

### **1. Proteger Master en GitHub**

**Ir a GitHub:**
1. Settings → Branches
2. Add rule para `master`
3. Configurar:
   - ✅ Require pull request reviews
   - ✅ Require status checks (tests)
   - ✅ Require branches to be up to date
   - ✅ Include administrators

**Resultado:** Imposible push directo a master

### **2. Alias útiles de Git**

```bash
# Agregar a ~/.gitconfig
[alias]
  co = checkout
  br = branch
  ci = commit
  st = status
  new = checkout -b
  clean-branches = !git branch --merged | grep -v '\\*\\|master\\|main' | xargs -n 1 git branch -d
```

**Uso:**
```bash
git new feature/mi-feature  # Crear nueva rama
git clean-branches          # Limpiar ramas mergeadas
```

---

## 🔄 **Flujo Completo - Ejemplo**

### **Escenario: Implementar Quiescence Search**

```bash
# 1. Empezar desde master limpio
git checkout master
git pull origin master

# 2. Crear rama
git checkout -b feature/quiescence-search

# 3. Hacer cambios
# ... editar engine.py ...

# 4. Commits
git add chess-engine/engine.py
git commit -m "feat(engine): implementar quiescence search básico"

# ... hacer tests ...
git add chess-engine/tests/
git commit -m "test: agregar tests para quiescence search"

# ... documentar ...
git add docs/
git commit -m "docs: documentar quiescence search"

# 5. Push
git push origin feature/quiescence-search

# 6. En GitHub: Crear PR
#    Título: "feat: Implementar Quiescence Search"
#    Descripción: Detallada con ejemplos

# 7. Revisar PR (solo o con equipo)
#    - Ver tests en CI/CD
#    - Revisar código
#    - Aprobar

# 8. Merge PR en GitHub

# 9. Limpiar localmente
git checkout master
git pull origin master
git branch -d feature/quiescence-search

# ✅ Listo para siguiente feature!
```

---

## 🚨 **Errores Comunes a EVITAR**

### ❌ **Desarrollar en master**
```bash
git checkout master
git commit ...  # ¡NO HACER ESTO!
```

### ❌ **PRs gigantes**
```bash
# PR con 50 archivos y 5000 líneas
# Difícil de revisar, propenso a errores
```
**Mejor:** Dividir en PRs pequeños

### ❌ **No actualizar antes de crear rama**
```bash
git checkout -b feature/nueva  # Sin pull primero
# Rama puede estar desactualizada
```

### ❌ **Commit messages vagos**
```bash
git commit -m "fix"        # ¿Qué arregla?
git commit -m "changes"    # ¿Qué cambios?
git commit -m "wip"        # Work in progress (no informativo)
```

---

## 📊 **Ventajas de Este Flujo**

### **1. Seguridad** 🛡️
- Master siempre estable
- Fácil revertir si algo falla

### **2. Revisión de Código** 👀
- Otro par de ojos revisa
- Captura bugs antes de merge

### **3. Historial Limpio** 📜
- Commits organizados por feature
- Fácil entender qué se hizo cuándo

### **4. Trabajo en Paralelo** 🔄
- Múltiples features simultáneas
- Sin conflictos entre features

### **5. CI/CD** 🤖
- Tests automáticos en cada PR
- Deploy automático después de merge

---

## 🎓 **Mensajes de Commit - Convenciones**

### **Formato:**
```
tipo(alcance): descripción corta

Descripción larga (opcional)
```

### **Tipos:**
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Documentación
- `style`: Formato (no afecta código)
- `refactor`: Refactorización
- `test`: Tests
- `chore`: Mantenimiento

### **Ejemplos:**
```bash
feat(engine): implementar transposition table
fix(bot): corregir cálculo de ELO en nivel 1600
docs(readme): actualizar instrucciones de instalación
test(engine): agregar tests para move ordering
refactor(api): simplificar lógica de validación
```

---

## 🔮 **Limpieza de Ramas Viejas** (Opcional)

Si quieres limpiar las ramas obsoletas:

```bash
# Ver todas las ramas
git branch -a

# Borrar ramas locales mergeadas
git branch --merged | grep -v "\\*\\|master" | xargs -n 1 git branch -d

# Borrar ramas remotas obsoletas
git push origin --delete feature/vieja-rama
```

---

## 📝 **Checklist Pre-PR**

Antes de crear un PR, verifica:

- [ ] ✅ Tests pasan (`npm test`, `pytest`)
- [ ] ✅ No hay errores de linting
- [ ] ✅ Código documentado
- [ ] ✅ README actualizado (si aplica)
- [ ] ✅ CHANGELOG actualizado (si aplica)
- [ ] ✅ Commits con mensajes descriptivos
- [ ] ✅ Branch actualizado con master

---

## 🎯 **RESUMEN: Desde AHORA**

```
✅ Crear rama para cada feature/fix
✅ Trabajar en la rama
✅ Commits frecuentes y descriptivos
✅ Push de la rama
✅ Pull Request en GitHub
✅ Revisión (aunque seas tú mismo)
✅ Merge a master
✅ Limpiar rama

❌ NUNCA commit directo a master
❌ NUNCA push directo a master
```

---

## 🚀 **Empezar HOY**

La próxima vez que trabajes en el proyecto:

```bash
# 1. Actualizar master
git checkout master
git pull origin master

# 2. Crear rama para tu trabajo
git checkout -b feature/lo-que-hagas

# 3. Trabajar, commitear, push
# ...

# 4. PR en GitHub

# ✅ ¡Flujo correcto!
```

---

**¡No más desarrollo en master!** 🎉

