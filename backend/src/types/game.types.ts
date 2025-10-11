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
  botElo: number;  // Nivel ELO del bot para esta partida
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Datos para crear una nueva partida
 */
export interface CreateGameData {
  playerColor?: PlayerColor;
  botElo?: number;  // Nivel ELO del bot (default: 400)
}

/**
 * Response del motor Python al pedir un movimiento
 */
export interface BotMoveResponse {
  move: string;
  evaluation: number;
}

