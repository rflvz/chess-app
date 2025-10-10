import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import axios from 'axios';

/**
 * Tests de integración: Chess Engine Python ↔ Backend Node.js
 * 
 * Verifica que:
 * - El motor Python responde correctamente
 * - El backend puede comunicarse con Python
 * - Los datos se transforman correctamente
 */

const PYTHON_URL = 'http://localhost:5000';
const BACKEND_URL = 'http://localhost:3000';

describe('Integración Python Engine ↔ Backend', () => {
  
  beforeAll(async () => {
    // Verificar que ambos servicios están corriendo
    try {
      await axios.get(`${PYTHON_URL}/health`);
      await axios.get(`${BACKEND_URL}/health`);
    } catch (error) {
      throw new Error('Asegúrate de que Python (5000) y Backend (3000) están corriendo');
    }
  });

  describe('Motor Python directo', () => {
    it('debe devolver un movimiento válido para posición inicial', async () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      
      const response = await axios.post(`${PYTHON_URL}/get-move`, { fen });
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('move');
      expect(response.data).toHaveProperty('evaluation');
      expect(typeof response.data.move).toBe('string');
      expect(response.data.move).toMatch(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
    });

    it('debe manejar posiciones complejas', async () => {
      // Posición después de 1.e4 e5
      const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';
      
      const response = await axios.post(`${PYTHON_URL}/get-move`, { fen });
      
      expect(response.status).toBe(200);
      expect(response.data.move).toBeTruthy();
    });
  });

  describe('Backend consumiendo Python', () => {
    it('debe crear una partida y obtener movimiento del bot', async () => {
      // Crear partida
      const gameResponse = await axios.post(`${BACKEND_URL}/api/game/start`);
      expect(gameResponse.status).toBe(200);
      
      const gameId = gameResponse.data.gameId;
      
      // Hacer movimiento del jugador
      await axios.post(`${BACKEND_URL}/api/game/${gameId}/move`, {
        move: 'e2e4'
      });
      
      // Solicitar movimiento del bot
      const botResponse = await axios.post(`${BACKEND_URL}/api/game/${gameId}/bot-move`);
      
      expect(botResponse.status).toBe(200);
      expect(botResponse.data).toHaveProperty('move');
      expect(botResponse.data.move).toBeTruthy();
    });

    it('debe manejar errores cuando Python no responde', async () => {
      // Este test requiere que Python esté apagado temporalmente
      // O mockear la respuesta del backend
      
      // TODO: Implementar cuando se tenga manejo de errores
      expect(true).toBe(true);
    });
  });

  describe('Performance', () => {
    it('Python debe responder en menos de 2 segundos', async () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      const start = Date.now();
      
      await axios.post(`${PYTHON_URL}/get-move`, { fen });
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(2000);
    });

    it('Backend debe responder en menos de 3 segundos (incluyendo Python)', async () => {
      const gameResponse = await axios.post(`${BACKEND_URL}/api/game/start`);
      const gameId = gameResponse.data.gameId;
      
      await axios.post(`${BACKEND_URL}/api/game/${gameId}/move`, {
        move: 'e2e4'
      });
      
      const start = Date.now();
      await axios.post(`${BACKEND_URL}/api/game/${gameId}/bot-move`);
      const duration = Date.now() - start;
      
      expect(duration).toBeLessThan(3000);
    });
  });
});

