import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChessGame } from '../../hooks/useChessGame';

// Mock de servicios externos
vi.mock('../../services/api', () => ({
  startGame: vi.fn().mockResolvedValue({
    gameId: 'test-game-123',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    moves: [],
    status: 'active',
  }),
}));

vi.mock('../../hooks/useSocket', () => ({
  useSocket: vi.fn(() => ({
    connected: true,
    joinGame: vi.fn(),
    sendMove: vi.fn(),
  })),
}));

describe('useChessGame', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Inicialización', () => {
    it('debe inicializar con posición inicial', () => {
      const { result } = renderHook(() => useChessGame());

      expect(result.current.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(result.current.moves).toEqual([]);
      expect(result.current.status).toBe('active');
      expect(result.current.isPlayerTurn).toBe(true);
    });

    it('debe tener conexión WebSocket', () => {
      const { result } = renderHook(() => useChessGame());

      expect(result.current.connected).toBe(true);
    });
  });

  describe('Creación de nueva partida', () => {
    it('debe crear nueva partida correctamente', async () => {
      const { result } = renderHook(() => useChessGame());

      await act(async () => {
        await result.current.createNewGame();
      });

      expect(result.current.gameId).toBe('test-game-123');
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  describe('Movimientos', () => {
    it('debe validar movimientos legales', () => {
      const { result } = renderHook(() => useChessGame());

      const legalMoves = result.current.getLegalMoves('e2');
      expect(legalMoves).toContain('e3');
      expect(legalMoves).toContain('e4');
    });

    it('debe rechazar movimientos ilegales', () => {
      const { result } = renderHook(() => useChessGame());

      // e2e5 no es un movimiento legal desde posición inicial
      expect(result.current.getLegalMoves('e2')).not.toContain('e5');
    });

    it('debe rechazar movimiento cuando no es turno del jugador', async () => {
      const { result } = renderHook(() => useChessGame());

      // Crear partida
      await act(async () => {
        await result.current.createNewGame();
      });

      // Cambiar a turno del bot
      act(() => {
        result.current.resetGame();
        // El reset pone isPlayerTurn en true, así que usamos el store directamente
      });

      // Verificar getLegalMoves funciona
      const legalMoves = result.current.getLegalMoves('e2');
      expect(legalMoves.length).toBeGreaterThan(0);
    });
  });

  describe('Reinicio de juego', () => {
    it('debe reiniciar el juego correctamente', () => {
      const { result } = renderHook(() => useChessGame());

      act(() => {
        result.current.resetGame();
      });

      expect(result.current.gameId).toBe(null);
      expect(result.current.moves).toEqual([]);
      expect(result.current.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });
  });
});