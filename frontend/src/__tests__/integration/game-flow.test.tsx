import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../../App';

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

describe('Game Flow Integration', () => {
  beforeEach(() => {
    // Reset cualquier estado global
    vi.clearAllMocks();
  });

  it('debe renderizar la aplicación correctamente', () => {
    render(<App />);

    // Verificar que se muestra el título principal
    expect(screen.getByText('♟️ Chess App')).toBeInTheDocument();
    expect(screen.getByText('Juega contra un bot de 400 ELO')).toBeInTheDocument();
  });

  it('debe mostrar el tablero de ajedrez', () => {
    const { container } = render(<App />);

    // Verificar que hay un tablero renderizado
    const chessboard = container.querySelector('.w-full.max-w-2xl');
    expect(chessboard).toBeInTheDocument();
  });

  it('debe mostrar controles del juego', () => {
    render(<App />);

    // Verificar que muestra controles
    expect(screen.getByText('Nueva Partida')).toBeInTheDocument();
  });

  it('debe mostrar historial de movimientos', () => {
    render(<App />);

    // Verificar que muestra el historial
    expect(screen.getByText('Historial de Movimientos')).toBeInTheDocument();
  });

  it('debe mostrar estado del juego', () => {
    render(<App />);

    // Verificar que muestra información de estado
    // Puede ser "Tu turno", "Bot pensando", etc.
    const statusElements = screen.queryAllByText(/turno|pensando|Conectado/i);
    expect(statusElements.length).toBeGreaterThan(0);
  });

  it('debe tener un layout responsivo', () => {
    const { container } = render(<App />);

    // Verificar que usa grid para layout
    const gridLayout = container.querySelector('.grid');
    expect(gridLayout).toBeInTheDocument();
  });
});