// Tipos relacionados con el juego de ajedrez

/**
 * Estados posibles de una partida
 */
export type GameStatus = 'active' | 'finished' | 'abandoned';

/**
 * Ganador de una partida
 */
export type GameWinner = 'white' | 'black' | 'draw' | null;

/**
 * Color del jugador
 */
export type PlayerColor = 'white' | 'black';

/**
 * Movimiento de ajedrez
 */
export interface Move {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  uci: string;
}

/**
 * Partida de ajedrez completa
 */
export interface Game {
  id: string;
  fen: string;
  moves: string[];
  status: GameStatus;
  winner: GameWinner;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Datos para crear una nueva partida
 */
export interface CreateGameData {
  playerColor?: PlayerColor;
}

/**
 * Response del motor Python al pedir un movimiento
 */
export interface BotMoveResponse {
  move: string;
  evaluation: number;
}

