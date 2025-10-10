/**
 * Tests E2E simples que pueden ejecutarse con el backend corriendo
 * Estos tests verifican funcionalidad básica sin requerir el Chess Engine
 */

import { describe, it, expect } from 'vitest';
import axios from 'axios';

describe('Integración Básica Backend (sin Chess Engine)', () => {
  const BASE_URL = 'http://localhost:3000';

  describe('API Health y Estado', () => {
    it('debe responder al endpoint de health', async () => {
      const response = await axios.get(`${BASE_URL}/health`);

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('status', 'ok');
      expect(response.data).toHaveProperty('message', 'Backend is running');
    });
  });

  describe('Gestión de Partidas', () => {
    it('debe crear nueva partida correctamente', async () => {
      const response = await axios.post(`${BASE_URL}/api/game/start`, {}, {
        headers: { 'Content-Type': 'application/json' }
      });

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('gameId');
      expect(response.data).toHaveProperty('fen');
      expect(response.data).toHaveProperty('status', 'active');
      expect(response.data.gameId).toBeTruthy();
      expect(response.data.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });

    it('debe obtener estado inicial correcto de partida', async () => {
      // Crear partida
      const createResponse = await axios.post(`${BASE_URL}/api/game/start`);
      const gameId = createResponse.data.gameId;

      // Obtener estado
      const response = await axios.get(`${BASE_URL}/api/game/${gameId}`);

      expect(response.status).toBe(200);
      expect(response.data.gameId).toBe(gameId);
      expect(response.data.moves).toEqual([]);
      expect(response.data.status).toBe('active');
      expect(response.data.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });

    it('debe procesar movimiento válido correctamente', async () => {
      // Crear partida
      const createResponse = await axios.post(`${BASE_URL}/api/game/start`);
      const gameId = createResponse.data.gameId;

      // Hacer movimiento
      const moveResponse = await axios.post(
        `${BASE_URL}/api/game/${gameId}/move`,
        { move: 'e2e4' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      expect(moveResponse.status).toBe(200);
      expect(moveResponse.data.gameId).toBe(gameId);
      expect(moveResponse.data.moves).toContain('e4');
      expect(moveResponse.data.fen).not.toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });

    it('debe rechazar movimiento inválido', async () => {
      // Crear partida
      const createResponse = await axios.post(`${BASE_URL}/api/game/start`);
      const gameId = createResponse.data.gameId;

      try {
        await axios.post(
          `${BASE_URL}/api/game/${gameId}/move`,
          { move: 'e2e5' }, // Movimiento ilegal
          { headers: { 'Content-Type': 'application/json' } }
        );
        expect.fail('Debería haber lanzado error');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.error).toBe('Bad Request');
      }
    });

    it('debe retornar 404 para partida inexistente', async () => {
      try {
        await axios.get(`${BASE_URL}/api/game/fake-game-id`);
        expect.fail('Debería haber lanzado error');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        expect(error.response.data.error).toBe('Not Found');
      }
    });
  });

  describe('Múltiples Partidas Simultáneas', () => {
    it('debe manejar múltiples partidas independientes', async () => {
      // Crear múltiples partidas
      const createPromises = [
        axios.post(`${BASE_URL}/api/game/start`),
        axios.post(`${BASE_URL}/api/game/start`),
        axios.post(`${BASE_URL}/api/game/start`)
      ];

      const gameResponses = await Promise.all(createPromises);
      const gameIds = gameResponses.map(r => r.data.gameId);

      // Hacer movimientos diferentes en cada partida
      await axios.post(`${BASE_URL}/api/game/${gameIds[0]}/move`, { move: 'e2e4' });
      await axios.post(`${BASE_URL}/api/game/${gameIds[1]}/move`, { move: 'd2d4' });
      await axios.post(`${BASE_URL}/api/game/${gameIds[2]}/move`, { move: 'c2c4' });

      // Verificar que cada partida mantiene su estado independiente
      const statePromises = gameIds.map(id => axios.get(`${BASE_URL}/api/game/${id}`));
      const states = await Promise.all(statePromises);

      expect(states[0].data.moves).toEqual(['e4']);
      expect(states[1].data.moves).toEqual(['d4']);
      expect(states[2].data.moves).toEqual(['c4']);
    });
  });

  describe('Casos de Error', () => {
    it('debe manejar movimiento inválido correctamente', async () => {
      const createResponse = await axios.post(`${BASE_URL}/api/game/start`);
      const gameId = createResponse.data.gameId;

      try {
        await axios.post(
          `${BASE_URL}/api/game/${gameId}/move`,
          { move: 'xyz123' },
          { headers: { 'Content-Type': 'application/json' } }
        );
        expect.fail('Debería haber lanzado error');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    it('debe manejar request sin body correctamente', async () => {
      try {
        await axios.post(`${BASE_URL}/api/game/start`, null);
        // Si llega aquí, el servidor aceptó el request vacío
      } catch (error: any) {
        // Algunos servidores pueden rechazar requests sin body
        expect([400, 422]).toContain(error.response?.status);
      }
    });
  });
});

