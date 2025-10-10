import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GameStatus } from '../../components/GameStatus';

describe('GameStatus', () => {
  it('debe mostrar estado activo correctamente', () => {
    render(
      <GameStatus
        status="active"
        winner={null}
        isPlayerTurn={true}
        evaluation={null}
        connected={true}
        error={null}
      />
    );

    expect(screen.getByText('♟️ Tu turno')).toBeInTheDocument();
    expect(screen.getByText('Conectado')).toBeInTheDocument();
  });

  it('debe mostrar turno del bot', () => {
    render(
      <GameStatus
        status="active"
        winner={null}
        isPlayerTurn={false}
        evaluation={null}
        connected={true}
        error={null}
      />
    );

    expect(screen.getByText('🤖 Bot pensando...')).toBeInTheDocument();
  });

  it('debe mostrar desconexión', () => {
    render(
      <GameStatus
        status="active"
        winner={null}
        isPlayerTurn={true}
        evaluation={null}
        connected={false}
        error={null}
      />
    );

    expect(screen.getByText('⚠️ Desconectado del servidor')).toBeInTheDocument();
    expect(screen.getByText('Desconectado')).toBeInTheDocument();
  });

  it('debe mostrar error', () => {
    render(
      <GameStatus
        status="active"
        winner={null}
        isPlayerTurn={true}
        evaluation={null}
        connected={true}
        error="Error de conexión"
      />
    );

    expect(screen.getByText(/Error de conexión/)).toBeInTheDocument();
  });

  it('debe mostrar ganador cuando partida termina', () => {
    render(
      <GameStatus
        status="finished"
        winner="white"
        isPlayerTurn={false}
        evaluation={null}
        connected={true}
        error={null}
      />
    );

    expect(screen.getByText('✅ ¡Ganaste!')).toBeInTheDocument();
  });

  it('debe mostrar empate', () => {
    render(
      <GameStatus
        status="finished"
        winner="draw"
        isPlayerTurn={false}
        evaluation={null}
        connected={true}
        error={null}
      />
    );

    expect(screen.getByText('🤝 Empate')).toBeInTheDocument();
  });

  it('debe mostrar evaluación cuando está disponible', () => {
    render(
      <GameStatus
        status="active"
        winner={null}
        isPlayerTurn={false}
        evaluation={1.5}
        connected={true}
        error={null}
      />
    );

    expect(screen.getByText(/Evaluación: \+1\.50/)).toBeInTheDocument();
  });
});