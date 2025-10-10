/**
 * Tests para ChessEngineClient
 * Prueba la comunicación con el motor Python
 */

import axios, { AxiosError } from 'axios';
import { ChessEngineClient, chessEngineClient } from '../../services/chessEngineClient';
import { TEST_FENS } from '../helpers/testData';

// Mock de axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ChessEngineClient', () => {
  let client: ChessEngineClient;

  beforeEach(() => {
    // Crear instancia nueva para cada test
    client = new ChessEngineClient('http://localhost:5000', 5000);
    
    // Limpiar todos los mocks
    jest.clearAllMocks();
  });

  describe('getBotMove', () => {
    it('debe obtener movimiento válido del motor Python', async () => {
      // Mock respuesta exitosa
      mockedAxios.post.mockResolvedValue({
        data: {
          move: 'e7e5',
          evaluation: 0.15
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const result = await client.getBotMove(TEST_FENS.INITIAL);
      
      expect(result.move).toBe('e7e5');
      expect(result.evaluation).toBe(0.15);
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:5000/get-move',
        { fen: TEST_FENS.INITIAL },
        expect.objectContaining({
          timeout: 5000,
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });

    it('debe retornar evaluación negativa para posición mala', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          move: 'e7e6',
          evaluation: -2.5
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const result = await client.getBotMove(TEST_FENS.AFTER_E4);
      
      expect(result.evaluation).toBe(-2.5);
    });

    it('debe manejar evaluación positiva alta', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          move: 'e7e8q',
          evaluation: 9.5
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const result = await client.getBotMove(TEST_FENS.PAWN_ENDGAME);
      
      expect(result.evaluation).toBeGreaterThan(5);
    });

    it('debe reintentar en caso de timeout', async () => {
      // Mock: falla 2 veces por timeout, éxito en el 3er intento
      mockedAxios.post
        .mockRejectedValueOnce({
          code: 'ETIMEDOUT',
          message: 'timeout',
          isAxiosError: true
        } as AxiosError)
        .mockRejectedValueOnce({
          code: 'ETIMEDOUT',
          message: 'timeout',
          isAxiosError: true
        } as AxiosError)
        .mockResolvedValueOnce({
          data: { move: 'e7e5', evaluation: 0.1 },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any
        });

      const result = await client.getBotMove(TEST_FENS.INITIAL);
      
      expect(mockedAxios.post).toHaveBeenCalledTimes(3);
      expect(result.move).toBe('e7e5');
    });

    it('debe lanzar error si Python no está disponible después de reintentos', async () => {
      mockedAxios.post.mockRejectedValue({
        code: 'ECONNREFUSED',
        message: 'Connection refused',
        isAxiosError: true
      } as AxiosError);

      await expect(
        client.getBotMove(TEST_FENS.INITIAL)
      ).rejects.toThrow('Chess engine not running');
    });

    it('debe lanzar error si timeout en todos los reintentos', async () => {
      mockedAxios.post.mockRejectedValue({
        code: 'ETIMEDOUT',
        message: 'timeout',
        isAxiosError: true
      } as AxiosError);

      await expect(
        client.getBotMove(TEST_FENS.INITIAL)
      ).rejects.toThrow('Chess engine timeout');
    });

    it('debe manejar error 500 del motor Python', async () => {
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 500,
          data: 'Internal server error',
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        },
        isAxiosError: true
      } as AxiosError);

      await expect(
        client.getBotMove('invalid-fen')
      ).rejects.toThrow('Chess engine error');
    });

    it('debe manejar error 400 (FEN inválido)', async () => {
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 400,
          data: 'Invalid FEN',
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        },
        isAxiosError: true
      } as AxiosError);

      await expect(
        client.getBotMove('bad-fen')
      ).rejects.toThrow();
    });

    it('debe esperar con backoff exponencial entre reintentos', async () => {
      const sleepSpy = jest.spyOn(global, 'setTimeout');
      
      mockedAxios.post
        .mockRejectedValueOnce({
          code: 'ETIMEDOUT',
          isAxiosError: true
        } as AxiosError)
        .mockRejectedValueOnce({
          code: 'ETIMEDOUT',
          isAxiosError: true
        } as AxiosError)
        .mockResolvedValueOnce({
          data: { move: 'e7e5', evaluation: 0.1 },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any
        });

      await client.getBotMove(TEST_FENS.INITIAL);
      
      // Debe haber llamado setTimeout para los delays
      expect(sleepSpy).toHaveBeenCalled();
      
      sleepSpy.mockRestore();
    });

    it('debe enviar FEN correcto en el request', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const testFen = TEST_FENS.AFTER_E4_E5;
      await client.getBotMove(testFen);
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        { fen: testFen },
        expect.any(Object)
      );
    });

    it('debe respetar el timeout configurado', async () => {
      const customClient = new ChessEngineClient('http://localhost:5000', 3000);
      
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      await customClient.getBotMove(TEST_FENS.INITIAL);
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          timeout: 3000
        })
      );
    });
  });

  describe('isAvailable', () => {
    it('debe retornar true si Python está disponible', async () => {
      mockedAxios.get.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: {},
        headers: {},
        config: {} as any
      });
      
      const available = await client.isAvailable();
      
      expect(available).toBe(true);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:5000/health',
        { timeout: 2000 }
      );
    });

    it('debe retornar false si Python no responde', async () => {
      mockedAxios.get.mockRejectedValue({
        code: 'ECONNREFUSED',
        isAxiosError: true
      } as AxiosError);
      
      const available = await client.isAvailable();
      
      expect(available).toBe(false);
    });

    it('debe retornar false si hay timeout', async () => {
      mockedAxios.get.mockRejectedValue({
        code: 'ETIMEDOUT',
        isAxiosError: true
      } as AxiosError);
      
      const available = await client.isAvailable();
      
      expect(available).toBe(false);
    });

    it('debe retornar false para cualquier error', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Network error'));
      
      const available = await client.isAvailable();
      
      expect(available).toBe(false);
    });

    it('debe usar timeout más corto que getBotMove', async () => {
      mockedAxios.get.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: {},
        headers: {},
        config: {} as any
      });
      
      await client.isAvailable();
      
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.any(String),
        { timeout: 2000 }
      );
    });
  });

  describe('Configuración de cliente', () => {
    it('debe usar URL por defecto si no se proporciona', () => {
      const defaultClient = new ChessEngineClient();
      
      // Verificar que existe (no podemos probar la URL privada sin hacer request)
      expect(defaultClient).toBeInstanceOf(ChessEngineClient);
    });

    it('debe aceptar URL personalizada', async () => {
      const customClient = new ChessEngineClient('http://custom:8000');
      
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      await customClient.getBotMove(TEST_FENS.INITIAL);
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://custom:8000/get-move',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('debe aceptar timeout personalizado', async () => {
      const customClient = new ChessEngineClient('http://localhost:5000', 10000);
      
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      await customClient.getBotMove(TEST_FENS.INITIAL);
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ timeout: 10000 })
      );
    });
  });

  describe('Manejo de errores avanzado', () => {
    it('debe manejar error sin código específico', async () => {
      mockedAxios.post.mockRejectedValue({
        message: 'Unknown error',
        isAxiosError: true
      } as AxiosError);

      await expect(
        client.getBotMove(TEST_FENS.INITIAL)
      ).rejects.toThrow();
    });

    it('debe manejar error no-axios', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Non-axios error'));

      await expect(
        client.getBotMove(TEST_FENS.INITIAL)
      ).rejects.toThrow();
    });

    it('debe manejar respuesta malformada del Python', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          // Falta el campo 'move'
          evaluation: 0.15
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const result = await client.getBotMove(TEST_FENS.INITIAL);
      
      // Debe retornar undefined para move si falta
      expect(result.move).toBeUndefined();
    });
  });

  describe('Singleton chessEngineClient', () => {
    it('debe existir instancia singleton exportada', () => {
      expect(chessEngineClient).toBeInstanceOf(ChessEngineClient);
    });

    it('instancia singleton debe poder hacer requests', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const result = await chessEngineClient.getBotMove(TEST_FENS.INITIAL);
      
      expect(result).toBeDefined();
      expect(result.move).toBeTruthy();
    });
  });

  describe('Performance y límites', () => {
    it('debe manejar múltiples requests simultáneos', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const requests = [];
      for (let i = 0; i < 10; i++) {
        requests.push(client.getBotMove(TEST_FENS.INITIAL));
      }

      const results = await Promise.all(requests);
      
      expect(results.length).toBe(10);
      expect(mockedAxios.post).toHaveBeenCalledTimes(10);
    });

    it('debe manejar FEN muy largo', async () => {
      const longFen = TEST_FENS.INITIAL + ' extra data that should be handled';
      
      mockedAxios.post.mockResolvedValue({
        data: { move: 'e7e5', evaluation: 0.15 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      await client.getBotMove(longFen);
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        { fen: longFen },
        expect.any(Object)
      );
    });
  });
});

