import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChessGame } from './useChessGame';

describe('useChessGame', () => {
  it('debe inicializar con posición inicial', () => {
    const { result } = renderHook(() => useChessGame());

    expect(result.current.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(result.current.moves).toEqual([]);
    expect(result.current.status).toBe('active');
  });

  it('debe obtener movimientos legales', () => {
    const { result } = renderHook(() => useChessGame());

    const legalMoves = result.current.getLegalMoves('e2');
    expect(legalMoves).toContain('e3');
    expect(legalMoves).toContain('e4');
  });

  // Más tests...
});
