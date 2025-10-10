// Exportación centralizada de todos los tipos

// Game types
export type { Game, GameStatus, GameWinner, PlayerColor, Move, CreateGameData } from './game.types';
export type { BotMoveResponse } from './game.types';

// API types
export type {
  StartGameRequest,
  StartGameResponse,
  MakeMoveRequest,
  MakeMoveResponse,
  GameStateResponse,
  ErrorResponse
} from './api.types';

// Renombrar BotMoveResponse de API para evitar conflicto
export type { BotMoveResponse as ApiBotMoveResponse } from './api.types';

