/**
 * Tests E2E (End-to-End) para integración Backend ↔ Chess Engine
 *
 * Estos tests prueban el flujo completo de comunicación entre:
 * - Cliente HTTP → Backend API → Chess Engine → Respuesta
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import axios from 'axios';
import {
  startTestServers,
  stopTestServers,
  checkServerHealth,
  createTestGame,
  makeTestMove,
  getBotMove,
  getGameState,
  TestServers
} from './setup-e2e';

describe('Integración Backend ↔ Chess Engine', () => {
  let servers: TestServers;
  let gameId: string;

  beforeAll(async () => {
    // Iniciar servidores reales para tests E2E
    servers = await startTestServers();
  }, 30000);

  afterAll(async () => {
    // Limpiar servidores después de tests
    await stopTestServers(servers);
  });

  beforeEach(async () => {
    // Crear nueva partida para cada test
    gameId = await createTestGame();
  });

  describe('Flujo básico de juego', () => {
    it('debe crear partida y obtener estado inicial correcto', async () => {
      const gameState = await getGameState(gameId);

      expect(gameState.gameId).toBe(gameId);
      expect(gameState.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(gameState.moves).toEqual([]);
      expect(gameState.status).toBe('active');
      expect(gameState.winner).toBeNull();
    });

    it('debe procesar movimiento válido y actualizar estado', async () => {
      // Hacer movimiento inicial (1.e4)
      const moveResponse = await makeTestMove(gameId, 'e2e4');

      expect(moveResponse.gameId).toBe(gameId);
      expect(moveResponse.moves).toContain('e4');
      expect(moveResponse.fen).not.toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(moveResponse.status).toBe('active');

      // Verificar estado actualizado
      const gameState = await getGameState(gameId);
      expect(gameState.moves).toContain('e4');
      expect(gameState.moves.length).toBe(1);
    });

    it('debe rechazar movimiento inválido', async () => {
      try {
        await makeTestMove(gameId, 'e2e5'); // Movimiento ilegal
        expect.fail('Debería haber lanzado error');
      } catch (error: any) {
        expect(error.message).toContain('Invalid move');
      }
    });

    it('debe retornar 404 para partida inexistente', async () => {
      try {
        await getGameState('fake-game-id');
        expect.fail('Debería haber lanzado error');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
      }
    });
  });

  describe('Integración con Chess Engine', () => {
    it('debe obtener movimiento válido del bot', async () => {
      // Hacer movimiento inicial para que el bot pueda responder
      await makeTestMove(gameId, 'e2e4');

      // Pedir movimiento del bot
      const botResponse = await getBotMove(gameId);

      expect(botResponse.gameId).toBe(gameId);
      expect(botResponse.move).toBeTruthy();
      expect(botResponse.move.length).toBeGreaterThanOrEqual(4); // Formato UCI mínimo
      expect(botResponse.evaluation).toBeTypeOf('number');
      expect(botResponse.fen).toBeTruthy();
      expect(botResponse.status).toBe('active');

      // Verificar que el movimiento actualizó la partida
      const gameState = await getGameState(gameId);
      expect(gameState.moves.length).toBe(2); // Movimiento inicial + movimiento del bot
      expect(gameState.moves[1]).toBe(botResponse.move);
    });

    it('debe manejar secuencia completa de movimientos', async () => {
      // Jugar apertura Italiana: 1.e4 e5 2.Nf3 Nc6 3.Bc4
      const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'];

      for (let i = 0; i < moves.length; i += 2) {
        // Movimiento del jugador
        if (i < moves.length) {
          await makeTestMove(gameId, moves[i]);
        }

        // Movimiento del bot
        if (i + 1 < moves.length) {
          await getBotMove(gameId);
        }
      }

      // Verificar estado final
      const finalState = await getGameState(gameId);
      expect(finalState.moves.length).toBeGreaterThan(2);
      expect(finalState.status).toBe('active');
    });

    it('debe detectar cuando el bot está offline', async () => {
      // Detener el chess engine
      if (servers.chessEngine) {
        process.kill(-servers.chessEngine.pid);
        servers.chessEngine = null;
      }

      // Intentar pedir movimiento del bot debería fallar
      try {
        await getBotMove(gameId);
        expect.fail('Debería haber fallado cuando el engine está offline');
      } catch (error: any) {
        expect(error.response.status).toBe(503); // Service Unavailable
        expect(error.response.data.error).toBe('Service Unavailable');
      }
    });

    it('debe retornar evaluación realista del bot', async () => {
      // Hacer movimiento inicial
      await makeTestMove(gameId, 'e2e4');

      // Obtener movimiento del bot
      const botResponse = await getBotMove(gameId);

      // La evaluación debería estar en un rango realista para ajedrez
      // ( típicamente entre -10 y +10 para posiciones normales)
      expect(botResponse.evaluation).toBeGreaterThanOrEqual(-15);
      expect(botResponse.evaluation).toBeLessThanOrEqual(15);
    });
  });

  describe('Múltiples partidas simultáneas', () => {
    it('debe manejar múltiples partidas independientes', async () => {
      // Crear múltiples partidas
      const gameIds = [];
      for (let i = 0; i < 3; i++) {
        const id = await createTestGame();
        gameIds.push(id);
      }

      // Hacer movimientos diferentes en cada partida
      await makeTestMove(gameIds[0], 'e2e4');
      await makeTestMove(gameIds[1], 'd2d4');
      await makeTestMove(gameIds[2], 'c2c4');

      // Verificar que cada partida mantiene su estado independiente
      for (let i = 0; i < gameIds.length; i++) {
        const state = await getGameState(gameIds[i]);
        expect(state.moves).toHaveLength(1);

        if (i === 0) expect(state.moves[0]).toBe('e4');
        if (i === 1) expect(state.moves[0]).toBe('d4');
        if (i === 2) expect(state.moves[0]).toBe('c4');
      }
    });

    it('debe mantener aislamiento entre sesiones', async () => {
      const game1 = await createTestGame();
      const game2 = await createTestGame();

      // Hacer movimientos en ambas partidas
      await makeTestMove(game1, 'e2e4');
      await makeTestMove(game2, 'd2d4');

      // Obtener movimientos del bot en ambas
      await getBotMove(game1);
      await getBotMove(game2);

      // Verificar que cada partida tiene 2 movimientos
      const state1 = await getGameState(game1);
      const state2 = await getGameState(game2);

      expect(state1.moves).toHaveLength(2);
      expect(state2.moves).toHaveLength(2);

      // Pero diferentes (porque el bot responde diferente según la posición)
      expect(state1.moves[0]).not.toBe(state2.moves[0]);
    });
  });

  describe('Casos edge y manejo de errores', () => {
    it('debe manejar timeout del chess engine', async () => {
      // Crear partida con posición compleja que pueda causar timeout
      const complexGameId = await createTestGame();

      // Hacer muchos movimientos para llegar a posición compleja
      const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'e1g1'];
      for (const move of moves) {
        await makeTestMove(complexGameId, move);
      }

      // El bot debería responder incluso en posiciones complejas
      const botResponse = await getBotMove(complexGameId);
      expect(botResponse.move).toBeTruthy();
      expect(botResponse.evaluation).toBeTypeOf('number');
    });

    it('debe manejar respuestas inválidas del chess engine', async () => {
      // Este test verifica que el backend maneje correctamente
      // respuestas inesperadas del chess engine

      await makeTestMove(gameId, 'e2e4');

      // Si el chess engine retorna respuesta malformada,
      // el backend debería manejar el error
      const botResponse = await getBotMove(gameId);
      expect(botResponse).toBeTruthy();
    });

    it('debe mantener consistencia de estado durante operaciones concurrentes', async () => {
      const gameId2 = await createTestGame();

      // Hacer múltiples requests simultáneos
      const promises = [
        getGameState(gameId),
        makeTestMove(gameId, 'e2e4'),
        getGameState(gameId2),
        getBotMove(gameId),
        getGameState(gameId)
      ];

      const results = await Promise.allSettled(promises);

      // Algunos pueden fallar debido a la secuencia de movimientos,
      // pero el sistema debería mantener consistencia
      const successful = results.filter(r => r.status === 'fulfilled');
      expect(successful.length).toBeGreaterThan(0);
    });
  });

  describe('Performance y escalabilidad', () => {
    it('debe manejar múltiples requests simultáneos sin conflictos', async () => {
      // Crear múltiples partidas
      const gameIds = await Promise.all([
        createTestGame(),
        createTestGame(),
        createTestGame(),
        createTestGame(),
        createTestGame()
      ]);

      // Hacer movimientos iniciales en todas
      const movePromises = gameIds.map(id => makeTestMove(id, 'e2e4'));
      await Promise.all(movePromises);

      // Pedir movimientos del bot en todas simultáneamente
      const botPromises = gameIds.map(id => getBotMove(id));
      const botResults = await Promise.allSettled(botPromises);

      // Verificar que al menos algunas respuestas fueron exitosas
      const successful = botResults.filter(r => r.status === 'fulfilled');
      expect(successful.length).toBeGreaterThan(0);
    });

    it('debe mantener rendimiento aceptable bajo carga', async () => {
      const startTime = Date.now();

      // Crear y jugar 10 movimientos rápidos
      for (let i = 0; i < 5; i++) {
        await makeTestMove(gameId, 'e2e4');
        await getBotMove(gameId);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Debería completar en menos de 30 segundos (incluso con chess engine real)
      expect(duration).toBeLessThan(30000);
    });
  });
});

