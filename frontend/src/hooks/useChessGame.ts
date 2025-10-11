import { useCallback } from 'react';
import { Chess } from 'chess.js';
import { useSocket } from './useSocket';
import { useGameStore } from '../store/gameStore';
import { startGame } from '../services/api';

export function useChessGame() {
  const store = useGameStore();
  const chess = new Chess();

  // Cargar posición actual desde el store
  if (store.fen) {
    chess.load(store.fen);
  }

  // Callbacks para WebSocket (sin dependencias para evitar recreación)
  const handleGameUpdated = useCallback((data: any) => {
    console.log('Game updated:', data);
    const currentStore = useGameStore.getState();
    currentStore.setFen(data.fen);
    currentStore.setMoves(data.moves || []);
    currentStore.setStatus(data.status);
    if (data.winner) currentStore.setWinner(data.winner);
    if (data.lastMove) currentStore.setLastMove(data.lastMove);
    currentStore.setIsPlayerTurn(true); // Después de bot, es turno del jugador
    currentStore.setLoading(false);
  }, []);

  const handleBotMove = useCallback((data: any) => {
    console.log('Bot moved:', data);
    const currentStore = useGameStore.getState();
    currentStore.setFen(data.fen);
    currentStore.setLastMove(data.move);
    currentStore.setEvaluation(data.evaluation);
    currentStore.setStatus(data.status);
    if (data.winner) currentStore.setWinner(data.winner);
    currentStore.setIsPlayerTurn(true);
    currentStore.setLoading(false);
  }, []);

  const handleError = useCallback((data: any) => {
    console.error('Error:', data);
    const currentStore = useGameStore.getState();
    currentStore.setError(data.message);
    currentStore.setLoading(false);
    currentStore.setIsPlayerTurn(true);
  }, []);

  // Inicializar WebSocket
  const { connected, joinGame, sendMove } = useSocket(
    handleGameUpdated,
    handleBotMove,
    handleError
  );

  // Crear nueva partida
  const createNewGame = async (botElo?: number) => {
    try {
      store.setLoading(true);
      store.setError(null);

      const response = await startGame('white', botElo);
      store.setGameId(response.gameId);
      store.setFen(response.fen);
      store.setMoves([]);
      store.setStatus('active');
      store.setWinner(null);
      store.setIsPlayerTurn(true);

      // Unirse a la partida vía WebSocket
      joinGame(response.gameId);

      store.setLoading(false);
    } catch (error: any) {
      console.error('Error creating game:', error);
      store.setError(error.message || 'Error al crear partida');
      store.setLoading(false);
    }
  };

  // Hacer movimiento
  const makeMove = (from: string, to: string, promotion?: string) => {
    if (!store.gameId) {
      store.setError('No hay partida activa');
      return false;
    }

    if (!store.isPlayerTurn) {
      store.setError('No es tu turno');
      return false;
    }

    if (store.status !== 'active') {
      store.setError('La partida ha terminado');
      return false;
    }

    try {
      // Log de depuración
      console.log('📤 makeMove:', { from, to, promotion });

      // Validar movimiento localmente con chess.js
      const move = chess.move({
        from,
        to,
        promotion: promotion || 'q',
      });

      if (move === null) {
        store.setError('Movimiento inválido');
        return false;
      }

      console.log('✅ Movimiento validado:', move.san, { promotion: move.promotion });

      // Enviar movimiento al backend vía WebSocket
      // IMPORTANTE: Si chess.js validó una promoción, SIEMPRE incluir la letra
      const promotionLetter = move.promotion || promotion || '';
      const moveUci = `${from}${to}${promotionLetter}`;
      console.log('📡 Enviando UCI:', moveUci, '(promotion:', promotionLetter, ')');
      sendMove(store.gameId, moveUci);

      // Optimistic update
      store.setIsPlayerTurn(false);
      store.setLoading(true);
      store.setError(null);

      return true;
    } catch (error: any) {
      console.error('Error making move:', error);
      store.setError(error.message || 'Error al realizar movimiento');
      return false;
    }
  };

  // Obtener movimientos legales para una casilla
  const getLegalMoves = (square: string): string[] => {
    const moves = chess.moves({ square: square as any, verbose: true });
    return moves.map((move: any) => move.to);
  };

  // Reset game
  const resetGame = () => {
    store.resetGame();
    chess.reset();
  };

  return {
    // Estado
    gameId: store.gameId,
    fen: store.fen,
    moves: store.moves,
    status: store.status,
    winner: store.winner,
    isPlayerTurn: store.isPlayerTurn,
    lastMove: store.lastMove,
    evaluation: store.evaluation,
    loading: store.loading,
    error: store.error,
    connected,

    // Acciones
    createNewGame,
    makeMove,
    getLegalMoves,
    resetGame,
  };
}
