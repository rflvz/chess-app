export type GameStatus = 'active' | 'finished';
export type GameWinner = 'white' | 'black' | 'draw' | null;
export type PlayerColor = 'white' | 'black';

export interface GameState {
  gameId: string | null;
  fen: string;
  moves: string[];
  status: GameStatus;
  winner: GameWinner;
  playerColor: PlayerColor;
  isPlayerTurn: boolean;
  lastMove: string | null;
  evaluation: number | null;
  loading: boolean;
  error: string | null;
}

export interface BotMoveResponse {
  gameId: string;
  move: string;
  fen: string;
  evaluation: number;
  status: GameStatus;
  winner?: GameWinner;
}
