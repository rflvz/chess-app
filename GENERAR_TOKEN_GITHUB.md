# 🔑 Generar Token de GitHub con Permisos Correctos

## ⚠️ Problema Detectado

El token actual **solo tiene permisos de lectura**, necesitas uno con permisos de **escritura**.

---

## 🚀 Pasos para Generar el Token Correcto

### 1. Ir a GitHub Token Settings
```
https://github.com/settings/tokens/new
```

### 2. Configurar el Token

**Nombre del token:**
```
Chess App Push - Full Access
```

**Expiration:**
- Selecciona: `30 days` o `No expiration` (según prefieras)

**Scopes IMPORTANTES - Marca estos:**
- ✅ **repo** (marcar TODO, incluyendo):
  - ✅ repo:status
  - ✅ repo_deployment
  - ✅ public_repo
  - ✅ repo:invite
  - ✅ security_events

### 3. Generar y Copiar

1. Click en **"Generate token"**
2. **COPIAR el token** (empieza con `ghp_...`)
3. Guardarlo en un lugar seguro (solo se muestra una vez)

---

## 🔧 Usar el Nuevo Token

### Opción A: Directo en el comando (una sola vez)

```bash
cd /root/chess-app

# Push master
git push https://TU_USUARIO:TU_NUEVO_TOKEN@github.com/rflvz/chess-app.git master

# Push develop
git push https://TU_USUARIO:TU_NUEVO_TOKEN@github.com/rflvz/chess-app.git develop

# Push feature/backend-api
git push https://TU_USUARIO:TU_NUEVO_TOKEN@github.com/rflvz/chess-app.git feature/backend-api --force-with-lease
```

### Opción B: Guardar en credenciales (recomendado)

```bash
cd /root/chess-app

# Guardar credenciales
echo "https://rflvz:TU_NUEVO_TOKEN@github.com" > ~/.git-credentials
chmod 600 ~/.git-credentials

# Ahora hacer push normal
git push origin master
git push origin develop
git push origin feature/backend-api --force-with-lease
```

---

## ✅ Después del Push Exitoso

1. **Verificar en GitHub:**
   - https://github.com/rflvz/chess-app/commits/master
   - Deberías ver el commit: `4b407b0 - docs: agregar archivo LEER_PRIMERO`

2. **Limpiar credenciales (opcional pero recomendado):**
   ```bash
   rm ~/.git-credentials
   ```

3. **Continuar con el proyecto:**
   - Ver: `LEER_PRIMERO.md`
   - Siguiente paso: Frontend (Agente 3)

---

## 🔍 Verificar que el Token Tenga los Permisos Correctos

Después de generar el nuevo token, prueba:

```bash
# Esto debe funcionar sin errores
git ls-remote https://rflvz:TU_NUEVO_TOKEN@github.com/rflvz/chess-app.git
```

Si da **403 error**: El token NO tiene scope `repo` completo
Si lista las ramas: El token es correcto ✅

---

## 📋 Resumen de lo que se va a Pushear

**3 ramas con correcciones:**

**master (11 commits adelante):**
- `4b407b0` - docs: LEER_PRIMERO
- `83cf294` - docs: estado proyecto y quick start
- `f1a4f45` - docs: roadmap actualizado
- `b09c71e` - tests recuperados
- `596bed8` - backend recuperado (1,778 líneas)
- ... y más

**develop (11 commits):** Mismo que master

**feature/backend-api (17 commits):** Incluye todo el backend completo

---

## ❓ Alternativa: Hacer Push desde tu Máquina Local

Si prefieres, también puedes:

1. Clonar el repo en tu máquina local
2. Agregar el remote de este servidor como "upstream"
3. Hacer pull de los cambios
4. Hacer push desde tu máquina con tus credenciales

```bash
# En tu máquina local
git clone https://github.com/rflvz/chess-app.git
cd chess-app
git remote add server ssh://root@TU_SERVIDOR/root/chess-app
git fetch server
git checkout master
git merge server/master
git push origin master
```

---

**Token actual detectado:** Solo lectura ❌  
**Token necesario:** Scope `repo` completo ✅

