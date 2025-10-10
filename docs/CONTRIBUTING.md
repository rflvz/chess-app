# 🤝 Guía de Contribución - Chess App

¡Gracias por tu interés en contribuir a Chess App! Esta guía te ayudará a empezar.

---

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [¿Cómo Contribuir?](#cómo-contribuir)
- [Configuración del Entorno](#configuración-del-entorno)
- [Estándares de Código](#estándares-de-código)
- [Proceso de Pull Request](#proceso-de-pull-request)
- [Code Review Guidelines](#code-review-guidelines)
- [Reportar Bugs](#reportar-bugs)
- [Solicitar Features](#solicitar-features)

---

## 📜 Código de Conducta

### Nuestros Valores

- **Respeto:** Tratar a todos con respeto y consideración
- **Colaboración:** Trabajar juntos para mejorar el proyecto
- **Calidad:** Mantener altos estándares de código
- **Aprendizaje:** Compartir conocimiento y aprender de otros

### Comportamiento Esperado

✅ Ser respetuoso y constructivo en comentarios  
✅ Aceptar críticas constructivas  
✅ Enfocarse en lo mejor para el proyecto  
✅ Mostrar empatía hacia otros contribuidores  

❌ No usar lenguaje ofensivo o discriminatorio  
❌ No realizar ataques personales  
❌ No publicar información privada de otros  

---

## 🚀 ¿Cómo Contribuir?

### Tipos de Contribuciones

1. **Reportar Bugs** - Encuentra y reporta problemas
2. **Solicitar Features** - Sugiere nuevas funcionalidades
3. **Escribir Código** - Implementa features o fixes
4. **Mejorar Documentación** - Actualiza README, docs, comentarios
5. **Revisar PRs** - Ayuda revisando Pull Requests

### Primeros Pasos

1. **Fork** el repositorio
2. **Clone** tu fork: `git clone https://github.com/TU-USUARIO/chess-app.git`
3. **Configura** el upstream: `git remote add upstream https://github.com/rflvz/chess-app.git`
4. Lee **`docs/BRANCHING.md`** para entender el workflow
5. Lee **`docs/AGENTS.md`** si trabajarás en un área específica

---

## ⚙️ Configuración del Entorno

### Prerequisitos

- **Python** 3.10+
- **Node.js** 18+
- **Git** 2.x
- **Editor:** VS Code, Cursor, o tu preferido

### Instalación

#### 1. Chess Engine (Python)
```bash
cd chess-engine
python -m venv venv
.\venv\Scripts\Activate.ps1  # Windows
# source venv/bin/activate    # Linux/Mac
pip install -r requirements.txt
```

#### 2. Backend (Node.js)
```bash
cd backend
npm install
```

#### 3. Frontend (React)
```bash
cd frontend
npm install
```

### Verificar Instalación

```bash
# Python
cd chess-engine
pytest

# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

---

## 📝 Estándares de Código

### Python (Chess Engine)

#### Style Guide
- **PEP 8** para estilo
- **Type hints** en todas las funciones
- **Docstrings** en español para funciones públicas

#### Ejemplo
```python
def evaluar_posicion(tablero: chess.Board) -> float:
    """
    Evalúa la posición actual del tablero.
    
    Args:
        tablero: Instancia de chess.Board
        
    Returns:
        float: Evaluación de la posición (positivo = ventaja blancas)
    """
    if tablero.is_checkmate():
        return -9999 if tablero.turn else 9999
    
    # ... lógica de evaluación
    return puntuacion
```

#### Linting
```bash
cd chess-engine
# Formatear código
black .

# Linting
flake8 .

# Type checking
mypy .
```

---

### TypeScript (Backend & Frontend)

#### Style Guide
- **ESLint** + **Prettier** configurados
- **TypeScript strict mode**
- **Nombres descriptivos** en español para variables de negocio
- **Nombres técnicos** en inglés

#### Ejemplo Backend
```typescript
// backend/src/services/chessEngineClient.ts

interface BotMoveRequest {
  fen: string;
}

interface BotMoveResponse {
  move: string;
  evaluation: number;
}

/**
 * Obtiene el mejor movimiento del bot de ajedrez
 */
export async function getBotMove(fen: string): Promise<string> {
  try {
    const response = await axios.post<BotMoveResponse>(
      `${PYTHON_ENGINE_URL}/get-move`,
      { fen },
      { timeout: 5000 }
    );
    return response.data.move;
  } catch (error) {
    throw new ChessEngineError('Motor no disponible');
  }
}
```

#### Ejemplo Frontend
```typescript
// frontend/src/hooks/useChessGame.ts

export function useChessGame() {
  const [game, setGame] = useState(new Chess());
  const [fen, setFen] = useState(game.fen());

  const makeMove = useCallback((move: string) => {
    try {
      game.move(move);
      setFen(game.fen());
      return true;
    } catch {
      return false;
    }
  }, [game]);

  return { fen, makeMove };
}
```

#### Linting
```bash
# Backend
cd backend
npm run lint
npm run lint:fix

# Frontend
cd frontend
npm run lint
npm run lint:fix
```

---

### Commits

Seguir **Conventional Commits**. Ver detalles en `docs/BRANCHING.md`.

**Formato:**
```
<tipo>(<scope>): <descripción>

[cuerpo opcional]

[footer opcional]
```

**Ejemplos:**
```bash
feat(engine): implementar poda Alpha-Beta
fix(api): corregir timeout en llamada a Python
docs(readme): actualizar instrucciones de instalación
test(bot): agregar tests de evaluación
refactor(services): extraer lógica de integración
```

---

## 🔄 Proceso de Pull Request

### 1. Preparación

```bash
# Asegúrate de estar actualizado
git checkout develop
git pull upstream develop

# Crea tu rama
git checkout -b feature/nombre-descriptivo
```

### 2. Desarrollo

```bash
# Haz cambios
# Commits frecuentes y descriptivos
git add .
git commit -m "feat(scope): descripción"

# Push a tu fork
git push origin feature/nombre-descriptivo
```

### 3. Antes de Crear PR

**Checklist obligatorio:**

- [ ] ✅ Código compila sin errores
- [ ] ✅ Todos los tests pasan
- [ ] ✅ Linter sin warnings
- [ ] ✅ Documentación actualizada
- [ ] ✅ Commits siguen convenciones
- [ ] ✅ Sin console.logs/debuggers
- [ ] ✅ Branch actualizado con develop

```bash
# Actualizar con develop
git fetch upstream
git rebase upstream/develop

# Resolver conflictos si existen
# Ejecutar tests
npm test  # o pytest

# Push forzado (solo después de rebase)
git push origin feature/nombre-descriptivo --force-with-lease
```

### 4. Crear Pull Request

1. Ve a GitHub
2. Click en **"New Pull Request"**
3. Base: `develop` ← Compare: `feature/nombre-descriptivo`
4. Usa el template de PR
5. Asigna reviewers
6. Agrega labels apropiados

### 5. Después del Review

```bash
# Hacer cambios solicitados
git add .
git commit -m "fix: aplicar sugerencias de review"
git push origin feature/nombre-descriptivo

# NO hagas rebase después de crear el PR
# (a menos que haya conflictos con develop)
```

### 6. Después del Merge

```bash
# Actualizar tu develop local
git checkout develop
git pull upstream develop

# Eliminar rama local
git branch -d feature/nombre-descriptivo

# Eliminar rama remota (opcional)
git push origin --delete feature/nombre-descriptivo
```

---

## 👀 Code Review Guidelines

### Para Autores de PR

**Antes de pedir review:**
- ✅ Revisa tu propio código primero
- ✅ Verifica que todos los tests pasen
- ✅ Escribe descripción clara del PR
- ✅ Resalta cambios importantes
- ✅ Menciona issues relacionados

**Durante el review:**
- ✅ Responde a comentarios constructivamente
- ✅ Acepta sugerencias válidas
- ✅ Explica decisiones técnicas si es necesario
- ✅ Actualiza el PR según feedback

### Para Reviewers

**Qué revisar:**
- ✅ Funcionalidad: ¿Hace lo que debe hacer?
- ✅ Tests: ¿Tiene tests adecuados?
- ✅ Estilo: ¿Sigue las convenciones?
- ✅ Performance: ¿Hay problemas obvios?
- ✅ Seguridad: ¿Hay vulnerabilidades?
- ✅ Docs: ¿Está documentado?

**Cómo hacer reviews:**
- ✅ Sé constructivo y específico
- ✅ Sugiere alternativas si algo no está bien
- ✅ Reconoce el buen trabajo
- ✅ Pregunta si algo no está claro
- ❌ No seas condescendiente
- ❌ No hagas críticas personales

**Tipos de comentarios:**
- 🔴 **Must fix:** Debe corregirse antes de merge
- 🟡 **Suggestion:** Sugerencia opcional
- 💭 **Question:** Pregunta para entender mejor
- 👍 **Approval:** Comentario positivo

---

## 🐛 Reportar Bugs

### Antes de Reportar

1. **Busca** si el bug ya fue reportado
2. **Verifica** que sea reproducible
3. **Actualiza** a la última versión

### Crear Issue de Bug

Usa el template de **Bug Report**:

```markdown
## Descripción del Bug
Descripción clara y concisa del problema.

## Para Reproducir
Pasos para reproducir:
1. Ir a '...'
2. Hacer click en '...'
3. Scrollear hasta '...'
4. Ver error

## Comportamiento Esperado
Qué debería pasar.

## Screenshots
Si aplica, agrega screenshots.

## Entorno
- OS: [ej. Windows 11]
- Browser: [ej. Chrome 120]
- Versión: [ej. v1.0.0]

## Logs
```
Logs relevantes aquí
```

## Información Adicional
Contexto adicional sobre el problema.
```

---

## ✨ Solicitar Features

### Antes de Solicitar

1. **Busca** si ya fue solicitada
2. **Piensa** si es apropiada para el proyecto
3. **Considera** el alcance (MVP vs futuro)

### Crear Issue de Feature

Usa el template de **Feature Request**:

```markdown
## ¿La feature está relacionada a un problema?
Descripción clara del problema. Ej: "Siempre me frustra cuando [...]"

## Describe la solución que te gustaría
Descripción clara y concisa de lo que quieres que pase.

## Describe alternativas consideradas
Alternativas que consideraste.

## Contexto adicional
Cualquier contexto adicional sobre la feature.
```

---

## 🏷️ Labels del Proyecto

### Por Tipo
- `bug` 🐛 - Algo no funciona
- `feature` ✨ - Nueva funcionalidad
- `docs` 📚 - Documentación
- `enhancement` 💡 - Mejora de feature existente
- `refactor` 🔧 - Refactorización de código
- `performance` ⚡ - Optimización

### Por Agente
- `agent:chess-engine` 🐍 - Python / Motor
- `agent:backend` 🟢 - Backend / API
- `agent:frontend` ⚛️ - Frontend / UI

### Por Prioridad
- `priority:critical` 🔴 - Debe hacerse YA
- `priority:high` 🟠 - Importante, próxima iteración
- `priority:medium` 🟡 - Importante, pero puede esperar
- `priority:low` 🟢 - Nice to have

### Por Estado
- `status:blocked` 🚫 - Bloqueado por algo
- `status:in-progress` 🚧 - En desarrollo
- `status:needs-review` 👀 - Esperando review
- `help-wanted` 🙋 - Se busca contribuidor
- `good-first-issue` 🌱 - Bueno para principiantes

---

## 📞 Contacto y Soporte

### ¿Tienes Preguntas?

1. **Revisa la documentación:**
   - `README.md` - Información general
   - `docs/AGENTS.md` - Configuración de agentes
   - `docs/WORKFLOW.md` - Flujo de trabajo
   - `docs/ARCHITECTURE.md` - Arquitectura técnica

2. **Busca en Issues** - Quizá ya fue respondida

3. **Abre una Discussion** - Para preguntas generales

4. **Crea un Issue** - Solo para bugs o features

---

## 🙏 Agradecimientos

¡Gracias por contribuir a Chess App! Cada contribución, sin importar su tamaño, es valiosa para el proyecto.

### Contribuidores

Ver lista completa en [CONTRIBUTORS.md](CONTRIBUTORS.md) (próximamente)

---

## 📚 Recursos Útiles

- [Convencional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [Clean Code](https://github.com/ryanmcdermott/clean-code-javascript)
- [TypeScript Best Practices](https://github.com/labs42io/clean-code-typescript)
- [Python Best Practices](https://docs.python-guide.org/)

---

**Última actualización:** 2025-10-10

