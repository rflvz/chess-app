// Rutas para gestión de partidas

import { Router } from 'express';
import {
  startGame,
  makeMove,
  getGameState,
  getBotMove
} from '../controllers/gameController';

const router = Router();

/**
 * POST /api/game/start
 * Inicia una nueva partida
 */
router.post('/start', startGame);

/**
 * GET /api/game/:id
 * Obtiene el estado de una partida
 */
router.get('/:id', getGameState);

/**
 * POST /api/game/:id/move
 * Realiza un movimiento del jugador
 */
router.post('/:id/move', makeMove);

/**
 * POST /api/game/:id/bot-move
 * Solicita un movimiento del bot
 */
router.post('/:id/bot-move', getBotMove);

export default router;

