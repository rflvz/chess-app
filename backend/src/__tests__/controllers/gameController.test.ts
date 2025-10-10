/**
 * Tests para GameController
 * Prueba todos los endpoints de la API
 */

import request from 'supertest';
import express, { Express } from 'express';
import {  startGame, makeMove, getGameState, getBotMove } from '../../controllers/gameController';
import { gameManager } from '../../services/gameManager';
import { chessEngineClient } from '../../services/chessEngineClient';
import { TEST_FENS, TEST_MOVES } from '../helpers/testData';

// Mock de servicios
jest.mock('../../services/gameManager');
jest.mock('../../services/chessEngineClient');

const mockedGameManager = gameManager as jest.Mocked<typeof gameManager>;
const mockedChessEngine = chessEngineClient as jest.Mocked<typeof chessEngineClient>;

describe('GameController', () => {
  let app: Express;

  beforeAll(() => {
    // Configurar app Express para tests
    app = express();
    app.use(express.json());
    
    // Configurar rutas (replicando gameRoutes)
    app.post('/api/game/start', startGame);
    app.post('/api/game/:id/move', makeMove);
    app.get('/api/game/:id', getGameState);
    app.post('/api/game/:id/bot-move', getBotMove);
  });

  beforeEach(() => {
    // Limpiar mocks antes de cada test
    jest.clearAllMocks();
  });

  describe('POST /api/game/start', () => {
    it('debe crear nueva partida sin parámetros', async () => {
      const mockGame = {
        id: 'test-uuid-123',
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.createGame.mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/start')
        .expect(201);

      expect(response.body.gameId).toBe('test-uuid-123');
      expect(response.body.fen).toBe(TEST_FENS.INITIAL);
      expect(response.body.status).toBe('active');
      expect(mockedGameManager.createGame).toHaveBeenCalledTimes(1);
    });

    it('debe crear partida con playerColor blanco', async () => {
      const mockGame = {
        id: 'test-uuid-456',
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.createGame.mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/start')
        .send({ playerColor: 'white' })
        .expect(201);

      expect(response.body.gameId).toBeDefined();
      expect(response.body.status).toBe('active');
    });

    it('debe crear partida con playerColor negro', async () => {
      const mockGame = {
        id: 'test-uuid-789',
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.createGame.mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/start')
        .send({ playerColor: 'black' })
        .expect(201);

      expect(response.body.gameId).toBeDefined();
    });

    it('debe rechazar playerColor inválido', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({ playerColor: 'red' })
        .expect(400);

      expect(response.body.error).toBe('Validation Error');
      expect(mockedGameManager.createGame).not.toHaveBeenCalled();
    });

    it('debe manejar error interno del servicio', async () => {
      mockedGameManager.createGame.mockImplementation(() => {
        throw new Error('Database error');
      });

      const response = await request(app)
        .post('/api/game/start')
        .expect(500);

      expect(response.body.error).toBe('Internal Server Error');
      expect(response.body.statusCode).toBe(500);
    });

    it('debe retornar content-type application/json', async () => {
      const mockGame = {
        id: 'test-uuid',
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.createGame.mockReturnValue(mockGame);

      const response = await request(app)
        .post('/api/game/start')
        .expect(201);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });

  describe('POST /api/game/:id/move', () => {
    const mockGameId = 'test-game-123';

    it('debe realizar movimiento válido', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4,
        status: 'active' as const,
        moves: ['e4'],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedGameManager.makeMove.mockReturnValue(mockGame);

      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'e2e4' })
        .expect(200);

      expect(response.body.gameId).toBe(mockGameId);
      expect(response.body.lastMove).toBe('e4');
      expect(response.body.moves).toContain('e4');
      expect(mockedGameManager.makeMove).toHaveBeenCalledWith(mockGameId, 'e2e4');
    });

    it('debe aceptar movimiento en notación SAN', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4,
        status: 'active' as const,
        moves: ['e4'],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedGameManager.makeMove.mockReturnValue(mockGame);

      await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'e4' })
        .expect(200);

      expect(mockedGameManager.makeMove).toHaveBeenCalledWith(mockGameId, 'e4');
    });

    it('debe retornar 404 si partida no existe', async () => {
      mockedGameManager.getGame.mockReturnValue(undefined);

      const response = await request(app)
        .post('/api/game/non-existent/move')
        .send({ move: 'e2e4' })
        .expect(404);

      expect(response.body.error).toBe('Not Found');
      expect(mockedGameManager.makeMove).not.toHaveBeenCalled();
    });

    it('debe retornar 400 para movimiento inválido', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedGameManager.makeMove.mockImplementation(() => {
        throw new Error('Movimiento inválido: e2e5');
      });

      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'e2e5' })
        .expect(400);

      expect(response.body.error).toBe('Bad Request');
      expect(response.body.message).toContain('Movimiento inválido');
    });

    it('debe rechazar movimiento sin campo "move"', async () => {
      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe('Validation Error');
    });

    it('debe rechazar movimiento muy corto', async () => {
      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'e' })
        .expect(400);

      expect(response.body.error).toBe('Validation Error');
    });

    it('debe rechazar movimiento muy largo', async () => {
      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'e2e4q2' })
        .expect(400);

      expect(response.body.error).toBe('Validation Error');
    });

    it('debe incluir winner si partida termina', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.FOOLS_MATE,
        status: 'finished' as const,
        moves: ['f3', 'e5', 'g4', 'Qh4#'],
        winner: 'black' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue({
        ...mockGame,
        status: 'active',
        winner: null
      });
      mockedGameManager.makeMove.mockReturnValue(mockGame);

      const response = await request(app)
        .post(`/api/game/${mockGameId}/move`)
        .send({ move: 'd8h4' })
        .expect(200);

      expect(response.body.status).toBe('finished');
      expect(response.body.winner).toBe('black');
    });
  });

  describe('GET /api/game/:id', () => {
    const mockGameId = 'test-game-456';

    it('debe obtener estado de partida existente', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4_E5,
        moves: ['e4', 'e5'],
        status: 'active' as const,
        winner: null,
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-01T00:01:00Z')
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);

      const response = await request(app)
        .get(`/api/game/${mockGameId}`)
        .expect(200);

      expect(response.body.gameId).toBe(mockGameId);
      expect(response.body.fen).toBe(TEST_FENS.AFTER_E4_E5);
      expect(response.body.moves).toEqual(['e4', 'e5']);
      expect(response.body.status).toBe('active');
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    it('debe retornar 404 si partida no existe', async () => {
      mockedGameManager.getGame.mockReturnValue(undefined);

      const response = await request(app)
        .get('/api/game/non-existent-id')
        .expect(404);

      expect(response.body.error).toBe('Not Found');
    });

    it('debe incluir winner si partida ha terminado', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.FOOLS_MATE,
        moves: ['f3', 'e5', 'g4', 'Qh4#'],
        status: 'finished' as const,
        winner: 'black' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);

      const response = await request(app)
        .get(`/api/game/${mockGameId}`)
        .expect(200);

      expect(response.body.winner).toBe('black');
      expect(response.body.status).toBe('finished');
    });

    it('debe convertir timestamps a formato ISO', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.INITIAL,
        moves: [],
        status: 'active' as const,
        winner: null,
        createdAt: new Date('2024-01-01T12:00:00Z'),
        updatedAt: new Date('2024-01-01T12:30:00Z')
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);

      const response = await request(app)
        .get(`/api/game/${mockGameId}`)
        .expect(200);

      expect(response.body.createdAt).toBe('2024-01-01T12:00:00.000Z');
      expect(response.body.updatedAt).toBe('2024-01-01T12:30:00.000Z');
    });
  });

  describe('POST /api/game/:id/bot-move', () => {
    const mockGameId = 'test-game-789';

    it('debe obtener y ejecutar movimiento del bot', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4,
        moves: ['e4'],
        status: 'active' as const,
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedGame = {
        ...mockGame,
        fen: TEST_FENS.AFTER_E4_E5,
        moves: ['e4', 'e5']
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedChessEngine.getBotMove.mockResolvedValue({
        move: 'e7e5',
        evaluation: 0.15
      });
      mockedGameManager.makeMove.mockReturnValue(updatedGame);

      const response = await request(app)
        .post(`/api/game/${mockGameId}/bot-move`)
        .expect(200);

      expect(response.body.move).toBe('e7e5');
      expect(response.body.evaluation).toBe(0.15);
      expect(response.body.fen).toBe(TEST_FENS.AFTER_E4_E5);
      expect(mockedChessEngine.getBotMove).toHaveBeenCalledWith(TEST_FENS.AFTER_E4);
      expect(mockedGameManager.makeMove).toHaveBeenCalledWith(mockGameId, 'e7e5');
    });

    it('debe retornar 404 si partida no existe', async () => {
      mockedGameManager.getGame.mockReturnValue(undefined);

      const response = await request(app)
        .post('/api/game/non-existent/bot-move')
        .expect(404);

      expect(response.body.error).toBe('Not Found');
      expect(mockedChessEngine.getBotMove).not.toHaveBeenCalled();
    });

    it('debe retornar 400 si partida ya terminó', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.FOOLS_MATE,
        moves: ['f3', 'e5', 'g4', 'Qh4#'],
        status: 'finished' as const,
        winner: 'black' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);

      const response = await request(app)
        .post(`/api/game/${mockGameId}/bot-move`)
        .expect(400);

      expect(response.body.error).toBe('Bad Request');
      expect(response.body.message).toContain('ya ha finalizado');
      expect(mockedChessEngine.getBotMove).not.toHaveBeenCalled();
    });

    it('debe retornar 503 si Python no está disponible', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4,
        moves: ['e4'],
        status: 'active' as const,
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedChessEngine.getBotMove.mockRejectedValue(
        new Error('Chess engine not running on http://localhost:5000')
      );

      const response = await request(app)
        .post(`/api/game/${mockGameId}/bot-move`)
        .expect(503);

      expect(response.body.error).toBe('Service Unavailable');
      expect(response.body.message).toContain('Chess engine');
    });

    it('debe incluir winner si movimiento del bot termina partida', async () => {
      const mockGame = {
        id: mockGameId,
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
        moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6'],
        status: 'active' as const,
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const finishedGame = {
        ...mockGame,
        status: 'finished' as const,
        winner: 'white' as const,
        moves: [...mockGame.moves, 'Qxf7#']
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedChessEngine.getBotMove.mockResolvedValue({
        move: 'h5f7',
        evaluation: 99.0
      });
      mockedGameManager.makeMove.mockReturnValue(finishedGame);

      const response = await request(app)
        .post(`/api/game/${mockGameId}/bot-move`)
        .expect(200);

      expect(response.body.status).toBe('finished');
      expect(response.body.winner).toBe('white');
    });

    it('debe manejar evaluación negativa del bot', async () => {
      const mockGame = {
        id: mockGameId,
        fen: TEST_FENS.AFTER_E4,
        moves: ['e4'],
        status: 'active' as const,
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.getGame.mockReturnValue(mockGame);
      mockedChessEngine.getBotMove.mockResolvedValue({
        move: 'e7e6',
        evaluation: -1.5
      });
      mockedGameManager.makeMove.mockReturnValue({
        ...mockGame,
        moves: ['e4', 'e6']
      });

      const response = await request(app)
        .post(`/api/game/${mockGameId}/bot-move`)
        .expect(200);

      expect(response.body.evaluation).toBe(-1.5);
    });
  });

  describe('Error handling general', () => {
    it('debe manejar request sin Content-Type JSON', async () => {
      const mockGame = {
        id: 'test-id',
        fen: TEST_FENS.INITIAL,
        status: 'active' as const,
        moves: [],
        winner: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockedGameManager.createGame.mockReturnValue(mockGame);

      await request(app)
        .post('/api/game/start')
        .send('not json')
        .expect(201); // Express parsea body vacío si no es JSON válido
    });

    it('debe retornar mensajes de error descriptivos', async () => {
      mockedGameManager.getGame.mockReturnValue(undefined);

      const response = await request(app)
        .get('/api/game/abc-123')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('statusCode');
    });
  });
});

