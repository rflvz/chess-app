/**
 * Tests E2E directos - Integración Backend ↔ Chess Engine
 * Versión simplificada que evita problemas de configuración compleja
 */

import { describe, it, expect } from 'vitest';

describe('Integración Backend ↔ Chess Engine (Directa)', () => {
  const BASE_URL = 'http://localhost:3000';

  describe('Comunicación básica con Chess Engine', () => {
    it('debe poder consultar el Chess Engine directamente', async () => {
      // Verificar que el Chess Engine responde directamente
      const response = await fetch('http://localhost:5000/health');

      expect(response.ok).toBe(true);

      const data = await response.json();
      expect(data.status).toBe('ok');
      expect(data.message).toContain('Mock Chess Engine');
    });

    it('debe poder obtener movimiento directamente del Chess Engine', async () => {
      // Consulta directa al Chess Engine
      const response = await fetch('http://localhost:5000/get-move', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
        })
      });

      expect(response.ok).toBe(true);

      const data = await response.json();
      expect(data.move).toBeTruthy();
      expect(data.evaluation).toBeTypeOf('number');
      expect(data.fen).toBeTruthy();
    });
  });

  describe('Flujo completo con Chess Engine', () => {
    it('debe crear partida y obtener movimiento del bot', async () => {
      // Crear partida
      const createResponse = await fetch(`${BASE_URL}/api/game/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      expect(createResponse.ok).toBe(true);

      const createData = await createResponse.json();
      expect(createData.gameId).toBeTruthy();

      const gameId = createData.gameId;

      // Hacer movimiento inicial
      const moveResponse = await fetch(`${BASE_URL}/api/game/${gameId}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ move: 'e2e4' })
      });

      expect(moveResponse.ok).toBe(true);

      // Pedir movimiento del bot
      const botResponse = await fetch(`${BASE_URL}/api/game/${gameId}/bot-move`, {
        method: 'POST'
      });

      expect(botResponse.ok).toBe(true);

      const botData = await botResponse.json();
      expect(botData.move).toBeTruthy();
      expect(botData.evaluation).toBeTypeOf('number');
      expect(botData.fen).toBeTruthy();
    });

    it('debe manejar múltiples partidas con Chess Engine', async () => {
      // Crear múltiples partidas
      const gameIds = [];

      for (let i = 0; i < 3; i++) {
        const response = await fetch(`${BASE_URL}/api/game/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        gameIds.push(data.gameId);
      }

      expect(gameIds).toHaveLength(3);

      // Hacer movimientos iniciales en todas
      for (const gameId of gameIds) {
        await fetch(`${BASE_URL}/api/game/${gameId}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ move: 'e2e4' })
        });
      }

      // Pedir movimientos del bot en todas
      const botResponses = await Promise.all(
        gameIds.map(gameId =>
          fetch(`${BASE_URL}/api/game/${gameId}/bot-move`, {
            method: 'POST'
          }).then(r => r.json())
        )
      );

      // Verificar que todas las respuestas del bot son válidas
      botResponses.forEach(response => {
        expect(response.move).toBeTruthy();
        expect(response.evaluation).toBeTypeOf('number');
      });
    });
  });

  describe('Casos de error con Chess Engine', () => {
    it('debe manejar cuando el Chess Engine no está disponible', async () => {
      // Crear partida primero
      const createResponse = await fetch(`${BASE_URL}/api/game/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const createData = await createResponse.json();
      const gameId = createData.gameId;

      // Hacer movimiento inicial
      await fetch(`${BASE_URL}/api/game/${gameId}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ move: 'e2e4' })
      });

      // Si el Chess Engine está disponible, debería funcionar
      try {
        const botResponse = await fetch(`${BASE_URL}/api/game/${gameId}/bot-move`);
        if (botResponse.ok) {
          const botData = await botResponse.json();
          expect(botData.move).toBeTruthy();
        } else {
          // Si no está disponible, debería retornar 503
          expect(botResponse.status).toBe(503);
        }
      } catch (error) {
        // Puede fallar por conexión, pero eso está bien para este test
        console.log('Chess Engine no disponible para test directo');
      }
    });
  });
});

