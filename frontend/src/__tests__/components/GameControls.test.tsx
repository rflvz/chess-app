import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameControls } from '../../components/GameControls';

describe('GameControls', () => {
  const mockOnNewGame = vi.fn();
  const mockOnReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el botón de nueva partida cuando gameActive es true', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={false}
        gameActive={true}
      />
    );

    expect(screen.getByText('Nueva Partida')).toBeInTheDocument();
    expect(screen.getByText('Reiniciar')).toBeInTheDocument();
  });

  it('debe renderizar el botón de iniciar cuando gameActive es false', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={false}
        gameActive={false}
      />
    );

    expect(screen.getByText('Iniciar Partida')).toBeInTheDocument();
  });

  it('debe mostrar estado de carga cuando loading es true', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={true}
        gameActive={true}
      />
    );

    expect(screen.getByText('Creando...')).toBeInTheDocument();
  });

  it('debe llamar onNewGame cuando se hace clic en el botón', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={false}
        gameActive={true}
      />
    );

    const button = screen.getByText('Nueva Partida');
    fireEvent.click(button);

    expect(mockOnNewGame).toHaveBeenCalledTimes(1);
  });

  it('debe deshabilitar botones cuando loading es true', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={true}
        gameActive={true}
      />
    );

    const button = screen.getByText('Creando...');
    expect(button).toBeDisabled();
  });

  it('debe mostrar solo el botón de iniciar cuando no hay partida activa', () => {
    render(
      <GameControls
        onNewGame={mockOnNewGame}
        onReset={mockOnReset}
        loading={false}
        gameActive={false}
      />
    );

    expect(screen.getByText('Iniciar Partida')).toBeInTheDocument();
    expect(screen.queryByText('Reiniciar')).not.toBeInTheDocument();
  });
});