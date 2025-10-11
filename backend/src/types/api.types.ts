// Tipos de Request y Response para la API REST

import { GameWinner, GameStatus } from './game.types';

/**
 * Request para iniciar nueva partida
 */
export interface StartGameRequest {
  playerColor?: 'white' | 'black';
  botElo?: number;  // Nivel ELO del bot (200-2000)
}

/**
 * Response al iniciar partida
 */
export interface StartGameResponse {
  gameId: string;
  fen: string;
  status: GameStatus;
}

/**
 * Request para realizar movimiento
 */
export interface MakeMoveRequest {
  move: string; // Notación UCI o SAN
}

/**
 * Response al realizar movimiento
 */
export interface MakeMoveResponse {
  gameId: string;
  fen: string;
  moves: string[];
  status: GameStatus;
  winner?: GameWinner;
  lastMove: string;
}

/**
 * Response de estado de partida
 */
export interface GameStateResponse {
  gameId: string;
  fen: string;
  moves: string[];
  status: GameStatus;
  winner?: GameWinner;
  createdAt: string;
  updatedAt: string;
}

/**
 * Response del movimiento del bot
 */
export interface BotMoveResponse {
  gameId: string;
  move: string;
  fen: string;
  evaluation: number;
  status: GameStatus;
  winner?: GameWinner;
}

/**
 * Error response estándar
 */
export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

