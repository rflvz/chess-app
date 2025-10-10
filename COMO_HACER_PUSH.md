# 📤 Cómo Hacer Push a GitHub

Tienes **3 opciones** para hacer push de los cambios:

---

## ✅ Opción 1: Script Automático (Recomendado)

```bash
cd /root/chess-app
./push-changes.sh
```

Se te pedirá usuario y contraseña/token de GitHub **una sola vez**.

---

## ✅ Opción 2: Con Token de GitHub (Más Seguro)

### Paso 1: Crear Token en GitHub
1. Ir a: https://github.com/settings/tokens
2. Click en "Generate new token" → "Generate new token (classic)"
3. Dar nombre: "Chess App Push"
4. Seleccionar scope: `repo` (full control)
5. Click "Generate token"
6. **Copiar el token** (empieza con `ghp_...`)

### Paso 2: Configurar Token
```bash
cd /root/chess-app

# Configurar el token en la URL del remote
git remote set-url origin https://ghp_TU_TOKEN_AQUI@github.com/rflvz/chess-app.git

# Hacer push
./push-changes.sh
```

### Paso 3: Limpiar después (opcional)
```bash
# Volver a URL sin token
git remote set-url origin https://github.com/rflvz/chess-app.git
```

---

## ✅ Opción 3: Push Manual Rama por Rama

```bash
cd /root/chess-app

# Push master
git checkout master
git push origin master

# Push develop
git checkout develop
git push origin develop

# Push feature/backend-api
git checkout feature/backend-api
git push origin feature/backend-api --force-with-lease

# Volver a master
git checkout master
```

---

## 🔐 Autenticación con GitHub

GitHub requiere uno de estos métodos:

### Token de Acceso Personal (PAT)
- Usuario: `rflvz` o tu username
- Password: Tu token (empieza con `ghp_...`)

### Contraseña de GitHub (si está habilitada)
- Usuario: `rflvz`
- Password: Tu contraseña de GitHub

---

## ❓ Troubleshooting

### Error: "Authentication failed"
**Solución:** Usa un token de GitHub (Opción 2)

### Error: "Could not read from remote repository"
**Solución:** Verifica que tengas permisos en el repo:
```bash
git remote -v
# Debe mostrar: https://github.com/rflvz/chess-app.git
```

### Error: "failed to push some refs"
**Solución:** Alguien hizo cambios en GitHub. Hacer pull primero:
```bash
git pull origin master --rebase
git push origin master
```

---

## ✅ Verificar Push Exitoso

Después del push, verifica en:
- **GitHub:** https://github.com/rflvz/chess-app
- **Commits:** https://github.com/rflvz/chess-app/commits/master

Deberías ver:
- `4b407b0` - docs: agregar archivo LEER_PRIMERO
- `83cf294` - docs: agregar estado del proyecto
- `f1a4f45` - docs(readme): actualizar roadmap
- `b09c71e` - Reapply "Testing agent add"
- `596bed8` - fix(backend): recuperar código del backend

---

## 📊 Estado Actual

**Ramas locales adelante de origin:**
- `master`: 11 commits
- `develop`: 11 commits
- `feature/backend-api`: 17 commits

**Archivos modificados:**
- Backend recuperado: 1,778 líneas
- Tests recuperados: 590 líneas
- Documentación: 3 archivos nuevos

---

## 🚀 Después del Push

1. Verifica en GitHub que todo esté correcto
2. Elimina el archivo con credenciales (si usaste opción 2):
   ```bash
   git remote set-url origin https://github.com/rflvz/chess-app.git
   ```
3. Continúa con el desarrollo del Frontend (Agente 3)

---

**¿Problemas?** Lee: `LEER_PRIMERO.md` → `ESTADO_PROYECTO.md`

