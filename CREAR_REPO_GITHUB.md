# 🚀 Crear Repositorio en GitHub - Pasos Finales

## Estado Actual
✅ Todo el código está listo y commiteado localmente  
✅ 4 commits realizados  
⏳ Falta: Subir a GitHub  

---

## Opción 1: GitHub CLI (Requiere autenticación)

### Paso 1: Autenticar (en tu terminal)
```powershell
gh auth login
```

**Selecciona:**
1. `GitHub.com`
2. `HTTPS`
3. `Yes` (para autenticar Git)
4. `Login with a web browser`
5. Copia el código que te muestra
6. Presiona Enter para abrir el navegador
7. Pega el código en GitHub
8. Autoriza GitHub CLI

### Paso 2: Crear repositorio y hacer push
```powershell
gh repo create chess-app --public --source=. --description "Aplicación de ajedrez con bot 400 ELO - Arquitectura híbrida Python + TypeScript + React" --push
```

---

## Opción 2: Manual desde GitHub.com (MÁS RÁPIDO)

### Paso 1: Crear repositorio en GitHub
1. Ve a: **https://github.com/new**
2. **Repository name:** `chess-app`
3. **Description:** `Aplicación de ajedrez con bot 400 ELO - Arquitectura híbrida Python + TypeScript + React`
4. Selecciona **Public** ✅
5. **NO marques:** README, .gitignore, license (ya los tenemos)
6. Click en **"Create repository"**

### Paso 2: Conectar y hacer push (copia estos comandos)

GitHub te mostrará comandos, pero usa estos (ya tenemos commits):

```powershell
# Agregar remote (reemplaza TU-USUARIO con tu nombre de usuario)
git remote add origin https://github.com/TU-USUARIO/chess-app.git

# Verificar que se agregó
git remote -v

# Hacer push
git push -u origin master
```

**Ejemplo si tu usuario es "juanperez":**
```powershell
git remote add origin https://github.com/juanperez/chess-app.git
git push -u origin master
```

---

## Opción 3: Con Token Personal (Si falla la web)

### Crear token
1. Ve a: **https://github.com/settings/tokens/new**
2. Nombre: `chess-app-token`
3. Expiration: `90 days`
4. Scopes: Marca `repo` (todos los sub-scopes)
5. Click **"Generate token"**
6. **COPIA EL TOKEN** (solo se muestra una vez)

### Usar token
```powershell
# Agregar remote con token
git remote add origin https://TU-TOKEN@github.com/TU-USUARIO/chess-app.git

# Push
git push -u origin master
```

---

## Verificación

Después del push exitoso, visita:
```
https://github.com/TU-USUARIO/chess-app
```

Deberías ver:
- ✅ README.md renderizado
- ✅ 4 commits
- ✅ Carpetas: backend, frontend, chess-engine, docs, scripts
- ✅ 30+ archivos

---

## Actualizar README (Opcional)

Una vez subido, puedes agregar el link al README:

```powershell
# Editar README.md y agregar al inicio:
# 🔗 **Repositorio:** https://github.com/TU-USUARIO/chess-app

git add README.md
git commit -m "docs: agregar link del repositorio"
git push
```

---

## ¿Problemas?

### Error: "remote origin already exists"
```powershell
git remote remove origin
# Luego vuelve a agregar el remote
```

### Error: "authentication failed"
- Verifica tu usuario de GitHub
- Usa token personal (Opción 3)

### Error: "connection refused"
- Verifica tu conexión a internet
- Intenta con HTTPS en vez de SSH

---

## 🎉 Una vez subido a GitHub

El proyecto estará listo para:
1. Clonar en otros equipos
2. Colaboración
3. **Empezar desarrollo con los agentes**

Revisa `docs/WORKFLOW.md` para iniciar con el Agente 1 (Chess Engine Python).

---

**¿Qué opción prefieres?**
- **Opción 2 (Manual)** es la más rápida si no quieres lidiar con gh auth
- **Opción 1 (gh CLI)** es más elegante una vez autenticado

