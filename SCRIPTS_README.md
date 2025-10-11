# 🚀 Scripts de Gestión del Servidor

Este documento describe los scripts disponibles para gestionar el Chess App de forma fácil y rápida.

## 📋 Scripts Disponibles

### 1. `start-server.sh` - Iniciar Todo el Servidor

Script principal que inicia todos los servicios del Chess App en el orden correcto.

#### Características:

- ✅ Verifica dependencias (Python3, Node.js, npm, curl)
- ✅ Limpia puertos en uso antes de iniciar
- ✅ Inicia servicios en orden correcto:
  1. **Chess Engine** (Python/Flask - puerto 5000)
  2. **Backend** (Node.js/Express - puerto 3000)
  3. **Frontend** (React/Vite - puerto 5173/5174)
- ✅ Espera a que cada servicio esté listo antes de continuar
- ✅ Muestra logs en tiempo real
- ✅ Abre automáticamente el navegador
- ✅ Maneja Ctrl+C para detener todos los servicios de forma limpia

#### Uso:

```bash
# Desde el directorio raíz del proyecto
./start-server.sh
```

#### Output Esperado:

```
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║                    ♔ CHESS APP - SERVER STARTUP ♔                 ║
║                                                                    ║
║                     Iniciando Todos los Servicios                 ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 VERIFICANDO DEPENDENCIAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Python3 encontrado: Python 3.x.x
✅ Node.js encontrado: v20.x.x
✅ npm encontrado: 10.x.x
✅ curl encontrado

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🐍 INICIANDO CHESS ENGINE (Python)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ℹ️  Iniciando Chess Engine en puerto 5000...
✅ Chess Engine está listo!
✅ Chess Engine iniciado correctamente (PID: 12345)
ℹ️  Bot configurado a ~400 ELO

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 INICIANDO BACKEND (Node.js/TypeScript)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ℹ️  Compilando TypeScript...
ℹ️  Iniciando Backend en puerto 3000...
✅ Backend está listo!
✅ Backend iniciado correctamente (PID: 12346)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚛️  INICIANDO FRONTEND (React/Vite)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ℹ️  Iniciando Frontend...
✅ Frontend iniciado correctamente en puerto 5173 (PID: 12347)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 TODOS LOS SERVICIOS ESTÁN CORRIENDO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║                    ✅ SERVIDOR INICIADO                      ║
    ║                                                              ║
    ╠══════════════════════════════════════════════════════════════╣
    ║                                                              ║
    ║  🐍 Chess Engine:  http://localhost:5000                     ║
    ║     PID: 12345                                               ║
    ║     Log: /tmp/chess-engine.log                               ║
    ║                                                              ║
    ║  🟢 Backend:       http://localhost:3000                     ║
    ║     PID: 12346                                               ║
    ║     Log: /tmp/backend.log                                    ║
    ║                                                              ║
    ║  ⚛️  Frontend:      http://localhost:5173                     ║
    ║     PID: 12347                                               ║
    ║     Log: /tmp/frontend.log                                   ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
```

#### Logs:

Los logs de cada servicio se guardan en:
- Chess Engine: `/tmp/chess-engine.log`
- Backend: `/tmp/backend.log`
- Frontend: `/tmp/frontend.log`

Para ver logs en tiempo real:
```bash
tail -f /tmp/chess-engine.log
tail -f /tmp/backend.log
tail -f /tmp/frontend.log
```

#### Detener los Servicios:

Presiona **Ctrl+C** en la terminal donde corre el script, o usa el script de parada:

```bash
./stop-server.sh
```

---

### 2. `stop-server.sh` - Detener Todo el Servidor

Script para detener todos los servicios del Chess App de forma limpia.

#### Características:

- ✅ Detiene todos los servicios por puerto
- ✅ Limpia archivos de log
- ✅ Verifica que todos los procesos se hayan detenido

#### Uso:

```bash
# Desde el directorio raíz del proyecto
./stop-server.sh
```

#### Output Esperado:

```
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║                  🛑 CHESS APP - DETENER SERVIDOR 🛑                ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛑 DETENIENDO TODOS LOS SERVICIOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ℹ️  Deteniendo Chess Engine (Python) en puerto 5000...
✅ Chess Engine (Python) detenido
ℹ️  Deteniendo Backend (Node.js) en puerto 3000...
✅ Backend (Node.js) detenido
ℹ️  Deteniendo Frontend (Vite) - Puerto 5173 en puerto 5173...
✅ Frontend (Vite) - Puerto 5173 detenido
ℹ️  Limpiando archivos de log...
✅ Logs eliminados

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ TODOS LOS SERVICIOS DETENIDOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🔧 Resolución de Problemas

### Error: "Puerto ya en uso"

El script automáticamente limpia los puertos antes de iniciar. Si persiste el error:

```bash
# Liberar puertos manualmente
lsof -ti:5000 | xargs kill -9  # Chess Engine
lsof -ti:3000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

### Error: "Dependencias no encontradas"

Instalar dependencias faltantes:

```bash
# Python
sudo apt-get install python3 python3-pip python3-venv

# Node.js y npm
sudo apt-get install nodejs npm

# curl
sudo apt-get install curl
```

### Error: "node_modules no encontrado"

Instalar dependencias manualmente:

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### Ver Logs de un Servicio Específico

Si un servicio falla, revisa sus logs:

```bash
# Chess Engine
tail -50 /tmp/chess-engine.log

# Backend
tail -50 /tmp/backend.log

# Frontend
tail -50 /tmp/frontend.log
```

---

## 🎯 Uso Rápido

### Desarrollo Normal

```bash
# Iniciar todo
./start-server.sh

# El navegador se abre automáticamente en http://localhost:5173
# Presiona Ctrl+C cuando termines
```

### Desarrollo Individual

Si solo necesitas un servicio:

```bash
# Solo Chess Engine
cd chess-engine
source venv/bin/activate
python3 app.py

# Solo Backend
cd backend
npm run build && npm start

# Solo Frontend
cd frontend
npm run dev
```

---

## 📊 Verificación de Servicios

Probar que los servicios funcionan:

```bash
# Chess Engine
curl http://localhost:5000/health

# Backend
curl http://localhost:3000/health

# Frontend (abrir en navegador)
open http://localhost:5173
```

---

## 🚀 Comandos Útiles

```bash
# Ver qué está usando cada puerto
lsof -i :5000  # Chess Engine
lsof -i :3000  # Backend
lsof -i :5173  # Frontend

# Ver todos los procesos de Node y Python
ps aux | grep node
ps aux | grep python

# Monitorear recursos
htop
```

---

## 📝 Notas Importantes

1. **Orden de inicio**: Los servicios se inician en orden de dependencia (Chess Engine → Backend → Frontend)
2. **Tiempo de inicio**: El startup completo toma aproximadamente 10-15 segundos
3. **Puerto del Frontend**: Puede ser 5173 o 5174 si 5173 está ocupado
4. **Logs**: Se guardan en `/tmp/` y se limpian al detener el servidor
5. **Ctrl+C**: Limpia todos los procesos automáticamente

---

## 🎉 ¡Listo!

Con estos scripts, puedes iniciar y detener todo el Chess App con un solo comando. ¡Que disfrutes desarrollando! ♟️

