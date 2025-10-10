import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '../../store/gameStore';

describe('GameStore', () => {
  beforeEach(() => {
    // Reset store antes de cada test
    useGameStore.getState().resetGame();
  });

  it('debe inicializar con estado correcto', () => {
    const state = useGameStore.getState();

    expect(state.gameId).toBe(null);
    expect(state.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(state.moves).toEqual([]);
    expect(state.status).toBe('active');
    expect(state.isPlayerTurn).toBe(true);
    expect(state.loading).toBe(false);
    expect(state.error).toBe(null);
    expect(state.winner).toBe(null);
  });

  it('debe actualizar gameId correctamente', () => {
    const { setGameId } = useGameStore.getState();

    setGameId('test-game-id');

    expect(useGameStore.getState().gameId).toBe('test-game-id');
  });

  it('debe actualizar FEN correctamente', () => {
    const { setFen } = useGameStore.getState();

    setFen('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2');

    expect(useGameStore.getState().fen).toBe('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2');
  });

  it('debe añadir movimientos correctamente', () => {
    const { addMove } = useGameStore.getState();

    addMove('e4');
    addMove('e5');

    expect(useGameStore.getState().moves).toEqual(['e4', 'e5']);
  });

  it('debe establecer movimientos completos correctamente', () => {
    const { setMoves } = useGameStore.getState();

    setMoves(['e4', 'e5', 'Nf3']);

    expect(useGameStore.getState().moves).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('debe establecer ganador correctamente', () => {
    const { setWinner } = useGameStore.getState();

    setWinner('white');

    expect(useGameStore.getState().winner).toBe('white');
  });

  it('debe establecer estado de carga correctamente', () => {
    const { setLoading } = useGameStore.getState();

    setLoading(true);

    expect(useGameStore.getState().loading).toBe(true);
  });

  it('debe establecer errores correctamente', () => {
    const { setError } = useGameStore.getState();

    setError('Error de conexión');

    expect(useGameStore.getState().error).toBe('Error de conexión');
  });

  it('debe establecer turno del jugador', () => {
    const { setIsPlayerTurn } = useGameStore.getState();

    setIsPlayerTurn(false);

    expect(useGameStore.getState().isPlayerTurn).toBe(false);
  });

  it('debe establecer evaluación', () => {
    const { setEvaluation } = useGameStore.getState();

    setEvaluation(1.5);

    expect(useGameStore.getState().evaluation).toBe(1.5);
  });

  it('debe resetear el juego correctamente', () => {
    const { setGameId, setFen, setMoves, setError, resetGame } = useGameStore.getState();

    // Establecer algunos valores
    setGameId('test-id');
    setFen('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2');
    setMoves(['e4', 'e5']);
    setError('Error previo');

    // Resetear
    resetGame();

    // Verificar que se reseteo correctamente
    expect(useGameStore.getState().gameId).toBe(null);
    expect(useGameStore.getState().fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(useGameStore.getState().moves).toEqual([]);
    expect(useGameStore.getState().error).toBe(null);
  });
});