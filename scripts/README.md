# Scripts de PowerShell para Chess App

Este directorio contiene scripts de PowerShell para facilitar el inicio y detención de todos los servicios de Chess App en Windows.

## 📋 Requisitos Previos

Antes de ejecutar los scripts, asegúrate de tener instalado:

- **Python 3.8+** - [Descargar](https://www.python.org/downloads/)
- **Node.js 18+** - [Descargar](https://nodejs.org/)
- **npm** (incluido con Node.js)
- **PowerShell 5.1+** (incluido en Windows)

## 🚀 Scripts Disponibles

### `start-dev.ps1` - Iniciar Todos los Servicios

Inicia automáticamente los tres servicios de la aplicación:
- Chess Engine (Python) en puerto 5000
- Backend (Node.js) en puerto 3000
- Frontend (React/Vite) en puerto 5173

#### Uso

```powershell
# Desde el directorio raíz del proyecto
.\scripts\start-dev.ps1

# O desde cualquier ubicación
cd C:\ruta\a\chess-app\scripts
.\start-dev.ps1
```

#### Características

- ✅ Verifica que Python, Node.js y npm estén instalados
- ✅ Verifica la estructura del proyecto
- ✅ Libera puertos automáticamente si están en uso
- ✅ Crea y configura el entorno virtual de Python si no existe
- ✅ Instala dependencias automáticamente si es necesario
- ✅ Compila TypeScript del backend
- ✅ Verifica que cada servicio esté listo (health checks)
- ✅ Abre el navegador automáticamente en el frontend
- ✅ Muestra PIDs de los procesos iniciados

#### Salida Esperada

```
╔════════════════════════════════════════════════════════════════════╗
║                                                                    ║
║                    ♔ CHESS APP - SERVER STARTUP ♔                 ║
║                                                                    ║
║                     Iniciando Todos los Servicios                 ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔍 VERIFICANDO DEPENDENCIAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Python encontrado: Python 3.11.0
✅ Node.js encontrado: v20.10.0
✅ npm encontrado: v10.2.3

...
```

### `stop-dev.ps1` - Detener Todos los Servicios

Detiene todos los servicios de Chess App de forma segura.

#### Uso

```powershell
# Desde el directorio raíz del proyecto
.\scripts\stop-dev.ps1

# O desde cualquier ubicación
cd C:\ruta\a\chess-app\scripts
.\stop-dev.ps1
```

#### Características

- ✅ Detiene procesos por puerto (5000, 3000, 5173, 5174)
- ✅ Busca y detiene procesos adicionales de Python y Node.js relacionados
- ✅ Limpieza completa de todos los servicios

## 🔧 Solución de Problemas

### Error: "No se puede ejecutar scripts en este sistema"

Si recibes un error sobre políticas de ejecución de scripts, necesitas habilitar la ejecución de scripts de PowerShell:

```powershell
# Opción 1: Cambiar política para el usuario actual (recomendado)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Opción 2: Ejecutar solo este script (temporal)
PowerShell -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1
```

### Puerto en Uso

Si un puerto ya está en uso, el script `start-dev.ps1` intentará liberarlo automáticamente. Si falla, puedes usar `stop-dev.ps1` primero:

```powershell
.\scripts\stop-dev.ps1
.\scripts\start-dev.ps1
```

### Dependencias Faltantes

Si faltan dependencias, el script te lo indicará claramente:

```
❌ Python no encontrado. Instala Python desde https://www.python.org/
```

### Verificación Manual de Servicios

Puedes verificar que los servicios estén corriendo:

```powershell
# Chess Engine
curl http://localhost:5000/health

# Backend
curl http://localhost:3000/health

# Frontend (abrir en navegador)
start http://localhost:5173
```

## 📝 Notas Adicionales

### Ventanas de PowerShell

Los scripts abren una ventana de PowerShell separada para cada servicio:
- **Ventana 1**: Chess Engine (Python) - Fondo amarillo
- **Ventana 2**: Backend (Node.js) - Texto verde
- **Ventana 3**: Frontend (React) - Texto cyan

Esto permite ver los logs de cada servicio en tiempo real.

### Cerrar Servicios Manualmente

Puedes cerrar cada ventana individualmente presionando `Ctrl+C` o simplemente cerrando la ventana.

O usar el script de detención:

```powershell
.\scripts\stop-dev.ps1
```

### Primer Inicio

La primera vez que ejecutes el script, tomará más tiempo porque:
1. Creará el entorno virtual de Python
2. Instalará todas las dependencias de Python
3. Instalará todas las dependencias de Node.js (backend y frontend)
4. Compilará el código TypeScript

Los siguientes inicios serán mucho más rápidos.

## 🎯 Flujo de Trabajo Típico

```powershell
# 1. Iniciar todos los servicios
.\scripts\start-dev.ps1

# 2. Desarrollar y probar
# El navegador se abrirá automáticamente en http://localhost:5173

# 3. Cuando termines, detener todos los servicios
.\scripts\stop-dev.ps1
```

## 🔗 Recursos Adicionales

- [Documentación Principal](../README.md)
- [Arquitectura del Proyecto](../docs/ARCHITECTURE.md)
- [Guía de Contribución](../docs/CONTRIBUTING.md)
- [Setup Completado](../docs/SETUP_COMPLETADO.md)

## 🐛 Reportar Problemas

Si encuentras algún problema con los scripts, por favor:

1. Verifica que cumples con los requisitos previos
2. Lee la sección de solución de problemas
3. Revisa los logs de cada servicio en sus respectivas ventanas
4. Abre un issue en GitHub con los detalles del error

---

**Nota**: Estos scripts están diseñados para desarrollo local en Windows. Para producción o Linux/macOS, usa los scripts bash equivalentes en el directorio raíz del proyecto (`start-server.sh` y `stop-server.sh`).


