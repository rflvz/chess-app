# 🚀 Instrucciones para Subir a GitHub

## Estado Actual
✅ Repositorio Git inicializado localmente  
✅ Commit inicial realizado  
✅ Estructura completa del proyecto lista  

## Opción 1: Usando GitHub CLI (Recomendado)

### Paso 1: Autenticar con GitHub
```powershell
gh auth login
```
Selecciona:
- GitHub.com
- HTTPS
- Login with a web browser (y sigue las instrucciones)

### Paso 2: Crear repositorio y hacer push
```powershell
gh repo create chess-app --public --source=. --description "Aplicación de ajedrez con bot 400 ELO - Arquitectura híbrida Python + TypeScript + React" --push
```

## Opción 2: Manual desde GitHub Web

### Paso 1: Crear repositorio en GitHub.com
1. Ve a https://github.com/new
2. Nombre del repositorio: `chess-app`
3. Descripción: `Aplicación de ajedrez con bot 400 ELO - Arquitectura híbrida Python + TypeScript + React`
4. Selecciona **Público** o **Privado**
5. **NO** inicialices con README, .gitignore o licencia (ya los tenemos)
6. Haz clic en **Create repository**

### Paso 2: Conectar repositorio local con GitHub
Copia y ejecuta los comandos que GitHub te muestra, o usa estos:

```powershell
# Agregar remote (reemplaza TU-USUARIO con tu nombre de usuario de GitHub)
git remote add origin https://github.com/TU-USUARIO/chess-app.git

# Renombrar rama a main (opcional, si prefieres main en vez de master)
git branch -M main

# Hacer push
git push -u origin main
```

Si usas master (rama actual):
```powershell
git remote add origin https://github.com/TU-USUARIO/chess-app.git
git push -u origin master
```

## Opción 3: Con SSH (Si ya tienes SSH configurado)

```powershell
git remote add origin git@github.com:TU-USUARIO/chess-app.git
git branch -M main
git push -u origin main
```

## Verificar el Push

Una vez subido, verifica en tu navegador:
```
https://github.com/TU-USUARIO/chess-app
```

Deberías ver:
- ✅ 28 archivos
- ✅ README.md principal
- ✅ Carpetas: chess-engine, backend, frontend, docs, scripts
- ✅ Documentación completa

## Actualizar README con Link del Repo

Después del push, edita el README.md y agrega al inicio:

```markdown
**🔗 Repositorio:** https://github.com/TU-USUARIO/chess-app
```

Y haz commit:
```powershell
git add README.md
git commit -m "docs: agregar link del repositorio"
git push
```

## Siguiente Paso

Una vez el repositorio esté en GitHub, puedes empezar con el desarrollo siguiendo:

1. **Revisar**: `docs/AGENTS.md` - Configuración de agentes
2. **Seguir**: `docs/WORKFLOW.md` - Flujo de trabajo
3. **Empezar con**: Agente 1 (Chess Engine Python)

---

**Nota:** El proyecto está 100% listo para desarrollo. Solo falta subirlo a GitHub.

