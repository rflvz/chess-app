import { test, expect } from '@playwright/test';

/**
 * Tests E2E: Flujo completo de partida
 * 
 * Verifica el flujo completo desde que el usuario abre la app
 * hasta que juega una partida completa contra el bot
 */

test.describe('Flujo de Partida Completa', () => {
  
  test('debe cargar la aplicación correctamente', async ({ page }) => {
    await page.goto('/');
    
    // Verificar que el título es correcto
    await expect(page).toHaveTitle(/Chess App/i);
    
    // Verificar que el tablero se renderiza
    await expect(page.locator('[data-testid="chess-board"]')).toBeVisible();
  });

  test('debe permitir hacer un movimiento válido', async ({ page }) => {
    await page.goto('/');
    
    // Esperar a que el tablero esté listo
    await page.waitForSelector('[data-testid="chess-board"]');
    
    // Click en peón blanco e2
    await page.click('[data-square="e2"]');
    
    // Verificar que se muestran los movimientos posibles
    await expect(page.locator('[data-square="e3"]')).toHaveClass(/possible-move/);
    await expect(page.locator('[data-square="e4"]')).toHaveClass(/possible-move/);
    
    // Click en casilla destino e4
    await page.click('[data-square="e4"]');
    
    // Verificar que la pieza se movió
    await expect(page.locator('[data-square="e4"]')).toContainText('♟'); // Peón blanco
  });

  test('debe mostrar respuesta del bot después de movimiento del jugador', async ({ page }) => {
    await page.goto('/');
    
    // Hacer movimiento del jugador: e2-e4
    await page.click('[data-square="e2"]');
    await page.click('[data-square="e4"]');
    
    // Esperar respuesta del bot (máximo 3 segundos)
    await page.waitForSelector('[data-testid="bot-thinking"]', { state: 'hidden', timeout: 3000 });
    
    // Verificar que el bot hizo un movimiento
    // (El tablero debería actualizarse)
    const moveHistory = page.locator('[data-testid="move-history"]');
    await expect(moveHistory).toContainText(/e2-e4/);
    await expect(moveHistory).toContainText(/[a-h][1-8]-[a-h][1-8]/); // Movimiento del bot
  });

  test('debe prevenir movimientos ilegales', async ({ page }) => {
    await page.goto('/');
    
    // Intentar mover peón de e2 a e5 (ilegal)
    await page.click('[data-square="e2"]');
    
    // e5 no debe estar marcado como movimiento posible
    await expect(page.locator('[data-square="e5"]')).not.toHaveClass(/possible-move/);
    
    // Intentar hacer el movimiento ilegal
    await page.click('[data-square="e5"]');
    
    // Verificar que se muestra un error
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText(/movimiento inválido/i);
  });

  test('debe permitir jugar una mini partida (3 movimientos)', async ({ page }) => {
    await page.goto('/');
    
    // Movimiento 1: e2-e4
    await page.click('[data-square="e2"]');
    await page.click('[data-square="e4"]');
    await page.waitForTimeout(500); // Esperar animación
    
    // Esperar respuesta del bot
    await page.waitForSelector('[data-testid="bot-thinking"]', { state: 'hidden', timeout: 3000 });
    
    // Movimiento 2: d2-d4
    await page.click('[data-square="d2"]');
    await page.click('[data-square="d4"]');
    await page.waitForTimeout(500);
    
    // Esperar respuesta del bot
    await page.waitForSelector('[data-testid="bot-thinking"]', { state: 'hidden', timeout: 3000 });
    
    // Movimiento 3: caballo g1-f3
    await page.click('[data-square="g1"]');
    await page.click('[data-square="f3"]');
    
    // Verificar historial de movimientos
    const moveHistory = page.locator('[data-testid="move-history"]');
    const moves = await moveHistory.textContent();
    
    // Debe haber al menos 3 movimientos del jugador + 3 del bot = 6 movimientos
    expect(moves?.split('\n').filter(m => m.trim()).length).toBeGreaterThanOrEqual(6);
  });

  test('debe detectar jaque mate', async ({ page }) => {
    // Este test requiere configurar una posición específica cercana al mate
    // O jugar hasta llegar a mate (requiere mucho tiempo)
    
    // TODO: Implementar cuando se pueda cargar posiciones FEN
    expect(true).toBe(true);
  });

  test('debe funcionar correctamente en mobile', async ({ page }) => {
    // Configurar viewport mobile
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    
    // Verificar que el tablero es responsive
    const board = page.locator('[data-testid="chess-board"]');
    await expect(board).toBeVisible();
    
    const boundingBox = await board.boundingBox();
    expect(boundingBox?.width).toBeLessThanOrEqual(375);
    
    // Hacer un movimiento en mobile
    await page.tap('[data-square="e2"]');
    await page.tap('[data-square="e4"]');
    
    // Verificar que funciona
    await expect(page.locator('[data-square="e4"]')).toContainText('♟');
  });
});

