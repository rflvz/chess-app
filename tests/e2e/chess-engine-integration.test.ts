/**
 * Tests E2E que requieren el Chess Engine corriendo
 * Estos tests verifican la integración completa Backend ↔ Chess Engine
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import axios from 'axios';

describe('Integración Completa Backend ↔ Chess Engine', () => {
  const BASE_URL = 'http://localhost:3000';
  const ENGINE_URL = 'http://localhost:5000';

  let gameId: string;

  beforeAll(async () => {
    // Verificar que ambos servidores estén corriendo
    try {
      await axios.get(`${BASE_URL}/health`);
      await axios.get(`${ENGINE_URL}/health`);
    } catch (error) {
      console.log('⚠️  Saltando tests que requieren Chess Engine (no está corriendo)');
      return;
    }
  });

  beforeAll(async () => {
    // Crear partida para tests
    const response = await axios.post(`${BASE_URL}/api/game/start`);
    gameId = response.data.gameId;
  });

  describe('Flujo completo con Chess Engine', () => {
    it('debe obtener movimiento válido del bot', async () => {
      // Hacer movimiento inicial
      await axios.post(
        `${BASE_URL}/api/game/${gameId}/move`,
        { move: 'e2e4' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      // Pedir movimiento del bot
      const botResponse = await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`);

      expect(botResponse.status).toBe(200);
      expect(botResponse.data.move).toBeTruthy();
      expect(botResponse.data.evaluation).toBeTypeOf('number');
      expect(botResponse.data.fen).toBeTruthy();
      expect(botResponse.data.status).toBe('active');
    });

    it('debe manejar secuencia completa de movimientos', async () => {
      // Jugar apertura Italiana: 1.e4 e5 2.Nf3 Nc6
      const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6'];

      for (let i = 0; i < moves.length; i += 2) {
        // Movimiento del jugador
        if (i < moves.length) {
          await axios.post(
            `${BASE_URL}/api/game/${gameId}/move`,
            { move: moves[i] },
            { headers: { 'Content-Type': 'application/json' } }
          );
        }

        // Movimiento del bot
        if (i + 1 < moves.length) {
          await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`);
        }
      }

      // Verificar estado final
      const finalState = await axios.get(`${BASE_URL}/api/game/${gameId}`);
      expect(finalState.data.moves.length).toBeGreaterThan(2);
      expect(finalState.data.status).toBe('active');
    });

    it('debe detectar cuando el Chess Engine está offline', async () => {
      // Este test verifica que el backend maneje correctamente
      // cuando el Chess Engine no está disponible

      try {
        await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`);
        // Si llega aquí, el Chess Engine está disponible
      } catch (error: any) {
        // Si no está disponible, debe retornar 503
        expect(error.response.status).toBe(503);
        expect(error.response.data.error).toBe('Service Unavailable');
      }
    });

    it('debe retornar evaluación realista del bot', async () => {
      // Hacer movimiento inicial
      await axios.post(
        `${BASE_URL}/api/game/${gameId}/move`,
        { move: 'e2e4' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      // Obtener movimiento del bot
      const botResponse = await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`);

      // La evaluación debería estar en un rango realista para ajedrez
      expect(botResponse.data.evaluation).toBeGreaterThanOrEqual(-15);
      expect(botResponse.data.evaluation).toBeLessThanOrEqual(15);
    });
  });

  describe('Comunicación directa con Chess Engine', () => {
    it('debe poder consultar el Chess Engine directamente', async () => {
      // Verificar que el Chess Engine responde directamente
      const response = await axios.get(`${ENGINE_URL}/health`);

      expect(response.status).toBe(200);
    });

    it('debe poder obtener movimiento directamente del Chess Engine', async () => {
      // Consulta directa al Chess Engine
      const response = await axios.post(
        `${ENGINE_URL}/get-move`,
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      expect(response.status).toBe(200);
      expect(response.data.move).toBeTruthy();
      expect(response.data.evaluation).toBeTypeOf('number');
    });
  });

  describe('Casos edge con Chess Engine', () => {
    it('debe manejar posiciones complejas', async () => {
      // Crear partida en posición compleja
      const complexGameId = await axios.post(`${BASE_URL}/api/game/start`).then(r => r.data.gameId);

      // Hacer movimientos para llegar a posición compleja
      const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'];
      for (const move of moves) {
        await axios.post(
          `${BASE_URL}/api/game/${complexGameId}/move`,
          { move },
          { headers: { 'Content-Type': 'application/json' } }
        );
      }

      // El bot debería responder incluso en posiciones complejas
      const botResponse = await axios.post(`${BASE_URL}/api/game/${complexGameId}/bot-move`);

      expect(botResponse.status).toBe(200);
      expect(botResponse.data.move).toBeTruthy();
    });
  });
});

