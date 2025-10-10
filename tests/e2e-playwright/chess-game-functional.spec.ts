import { test, expect } from '@playwright/test';

test.describe('Chess App - Tests Funcionales Completos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Esperar inicialización completa
  });

  test('Verificar que la aplicación carga completamente', async ({ page }) => {
    // Verificar título
    await expect(page.locator('h1')).toContainText('Chess App');
    
    // Verificar tablero visible
    const board = page.locator('[data-boardid]').first();
    await expect(board).toBeVisible();
    
    // Verificar 32 piezas
    const pieces = page.locator('[data-piece]');
    const count = await pieces.count();
    expect(count).toBe(32);
    
    console.log('✅ Aplicación cargada con 32 piezas en posición inicial');
  });

  test('Verificar estado inicial del juego', async ({ page }) => {
    // Verificar estado "Tu turno"
    await expect(page.locator('text=Tu turno')).toBeVisible();
    
    // Verificar conexión
    await expect(page.locator('text=Conectado')).toBeVisible();
    
    // Verificar historial vacío
    await expect(page.locator('text=No hay movimientos aún')).toBeVisible();
    
    console.log('✅ Estado inicial correcto: Tu turno, Conectado, Sin movimientos');
  });

  test('Crear nueva partida y verificar que funciona', async ({ page }) => {
    // Click en Nueva Partida
    await page.click('button:has-text("Nueva Partida")');
    await page.waitForTimeout(2000);
    
    // Verificar que ahora aparece botón Reiniciar
    await expect(page.locator('button:has-text("Reiniciar")')).toBeVisible();
    
    // Verificar estado Tu turno
    await expect(page.locator('span:has-text("♟️ Tu turno")')).toBeVisible();
    
    console.log('✅ Nueva partida creada exitosamente');
  });

  test('Hacer movimiento e2-e4 y verificar respuesta del bot', async ({ page }) => {
    // Primero crear nueva partida
    await page.click('button:has-text("Nueva Partida")');
    await page.waitForTimeout(2000);
    
    // Verificar que la partida está activa
    await expect(page.locator('span:has-text("♟️ Tu turno")')).toBeVisible();
    
    // Obtener el peón en e2 y arrastrar a e4
    const e2Pawn = page.locator('[data-square="e2"] [data-piece="wP"]').first();
    const e4Square = page.locator('[data-square="e4"]').first();
    
    // Drag and drop
    await e2Pawn.dragTo(e4Square);
    
    // Esperar lo suficiente para que el bot responda
    await page.waitForTimeout(8000);
    
    // Verificar que:
    // 1. El movimiento aparece en el historial
    await expect(page.locator('text=/1\\./i')).toBeVisible();
    await expect(page.locator('text=e4')).toBeVisible();
    
    // 2. Es turno del jugador nuevamente (el bot ya jugó)
    await expect(page.locator('span:has-text("♟️ Tu turno")')).toBeVisible();
    
    // 3. Aparece la evaluación
    await expect(page.locator('text=/Evaluación/i')).toBeVisible({ timeout: 5000 });
    
    console.log('✅ Movimiento completo: jugador e4 → bot respondió → historial actualizado');
  });

  test('Verificar flujo completo de varios movimientos', async ({ page }) => {
    // Crear nueva partida
    await page.click('button:has-text("Nueva Partida")');
    await page.waitForTimeout(2000);
    
    // Movimiento 1: e2-e4
    await page.locator('[data-square="e2"] [data-piece="wP"]').first().dragTo(
      page.locator('[data-square="e4"]').first()
    );
    await page.waitForTimeout(8000); // Esperar bot
    
    // Verificar que es turno del jugador
    await expect(page.locator('span:has-text("♟️ Tu turno")')).toBeVisible();
    
    // Movimiento 2: d2-d4
    await page.locator('[data-square="d2"] [data-piece="wP"]').first().dragTo(
      page.locator('[data-square="d4"]').first()
    );
    await page.waitForTimeout(8000); // Esperar bot
    
    // Verificar que es turno del jugador
    await expect(page.locator('span:has-text("♟️ Tu turno")')).toBeVisible();
    
    // Verificar que hay al menos 2 números de movimiento
    const moveNumber2 = page.locator('text=/2\\./');
    await expect(moveNumber2).toBeVisible();
    
    console.log('✅ Flujo de múltiples movimientos funcionando correctamente');
  });

  test('Verificar que muestra evaluación del bot', async ({ page }) => {
    // Crear nueva partida
    await page.click('button:has-text("Nueva Partida")');
    await page.waitForTimeout(2000);
    
    // Hacer movimiento
    await page.locator('[data-square="e2"] [data-piece="wP"]').first().dragTo(
      page.locator('[data-square="e4"]').first()
    );
    
    // Esperar respuesta del bot
    await page.waitForTimeout(10000);
    
    // Verificar que muestra evaluación
    await expect(page.locator('text=/Evaluación:.*[+-]?[0-9]+\\./i')).toBeVisible();
    
    console.log('✅ Evaluación del bot mostrada correctamente');
  });

  test('Verificar botón de reiniciar', async ({ page }) => {
    // Crear nueva partida
    await page.click('button:has-text("Nueva Partida")');
    await page.waitForTimeout(2000);
    
    // Hacer un movimiento
    await page.locator('[data-square="e2"] [data-piece="wP"]').first().dragTo(
      page.locator('[data-square="e4"]').first()
    );
    await page.waitForTimeout(8000);
    
    // Verificar que hay movimientos
    await expect(page.locator('text=/1\\./i')).toBeVisible();
    
    // Click en reiniciar
    await page.click('button:has-text("Reiniciar")');
    await page.waitForTimeout(1000);
    
    // Verificar que el historial está vacío
    await expect(page.locator('text=No hay movimientos aún')).toBeVisible();
    
    console.log('✅ Reiniciar funciona correctamente');
  });

  test('Verificar responsividad en móvil', async ({ page }) => {
    // Cambiar a viewport móvil
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForTimeout(2000);
    
    // Verificar que todo sigue visible
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-boardid]')).toBeVisible();
    await expect(page.locator('button').first()).toBeVisible();
    
    console.log('✅ Aplicación funciona en móvil');
  });
});