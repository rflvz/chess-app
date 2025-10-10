import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MoveHistory } from '../../components/MoveHistory';

describe('MoveHistory', () => {
  it('debe mostrar lista vacía cuando no hay movimientos', () => {
    render(<MoveHistory moves={[]} />);

    expect(screen.getByText('Historial de Movimientos')).toBeInTheDocument();
    expect(screen.getByText('No hay movimientos aún')).toBeInTheDocument();
  });

  it('debe mostrar movimientos en pares (blancas/negras)', () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'];

    render(<MoveHistory moves={moves} />);

    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('e4')).toBeInTheDocument();
    expect(screen.getByText('e5')).toBeInTheDocument();

    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('Nf3')).toBeInTheDocument();
    expect(screen.getByText('Nc6')).toBeInTheDocument();

    expect(screen.getByText('3.')).toBeInTheDocument();
    expect(screen.getByText('Bc4')).toBeInTheDocument();
  });

  it('debe mostrar movimiento impar sin respuesta negra', () => {
    const moves = ['e4', 'e5', 'Nf3'];

    render(<MoveHistory moves={moves} />);

    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('e4')).toBeInTheDocument();
    expect(screen.getByText('e5')).toBeInTheDocument();

    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('Nf3')).toBeInTheDocument();
  });

  it('debe mostrar múltiples movimientos correctamente', () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'];

    render(<MoveHistory moves={moves} />);

    // Verificar números de movimientos
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('3.')).toBeInTheDocument();

    // Verificar que todos los movimientos aparecen
    moves.forEach(move => {
      expect(screen.getByText(move)).toBeInTheDocument();
    });
  });
});