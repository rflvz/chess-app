import { useCallback, useEffect } from 'react';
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

  // Callbacks para WebSocket
  const handleGameUpdated = useCallback((data: any) => {
    console.log('Game updated:', data);
    store.setFen(data.fen);
    store.setMoves(data.moves || []);
    store.setStatus(data.status);
    if (data.winner) store.setWinner(data.winner);
    if (data.lastMove) store.setLastMove(data.lastMove);
    store.setIsPlayerTurn(true); // Después de bot, es turno del jugador
    store.setLoading(false);
  }, [store]);

  const handleBotMove = useCallback((data: any) => {
    console.log('Bot moved:', data);
    store.setFen(data.fen);
    store.setLastMove(data.move);
    store.setEvaluation(data.evaluation);
    store.setStatus(data.status);
    if (data.winner) store.setWinner(data.winner);
    store.setIsPlayerTurn(true);
    store.setLoading(false);
  }, [store]);

  const handleError = useCallback((data: any) => {
    console.error('Error:', data);
    store.setError(data.message);
    store.setLoading(false);
    store.setIsPlayerTurn(true);
  }, [store]);

  // Inicializar WebSocket
  const { connected, joinGame, sendMove } = useSocket(
    handleGameUpdated,
    handleBotMove,
    handleError
  );

  // Crear nueva partida
  const createNewGame = async () => {
    try {
      store.setLoading(true);
      store.setError(null);

      const response = await startGame('white');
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

      // Enviar movimiento al backend vía WebSocket
      const moveUci = `${from}${to}${promotion || ''}`;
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
    const moves = chess.moves({ square, verbose: true });
    return moves.map((move) => move.to);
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
