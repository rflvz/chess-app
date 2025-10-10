# 🧪 Tests - Chess App

Suite completa de tests de integración, E2E y performance para Chess App.

## 📋 Estructura

```
tests/
├── integration/           # Tests de integración entre servicios
│   ├── python-backend.test.ts
│   ├── backend-frontend.test.ts
│   └── full-flow.test.ts
│
├── e2e/                   # Tests End-to-End con Playwright
│   ├── game-flow.spec.ts
│   ├── bot-moves.spec.ts
│   └── ui-interactions.spec.ts
│
├── performance/           # Performance tests con k6
│   └── api-load.test.js
│
├── coverage/              # Coverage reports
│   └── reports/
│
├── package.json
├── playwright.config.ts
└── vitest.integration.config.ts
```

## 🚀 Instalación

```bash
cd tests
npm install

# Instalar navegadores de Playwright
npm run playwright:install
```

## 🎯 Ejecutar Tests

### Tests de Integración

```bash
# Todos los tests de integración
npm run test:integration

# Tests específicos
npm run test:integration -- python-backend.test.ts
```

**Prerequisitos:**
- Python engine corriendo en puerto 5000
- Backend corriendo en puerto 3000

### Tests E2E

```bash
# Todos los tests E2E
npm run test:e2e

# Con interfaz visual
npm run test:e2e:ui

# Solo en Chromium
npm run test:e2e -- --project=chromium

# Generar código de test
npm run playwright:codegen
```

**Prerequisitos:**
- Frontend corriendo en puerto 5173
- Backend corriendo en puerto 3000
- Python engine corriendo en puerto 5000

### Performance Tests

```bash
npm run test:performance
```

### Coverage

```bash
# Ejecutar todos los tests con coverage
npm run test:coverage

# Ver reporte en navegador
open coverage/integration/index.html
```

### Ejecutar Todo

```bash
npm run test:all
```

## 📝 Casos de Prueba

### Integración: Python ↔ Backend

✅ **Test 1: Motor Python responde correctamente**
- Enviar posición FEN al motor Python
- Verificar que devuelve movimiento válido
- Verificar formato UCI del movimiento

✅ **Test 2: Backend consume Python exitosamente**
- Crear partida en backend
- Backend solicita movimiento a Python
- Verificar que backend procesa respuesta correctamente

✅ **Test 3: Performance**
- Python responde en < 2 segundos
- Backend + Python en < 3 segundos

### E2E: Flujo Completo

✅ **Test 1: Cargar aplicación**
- Abrir navegador en localhost:5173
- Verificar que tablero se renderiza
- Verificar título de la página

✅ **Test 2: Movimiento del jugador**
- Click en pieza
- Mostrar movimientos posibles
- Click en casilla destino
- Pieza se mueve con animación

✅ **Test 3: Respuesta del bot**
- Jugador hace movimiento
- Backend solicita movimiento a Python
- Frontend recibe movimiento del bot vía WebSocket
- Tablero actualiza con movimiento del bot

✅ **Test 4: Validación**
- Intentar movimiento ilegal
- Mostrar mensaje de error
- Pieza no se mueve

✅ **Test 5: Partida completa**
- Jugar 3+ movimientos
- Verificar historial de movimientos
- Verificar estado del tablero

✅ **Test 6: Responsive**
- Probar en viewport mobile
- Verificar que tablero es responsive
- Touch events funcionan correctamente

## 🔧 Configuración

### Variables de Entorno

Crear `.env` en carpeta `tests/`:

```env
# URLs de servicios
PYTHON_URL=http://localhost:5000
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Timeouts
TEST_TIMEOUT=30000
API_TIMEOUT=5000

# Coverage
COVERAGE_THRESHOLD=80
```

### Playwright Config

`playwright.config.ts` - Configuración de Playwright:
- Browsers: Chromium, Firefox, WebKit
- Mobile: Pixel 5, iPhone 12
- Screenshots on failure
- Video on failure
- Traces on retry

### Vitest Config

`vitest.integration.config.ts` - Configuración de Vitest:
- Environment: Node
- Timeout: 30s
- Coverage: v8 provider
- Threshold: 80%

## 📊 Coverage Goals

| Tipo | Threshold | Actual |
|------|-----------|--------|
| Integración | 80% | TBD |
| E2E | 100% flujos críticos | TBD |
| Performance | < 2s API | TBD |

## 🐛 Debugging

### Playwright Debugging

```bash
# Modo debug
npm run test:e2e -- --debug

# Inspector UI
npm run test:e2e:ui

# Ver traces
npx playwright show-trace trace.zip
```

### Vitest Debugging

```bash
# Modo watch
npm run test:integration -- --watch

# UI mode
npx vitest --ui

# Debug específico
npm run test:integration -- --reporter=verbose
```

## 📝 Escribir Nuevos Tests

### Test de Integración

```typescript
// tests/integration/mi-test.test.ts
import { describe, it, expect } from 'vitest';

describe('Mi funcionalidad', () => {
  it('debe hacer algo', async () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = await miFunction(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

### Test E2E

```typescript
// tests/e2e/mi-test.spec.ts
import { test, expect } from '@playwright/test';

test('debe realizar acción en UI', async ({ page }) => {
  await page.goto('/');
  
  await page.click('[data-testid="mi-boton"]');
  
  await expect(page.locator('[data-testid="resultado"]')).toBeVisible();
});
```

## 🚨 CI/CD

Los tests se ejecutan automáticamente en GitHub Actions:

```yaml
# .github/workflows/ci.yml
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - name: Integration Tests
        run: npm run test:integration
      
      - name: E2E Tests
        run: npm run test:e2e
      
      - name: Upload Coverage
        uses: codecov/codecov-action@v3
```

## 📚 Referencias

- [Playwright Docs](https://playwright.dev/docs/intro)
- [Vitest Docs](https://vitest.dev/)
- [k6 Docs](https://k6.io/docs/)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

**Última actualización:** 2025-10-10

