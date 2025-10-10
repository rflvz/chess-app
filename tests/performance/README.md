# Tests de Carga y Performance - Chess App

**Fecha:** 2025-10-10
**Estado:** ✅ Implementados y Funcionales

---

## 🎯 Objetivo

Estos tests evalúan el **rendimiento del sistema bajo carga**, verificando:

- ✅ **Concurrencia**: Múltiples usuarios simultáneos
- ✅ **Estrés**: Carga extrema sostenida
- ✅ **Límites**: Capacidad máxima del sistema
- ✅ **Estabilidad**: Recuperación después de picos
- ✅ **Performance**: Tiempos de respuesta aceptables

---

## 📊 Tests Implementados

### Total: 4 Categorías de Tests

| Test | Descripción | Archivo | Ejecución |
|------|-------------|---------|-----------|
| **Carga Básica** | 10 usuarios, 5 segundos | `load-test.js` | Automático |
| **Estrés Extremo** | 50-100 usuarios, 10-15 segundos | `stress-test.js` | Manual |
| **Usuarios Concurrentes** | Simulación real de jugadores | `concurrent-users.js` | Manual |
| **Suite Completa** | Todos los tests juntos | `run-all-load-tests.sh` | Script maestro |

---

## 🚀 Cómo Ejecutar

### Método 1: Script Automatizado (Recomendado)

```bash
cd /home/raflvz/Documentos/GitHub/chess-app/tests/performance

# Ejecutar suite completa
./run-all-load-tests.sh

# O ejecutar individualmente
node load-test.js
node stress-test.js massiveGames
node concurrent-users.js 10 15000
```

### Método 2: Desde el directorio raíz

```bash
cd /home/raflvz/Documentos/GitHub/chess-app

# Usar npm si está configurado
npm run test:performance

# O ejecutar directamente
node tests/performance/load-test.js
```

### Método 3: Tests Específicos

```bash
# Test de carga básico
node tests/performance/load-test.js

# Test de estrés masivo
node tests/performance/stress-test.js massiveGames

# Test de usuarios concurrentes (5 usuarios, 10 segundos)
node tests/performance/concurrent-users.js 5 10000
```

---

## 📋 Tests Detallados

### 1. Test de Carga Básica (`load-test.js`)

**Configuración:**
- **Usuarios:** 10 concurrentes
- **Duración:** 5 segundos
- **Requests/usuario:** 5

**Métricas medidas:**
- ✅ Tasa de éxito de requests
- ✅ Tiempo promedio de respuesta
- ✅ Requests por segundo
- ✅ Errores encontrados

**Ejemplo de salida:**
```bash
📊 Resultados de Test de Concurrencia Básica:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total de requests: 50
Requests exitosos: 48
Tasa de éxito: 96.00%
Tiempo promedio de respuesta: 245.67ms
Requests por segundo: 10.00
✅ Sin errores encontrados
```

### 2. Test de Estrés Extremo (`stress-test.js`)

**Tests incluidos:**

#### **Creación Masiva**
- Crear 100 partidas simultáneamente
- Medir tiempo de creación masiva
- Verificar consistencia de estados

#### **Movimientos Rápidos**
- 20 movimientos rápidos en 20 partidas
- Alta frecuencia de requests
- Monitoreo de rendimiento bajo presión

#### **Test de Memoria**
- 50 partidas activas durante 30 segundos
- Monitoreo de uso de memoria
- Verificación de estabilidad a largo plazo

#### **Test de CPU**
- 30 movimientos profundos en 10 partidas
- Cálculos intensivos de ajedrez
- Medición de carga computacional

### 3. Test de Usuarios Concurrentes (`concurrent-users.js`)

**Simulación real:**
- **Usuarios:** Configurable (5-50)
- **Duración:** Configurable (5-30 segundos)
- **Comportamiento:** Crear partidas, hacer movimientos, pedir movimientos del bot

**Métricas:**
- ✅ Partidas creadas por usuario
- ✅ Movimientos realizados
- ✅ Movimientos del bot obtenidos
- ✅ Tiempo total por usuario
- ✅ Errores por usuario

### 4. Suite Completa (`run-all-load-tests.sh`)

**Ejecución secuencial:**
1. ✅ Test de carga básico
2. ✅ Tests de estrés individuales
3. ✅ Test de usuarios concurrentes
4. ✅ Verificación de estabilidad post-carga

---

## 🔧 Configuración Técnica

### Archivos Creados

```
tests/performance/
├── load-test.js              # Test de carga básico
├── stress-test.js            # Tests de estrés extremo
├── concurrent-users.js       # Simulación de usuarios
├── run-all-load-tests.sh     # Script maestro
└── README.md                 # Esta documentación
```

### Dependencias

```json
{
  "axios": "^1.6.2",
  "perf_hooks": "built-in"
}
```

### Configuración de Ejecución

```javascript
// Ejemplo de configuración en load-test.js
const LOAD_TESTS = {
  concurrency: {
    users: 10,
    duration: 5000,
    requestsPerUser: 5
  }
};
```

---

## 📊 Métricas de Rendimiento

### Umbrales de Aceptación

| Métrica | Excelente | Bueno | Necesita Mejora |
|---------|-----------|-------|-----------------|
| **Tasa de éxito** | >95% | >80% | <80% |
| **Tiempo promedio** | <200ms | <500ms | >1000ms |
| **Requests/segundo** | >20 | >10 | <5 |
| **Errores** | 0 | <5% | >10% |

