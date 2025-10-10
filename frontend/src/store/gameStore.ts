import { create } from 'zustand';
import { GameState, GameStatus, GameWinner, PlayerColor } from '../types/game.types';

interface GameStore extends GameState {
  // Actions
  setGameId: (gameId: string) => void;
  setFen: (fen: string) => void;
  addMove: (move: string) => void;
  setMoves: (moves: string[]) => void;
  setStatus: (status: GameStatus) => void;
  setWinner: (winner: GameWinner) => void;
  setPlayerColor: (color: PlayerColor) => void;
  setIsPlayerTurn: (isTurn: boolean) => void;
  setLastMove: (move: string | null) => void;
  setEvaluation: (evaluation: number | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetGame: () => void;
}

const initialState: GameState = {
  gameId: null,
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moves: [],
  status: 'active',
  winner: null,
  playerColor: 'white',
  isPlayerTurn: true,
  lastMove: null,
  evaluation: null,
  loading: false,
  error: null,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setGameId: (gameId) => set({ gameId }),
  setFen: (fen) => set({ fen }),
  addMove: (move) => set((state) => ({ moves: [...state.moves, move] })),
  setMoves: (moves) => set({ moves }),
  setStatus: (status) => set({ status }),
  setWinner: (winner) => set({ winner }),
  setPlayerColor: (color) => set({ playerColor: color }),
  setIsPlayerTurn: (isTurn) => set({ isPlayerTurn: isTurn }),
  setLastMove: (move) => set({ lastMove: move }),
  setEvaluation: (evaluation) => set({ evaluation }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  resetGame: () => set(initialState),
}));
