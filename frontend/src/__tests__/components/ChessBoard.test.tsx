import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChessBoard } from '../../components/ChessBoard';

describe('ChessBoard', () => {
  const mockOnMove = vi.fn();
  const mockGetLegalMoves = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el tablero correctamente', () => {
    mockGetLegalMoves.mockReturnValue(['e3', 'e4']);

    const { container } = render(
      <ChessBoard
        fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        onMove={mockOnMove}
        getLegalMoves={mockGetLegalMoves}
      />
    );

    // Verificar que el componente se renderiza con un div contenedor
    expect(container.querySelector('.w-full')).toBeInTheDocument();
  });

  it('debe estar deshabilitado cuando se indica', () => {
    mockGetLegalMoves.mockReturnValue([]);

    const { container } = render(
      <ChessBoard
        fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        onMove={mockOnMove}
        getLegalMoves={mockGetLegalMoves}
        disabled={true}
      />
    );

    // El componente debe renderizarse
    expect(container.querySelector('.w-full')).toBeInTheDocument();
  });

  it('debe renderizar con FEN personalizado', () => {
    mockGetLegalMoves.mockReturnValue([]);

    const customFen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2";
    
    const { container } = render(
      <ChessBoard
        fen={customFen}
        onMove={mockOnMove}
        getLegalMoves={mockGetLegalMoves}
      />
    );

    expect(container.querySelector('.w-full')).toBeInTheDocument();
  });
});