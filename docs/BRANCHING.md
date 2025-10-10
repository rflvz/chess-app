# 🌳 Estrategia de Branching - Chess App

Esta guía define la estrategia de branching Git y el workflow para el desarrollo del proyecto.

---

## 📊 Estrategia: Git Flow Simplificado

Usamos una versión simplificada de Git Flow optimizada para desarrollo con agentes especializados.

### Diagrama de Ramas

```
main (producción)
  ↑
  └── develop (integración)
        ↑
        ├── feature/chess-engine      (Agente 1)
        ├── feature/backend-api        (Agente 2)
        └── feature/frontend-ui        (Agente 3)
```

---

## 🎯 Ramas Principales

### `main`
- **Propósito:** Código en producción
- **Protección:** ✅ Protegida (requiere PR + review)
- **Merges desde:** `develop` únicamente
- **Tags:** Versiones de release (v1.0.0, v1.1.0, etc.)
- **Estado:** Siempre funcional y desplegable

### `develop`
- **Propósito:** Rama de integración de features
- **Protección:** ⚠️ Recomendado PR (opcional)
- **Merges desde:** Ramas `feature/*`
- **Merges hacia:** `main` (cuando está listo para release)
- **Estado:** Debe estar funcional, pero puede tener WIP

---

## 🚀 Ramas de Feature por Agente

### `feature/chess-engine` (Agente 1 - Python)
**Responsable:** Chess Engine Specialist

**Contenido:**
- Motor de ajedrez Python
- Algoritmo Minimax + Alpha-Beta
- Bot calibrado a 400 ELO
- API Flask

**Lifecycle:**
1. Checkout desde `develop`
2. Desarrollo completo del motor
3. Tests pasando
4. PR → `develop`
5. Merge y delete

### `feature/backend-api` (Agente 2 - TypeScript/Node.js)
**Responsable:** Backend Developer

**Contenido:**
- API REST con Express
- WebSocket con Socket.IO
- Integración con Python Engine
- Gestión de estado de partidas

**Lifecycle:**
1. Checkout desde `develop`
2. Desarrollo completo del backend
3. Tests pasando
4. PR → `develop`
5. Merge y delete

### `feature/frontend-ui` (Agente 3 - React/TypeScript)
**Responsable:** Frontend Developer

**Contenido:**
- UI con React + TypeScript
- Tablero interactivo (react-chessboard)
- Integración con backend
- Estado global y WebSocket

**Lifecycle:**
1. Checkout desde `develop`
2. Desarrollo completo del frontend
3. Tests pasando
4. PR → `develop`
5. Merge y delete

---

## 📝 Convenciones de Commits

Seguimos el estándar **Conventional Commits**:

### Formato
```
<tipo>(<scope>): <descripción>

[cuerpo opcional]

[footer opcional]
```

### Tipos de Commit

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| `feat` | Nueva funcionalidad | `feat(engine): implementar algoritmo Minimax` |
| `fix` | Corrección de bug | `fix(api): corregir validación de FEN` |
| `docs` | Cambios en documentación | `docs(readme): actualizar instrucciones` |
| `style` | Formateo, linting | `style(backend): aplicar prettier` |
| `refactor` | Refactorización | `refactor(bot): optimizar evaluación` |
| `test` | Agregar/modificar tests | `test(engine): agregar tests de Minimax` |
| `chore` | Tareas de mantenimiento | `chore(deps): actualizar dependencias` |
| `perf` | Mejora de performance | `perf(engine): optimizar búsqueda` |

### Scopes por Agente

**Agente 1 (Chess Engine):**
- `engine`, `bot`, `evaluator`, `api-python`

**Agente 2 (Backend):**
- `api`, `websocket`, `services`, `controllers`, `routes`

**Agente 3 (Frontend):**
- `ui`, `components`, `hooks`, `services-client`, `state`

### Ejemplos de Commits

```bash
# Agente 1
feat(engine): implementar poda Alpha-Beta
test(bot): agregar tests para evaluación de posiciones
fix(api): corregir manejo de errores en /get-move

# Agente 2
feat(websocket): configurar Socket.IO para partidas en vivo
refactor(services): extraer lógica de integración con Python
test(api): agregar tests de integración

# Agente 3
feat(components): crear componente ChessBoard interactivo
style(ui): aplicar diseño responsive con Tailwind
fix(hooks): corregir reconexión de WebSocket
```

---

## 🔄 Workflow Completo por Agente

### Agente 1: Chess Engine (Python)

#### 1. Setup Inicial
```bash
# Crear y checkout rama de feature
git checkout develop
git pull origin develop
git checkout -b feature/chess-engine
git push -u origin feature/chess-engine
```

#### 2. Desarrollo
```bash
# Trabajar en el código
cd chess-engine

# Commits frecuentes
git add .
git commit -m "feat(engine): implementar estructura base del motor"
git push origin feature/chess-engine

git add .
git commit -m "feat(bot): agregar algoritmo Minimax profundidad 2"
git push origin feature/chess-engine

git add .
git commit -m "feat(evaluator): implementar función de evaluación material"
git push origin feature/chess-engine

git add .
git commit -m "test(engine): agregar tests unitarios"
git push origin feature/chess-engine

git add .
git commit -m "feat(api): crear endpoint /get-move con Flask"
git push origin feature/chess-engine
```

#### 3. Pull Request
```bash
# En GitHub: Crear PR
# feature/chess-engine → develop

# Título: "feat: implementar Chess Engine con bot 400 ELO"
# Descripción: Detallar implementación
```

