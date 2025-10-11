import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ELOSelector } from '../../components/ELOSelector';

describe('ELOSelector', () => {
  const mockOnSelectELO = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar todas las opciones de ELO', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Principiante (~400 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Intermedio (~600 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Avanzado (~800 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Experto (~1000 ELO)')).toBeInTheDocument();
  });

  it('debe mostrar el título y descripción correctos', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Selecciona Dificultad')).toBeInTheDocument();
    expect(screen.getByText('Elige el nivel de dificultad del bot antes de comenzar la partida.')).toBeInTheDocument();
  });

  it('debe seleccionar opción por defecto (400 ELO)', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    const defaultOption = screen.getByText('Principiante (~400 ELO)').closest('div.p-4');
    expect(defaultOption).toHaveClass('border-blue-500');
  });

  it('debe cambiar selección al hacer clic en otra opción', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    // Seleccionar opción diferente
    const intermediateOption = screen.getByText('Intermedio (~600 ELO)').closest('div.p-4');
    fireEvent.click(intermediateOption!);

    // Verificar que cambió la selección
    expect(intermediateOption).toHaveClass('border-blue-500');
    
    // Verificar que la anterior ya no está seleccionada
    const beginnerOption = screen.getByText('Principiante (~400 ELO)').closest('div.p-4');
    expect(beginnerOption).not.toHaveClass('border-blue-500');
  });

  it('debe llamar onSelectELO cuando se confirma selección', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    // Seleccionar opción diferente
    fireEvent.click(screen.getByText('Intermedio (~600 ELO)'));

    // Confirmar
    fireEvent.click(screen.getByText('Iniciar Partida'));

    expect(mockOnSelectELO).toHaveBeenCalledWith(600);
  });

  it('debe llamar onCancel cuando se cancela', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    fireEvent.click(screen.getByText('Cancelar'));

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('debe estar deshabilitado durante loading', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
        loading={true}
      />
    );

    expect(screen.getByText('Creando Partida...')).toBeInTheDocument();
    expect(screen.getByText('Cancelar')).toBeDisabled();
    expect(screen.getByText('Creando Partida...')).toBeDisabled();
  });

  it('no debe permitir cambiar selección durante loading', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
        loading={true}
      />
    );

    // Intentar seleccionar otra opción
    const intermediateOption = screen.getByText('Intermedio (~600 ELO)').closest('div.p-4');
    fireEvent.click(intermediateOption!);

    // Debe mantener la selección por defecto (400)
    const beginnerOption = screen.getByText('Principiante (~400 ELO)').closest('div.p-4');
    expect(beginnerOption).toHaveClass('border-blue-500');
  });

  it('debe mostrar todas las descripciones de dificultad', () => {
    render(
      <ELOSelector
        onSelectELO={mockOnSelectELO}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Nivel básico - Movimientos simples')).toBeInTheDocument();
    expect(screen.getByText('Nivel medio - Estrategia básica')).toBeInTheDocument();
    expect(screen.getByText('Nivel alto - Estrategia compleja')).toBeInTheDocument();
    expect(screen.getByText('Nivel experto - Muy desafiante')).toBeInTheDocument();
  });
});
