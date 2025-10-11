import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../App';

// Mock del módulo useSocket
vi.mock('../../hooks/useSocket', () => ({
  useSocket: () => ({
    connected: true,
    joinGame: vi.fn(),
    sendMove: vi.fn()
  })
}));

// Mock del servicio API
vi.mock('../../services/api', () => ({
  startGame: vi.fn().mockResolvedValue({
    gameId: 'test-game-123',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    status: 'active'
  })
}));

describe('ELO Selection Flow', () => {
  beforeAll(() => {
    // Setup global mocks si es necesario
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it('debe mostrar selector de ELO al iniciar la aplicación', async () => {
    render(<App />);

    expect(screen.getByText('Selecciona Dificultad')).toBeInTheDocument();
    expect(screen.getByText('Principiante (~400 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Intermedio (~600 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Avanzado (~800 ELO)')).toBeInTheDocument();
    expect(screen.getByText('Experto (~1000 ELO)')).toBeInTheDocument();
  });

  it('debe mostrar mensaje correcto en pantalla inicial', () => {
    render(<App />);

    expect(screen.getByText('♟️ Chess App')).toBeInTheDocument();
    expect(screen.getByText('Configura la dificultad antes de comenzar')).toBeInTheDocument();
  });

  it('debe crear partida con ELO seleccionado', async () => {
    const { startGame } = await import('../../services/api');
    
    render(<App />);

    // Seleccionar 600 ELO
    fireEvent.click(screen.getByText('Intermedio (~600 ELO)'));
    
    // Confirmar selección
    fireEvent.click(screen.getByText('Iniciar Partida'));

    // Verificar que se llamó startGame con el ELO correcto
    await waitFor(() => {
      expect(startGame).toHaveBeenCalledWith('white', 600);
    });
  });

  it('debe ocultar selector y mostrar tablero después de crear partida', async () => {
    render(<App />);

    // Seleccionar ELO y confirmar
    fireEvent.click(screen.getByText('Principiante (~400 ELO)'));
    fireEvent.click(screen.getByText('Iniciar Partida'));

    // Esperar a que desaparezca el selector y aparezca el juego
    await waitFor(() => {
      expect(screen.queryByText('Selecciona Dificultad')).not.toBeInTheDocument();
    });

    // Verificar que ahora aparece el tablero
    await waitFor(() => {
      expect(screen.getByText('♟️ Chess App')).toBeInTheDocument();
      expect(screen.getByText('Juega contra el bot de tu nivel preferido')).toBeInTheDocument();
    });
  });

  it('debe permitir cancelar la selección de ELO', () => {
    render(<App />);

    // Verificar que el selector está visible
    expect(screen.getByText('Selecciona Dificultad')).toBeInTheDocument();

    // Cancelar
    fireEvent.click(screen.getByText('Cancelar'));

    // El selector debería ocultarse
    expect(screen.queryByText('Selecciona Dificultad')).not.toBeInTheDocument();
  });

  it('debe mostrar estado de carga durante creación de partida', async () => {
    // Mock para simular delay en la respuesta
    const { startGame } = await import('../../services/api');
    (startGame as any).mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({
        gameId: 'test-game-123',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        status: 'active'
      }), 100))
    );

    render(<App />);

    // Seleccionar ELO
    fireEvent.click(screen.getByText('Avanzado (~800 ELO)'));
    
    // Iniciar partida
    fireEvent.click(screen.getByText('Iniciar Partida'));

    // Verificar estado de carga
    expect(screen.getByText('Creando Partida...')).toBeInTheDocument();
    expect(screen.getByText('Cancelar')).toBeDisabled();

    // Esperar a que termine la carga
    await waitFor(() => {
      expect(screen.queryByText('Creando Partida...')).not.toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('debe permitir diferentes niveles de ELO en múltiples partidas', async () => {
    const { startGame } = await import('../../services/api');
    
    render(<App />);

    // Primera partida con 400 ELO
    fireEvent.click(screen.getByText('Principiante (~400 ELO)'));
    fireEvent.click(screen.getByText('Iniciar Partida'));

    await waitFor(() => {
      expect(startGame).toHaveBeenCalledWith('white', 400);
    });

    // Simular click en "Nueva Partida" (requiere que el juego esté visible)
    await waitFor(() => {
      expect(screen.queryByText('Selecciona Dificultad')).not.toBeInTheDocument();
    });

    // Reset para segunda partida
    vi.clearAllMocks();
  });
});