#### 4. Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/chess-engine
```

---

### Agente 2: Backend API (TypeScript/Node.js)

#### 1. Setup Inicial
```bash
git checkout develop
git pull origin develop
git checkout -b feature/backend-api
git push -u origin feature/backend-api
```

#### 2. Desarrollo
```bash
cd backend

# Commits por funcionalidad
git add .
git commit -m "feat(api): configurar Express y estructura base"
git push origin feature/backend-api

git add .
git commit -m "feat(services): implementar cliente HTTP para Python engine"
git push origin feature/backend-api

git add .
git commit -m "feat(websocket): configurar Socket.IO"
git push origin feature/backend-api

git add .
git commit -m "feat(controllers): agregar gestión de partidas"
git push origin feature/backend-api

git add .
git commit -m "test(integration): agregar tests de integración con Python"
git push origin feature/backend-api
```

#### 3. Pull Request
```bash
# En GitHub: Crear PR
# feature/backend-api → develop

# Título: "feat: implementar Backend API con integración Python"
```

#### 4. Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/backend-api
```

---

### Agente 3: Frontend UI (React/TypeScript)

#### 1. Setup Inicial
```bash
git checkout develop
git pull origin develop
git checkout -b feature/frontend-ui
git push -u origin feature/frontend-ui
```

#### 2. Desarrollo
```bash
cd frontend

# Commits por componente
git add .
git commit -m "feat(components): crear componente ChessBoard"
git push origin feature/frontend-ui

git add .
git commit -m "feat(hooks): implementar useChessGame hook"
git push origin feature/frontend-ui

git add .
git commit -m "feat(services): agregar cliente API REST"
git push origin feature/frontend-ui

git add .
git commit -m "feat(state): configurar Zustand store"
git push origin feature/frontend-ui

git add .
git commit -m "style(ui): aplicar diseño responsive"
git push origin feature/frontend-ui

git add .
git commit -m "test(components): agregar tests con React Testing Library"
git push origin feature/frontend-ui
```

#### 3. Pull Request
```bash
# En GitHub: Crear PR
# feature/frontend-ui → develop

# Título: "feat: implementar Frontend UI con tablero interactivo"
```

#### 4. Después del Merge
```bash
git checkout develop
git pull origin develop
git branch -d feature/frontend-ui
```

---

## 🔀 Integración y Release

### Integrar Features en Develop

```bash
# Orden recomendado:
1. feature/chess-engine → develop
2. feature/backend-api → develop  
3. feature/frontend-ui → develop

# Probar integración completa en develop
# Verificar que todo funciona end-to-end
```

### Release a Main

```bash
# Cuando develop está estable y listo
git checkout main
git pull origin main
git merge develop
git tag -a v1.0.0 -m "Release v1.0.0: MVP con bot 400 ELO"
git push origin main --tags
```

---

## 🛡️ Protección de Ramas

### Configuración Recomendada en GitHub

**Rama `main`:**
- ✅ Require pull request reviews (1 aprobación mínimo)
- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date
- ✅ Include administrators
- ❌ Allow force pushes: No
- ❌ Allow deletions: No

**Rama `develop`:**
- ⚠️ Require pull request reviews (opcional)
- ✅ Require status checks to pass
- ✅ Allow rebase merges
- ❌ Allow force pushes: No

---

## 🚨 Situaciones Especiales

### Hotfix en Producción

Si hay un bug crítico en `main`:

```bash
# Crear rama hotfix
git checkout main
git checkout -b hotfix/critical-bug-name
# Fix el bug
git commit -m "fix(critical): descripción del fix"
git push origin hotfix/critical-bug-name

# PR a main
# hotfix/critical-bug-name → main

# Después del merge, llevar fix a develop
git checkout develop
git merge main
git push origin develop
```

### Conflictos en Merge

```bash
# Actualizar tu rama con develop
git checkout feature/tu-rama
git fetch origin
git merge origin/develop

# Resolver conflictos
# Editar archivos conflictivos
git add .
git commit -m "merge: resolver conflictos con develop"
git push origin feature/tu-rama
```

---

## 📊 Comandos Git Útiles

### Ver Estado de Ramas
```bash
# Ver todas las ramas
git branch -a

# Ver ramas remotas
git branch -r

# Ver última commit de cada rama
git branch -v
```

### Limpieza de Ramas
```bash
# Eliminar rama local
git branch -d feature/nombre-rama

# Eliminar rama remota
git push origin --delete feature/nombre-rama

# Limpiar referencias obsoletas
git fetch --prune
```

### Ver Historial
```bash
# Log resumido
git log --oneline --graph --all

# Log de una rama específica
git log origin/develop --oneline

# Comparar ramas
git diff develop..feature/tu-rama
```

---

## ✅ Checklist de PR

Antes de crear un Pull Request, verifica:

- [ ] ✅ Código compila sin errores
- [ ] ✅ Tests pasan (npm test / pytest)
- [ ] ✅ Linter sin warnings
- [ ] ✅ Documentación actualizada
- [ ] ✅ Commits siguen convenciones
- [ ] ✅ No hay console.logs ni debuggers
- [ ] ✅ Variables de entorno documentadas
- [ ] ✅ README actualizado si es necesario
- [ ] ✅ Sin conflictos con rama destino

---

## 🎯 Resumen por Agente

| Agente | Rama | Scope Commits | PR hacia |
|--------|------|---------------|----------|
| Agente 1 | `feature/chess-engine` | `engine`, `bot`, `evaluator` | `develop` |
| Agente 2 | `feature/backend-api` | `api`, `websocket`, `services` | `develop` |
| Agente 3 | `feature/frontend-ui` | `ui`, `components`, `hooks` | `develop` |

---

## 📚 Referencias

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [GitHub Flow](https://guides.github.com/introduction/flow/)

---

**Última actualización:** 2025-10-10