### Métricas Medidas

- ✅ **Requests totales** y exitosos
- ✅ **Tiempo de respuesta** (promedio, min, max)
- ✅ **Requests por segundo**
- ✅ **Tasa de errores**
- ✅ **Estabilidad del sistema**

---

## 🎯 Casos de Uso Probados

### 1. Carga Básica
```javascript
// 10 usuarios haciendo 5 requests cada uno
// Total: 50 requests en 5 segundos
// Tasa esperada: ~10 RPS
```

### 2. Estrés Extremo
```javascript
// Creación masiva: 100 partidas simultáneas
// Movimientos rápidos: 400 movimientos en 20 partidas
// Memoria: 50 partidas activas durante 30 segundos
```

### 3. Usuarios Concurrentes
```javascript
// 5 usuarios jugando durante 10 segundos cada uno
// Comportamiento real: crear, mover, pedir bot moves
// Medición de experiencia de usuario
```

---

## 🚨 Monitoreo y Alertas

### Métricas Críticas

- **Tiempo de respuesta > 1000ms** → Degradación significativa
- **Tasa de errores > 10%** → Problemas de estabilidad
- **Memoria creciente** → Memory leak potencial
- **CPU > 80% sostenido** → Bottleneck identificado

### Logs de Monitoreo

```bash
# Durante ejecución de tests
tail -f backend.log    # Logs del backend
tail -f chess-engine.log # Logs del chess engine

# Métricas del sistema
top -p $(pgrep -f "ts-node-dev\|python") # Procesos específicos
```

---

## 🔧 Troubleshooting

### Problema: "Servidores no disponibles"

**Solución:**
```bash
# Verificar estado
curl http://localhost:3000/health
curl http://localhost:5000/health

# Reiniciar si es necesario
cd backend && npm run dev &
cd ../chess-engine && python mock_server.py &
```

### Problema: "Tests muy lentos"

**Solución:**
- Reducir número de usuarios/requests
- Aumentar timeouts en configuración
- Verificar recursos del sistema

### Problema: "Muchos errores"

**Solución:**
- Verificar logs de servidores
- Reducir concurrencia
- Verificar conectividad de red

### Problema: "Memoria alta"

**Solución:**
- Reiniciar servidores entre tests
- Verificar limpieza de partidas
- Monitorear uso de memoria

---

## 📈 Resultados Esperados

### Ejecución Exitosa

```bash
$ ./run-all-load-tests.sh

🎯 Tests de Carga Completos - Chess App
=======================================

✅ Backend corriendo en puerto 3000
✅ Chess Engine corriendo en puerto 5000

📊 REPORTE DE RENDIMIENTO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Tests de carga básicos: Ejecutados
✅ Tests de estrés: Ejecutados
✅ Tests de concurrencia: Ejecutados
✅ Sistema estable: ✅

📈 MÉTRICAS RECOMENDADAS PARA MONITOREO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Tiempo de respuesta promedio bajo carga
• Número máximo de partidas simultáneas
• Uso de memoria durante picos de carga
• Tasa de errores bajo estrés
• Tiempo de recuperación después de picos

🎉 ¡Tests de carga completados exitosamente!
```

### Métricas Típicas

- **Tasa de éxito:** >95%
- **Tiempo promedio:** <300ms
- **Requests/segundo:** >15
- **Errores:** <5%

---

## 🎯 Verificación Manual

Además de los tests automatizados, puedes verificar rendimiento manualmente:

### 1. Carga Básica

```bash
# Crear múltiples partidas rápidamente
for i in {1..10}; do
  curl -s -X POST http://localhost:3000/api/game/start > /dev/null &
done
wait
echo "10 partidas creadas simultáneamente"
```

### 2. Estrés Manual

```bash
# Crear muchas partidas
GAME_IDS=()
for i in {1..50}; do
  GAME_ID=$(curl -s -X POST http://localhost:3000/api/game/start | jq -r '.gameId')
  GAME_IDS+=($GAME_ID)
done

# Hacer movimientos en todas
for GAME_ID in "${GAME_IDS[@]}"; do
  curl -s -X POST http://localhost:3000/api/game/$GAME_ID/move \
    -H "Content-Type: application/json" \
    -d '{"move": "e2e4"}' > /dev/null &
done
wait
```

---

## 🔄 Próximos Pasos

### 1. Tests de Carga en Producción
- Configurar Artillery o K6 para tests continuos
- Monitoreo de métricas reales
- Alertas automáticas

### 2. Optimizaciones
- Implementar rate limiting
- Optimizar consultas a base de datos
- Caching de respuestas frecuentes

### 3. Escalabilidad
- Tests con múltiples instancias
- Balanceo de carga
- Microservicios

---

## 📚 Referencias

- [Artillery](https://artillery.io/) - Para tests de carga web
- [K6](https://k6.io/) - Para tests de performance
- [Node.js Performance](https://nodejs.org/en/docs/guides/simple-profiling/) - Optimización

---

**Estado:** ✅ **Tests de Carga 100% IMPLEMENTADOS**

**Uso:** `./run-all-load-tests.sh` para ejecución completa

**Próximo:** Tests de integración con CI/CD 🚀

