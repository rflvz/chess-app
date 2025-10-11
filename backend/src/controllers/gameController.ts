// Controlador de lógica de negocio para partidas

import { Request, Response } from 'express';
import { z } from 'zod';
import { gameManager } from '../services/gameManager';
import { chessEngineClient } from '../services/chessEngineClient';
import {
  StartGameResponse,
  MakeMoveResponse,
  GameStateResponse,
  BotMoveResponse as ApiBotMoveResponse,
  ErrorResponse
} from '../types/api.types';

// Schemas de validación con Zod
const startGameSchema = z.object({
  playerColor: z.enum(['white', 'black']).optional(),
  botElo: z.number().int().min(200).max(2000).optional().default(400)
});

const makeMoveSchema = z.object({
  move: z.string().min(2).max(5) // e.g., "e2e4" o "e4"
});

/**
 * Inicia una nueva partida
 */
export async function startGame(req: Request, res: Response): Promise<void> {
  try {
    // Validar request
    const validation = startGameSchema.safeParse(req.body);
    
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: validation.error.errors[0].message,
        statusCode: 400
      } as ErrorResponse);
      return;
    }

    const { botElo } = validation.data;

    // Crear partida con nivel de dificultad
    console.log(`🎮 Creando partida con Bot ELO: ${botElo}`);
    const game = gameManager.createGame(botElo);

    const response: StartGameResponse = {
      gameId: game.id,
      fen: game.fen,
      status: game.status
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Error al iniciar partida:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al crear la partida',
      statusCode: 500
    } as ErrorResponse);
  }
}

/**
 * Realiza un movimiento del jugador
 */
export async function makeMove(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validar request
    const validation = makeMoveSchema.safeParse(req.body);
    
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: validation.error.errors[0].message,
        statusCode: 400
      } as ErrorResponse);
      return;
    }

    const { move } = validation.data;

    // Verificar que la partida existe
    const existingGame = gameManager.getGame(id);
    if (!existingGame) {
      res.status(404).json({
        error: 'Not Found',
        message: `Partida ${id} no encontrada`,
        statusCode: 404
      } as ErrorResponse);
      return;
    }

    // Realizar movimiento
    const game = gameManager.makeMove(id, move);

    const response: MakeMoveResponse = {
      gameId: game.id,
      fen: game.fen,
      moves: game.moves,
      status: game.status,
      winner: game.winner || undefined,
      lastMove: game.moves[game.moves.length - 1]
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Bad Request',
        message: error.message,
        statusCode: 400
      } as ErrorResponse);
    } else {
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Error al realizar movimiento',
        statusCode: 500
      } as ErrorResponse);
    }
  }
}

/**
 * Obtiene el estado actual de una partida
 */
export async function getGameState(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const game = gameManager.getGame(id);
    
    if (!game) {
      res.status(404).json({
        error: 'Not Found',
        message: `Partida ${id} no encontrada`,
        statusCode: 404
      } as ErrorResponse);
      return;
    }

    const response: GameStateResponse = {
      gameId: game.id,
      fen: game.fen,
      moves: game.moves,
      status: game.status,
      winner: game.winner || undefined,
      createdAt: game.createdAt.toISOString(),
      updatedAt: game.updatedAt.toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error al obtener estado:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener estado de la partida',
      statusCode: 500
    } as ErrorResponse);
  }
}

/**
 * Solicita movimiento del bot (integración con Python)
 */
export async function getBotMove(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Verificar que la partida existe
    const game = gameManager.getGame(id);
    
    if (!game) {
      res.status(404).json({
        error: 'Not Found',
        message: `Partida ${id} no encontrada`,
        statusCode: 404
      } as ErrorResponse);
      return;
    }

    if (game.status !== 'active') {
      res.status(400).json({
        error: 'Bad Request',
        message: 'La partida ya ha finalizado',
        statusCode: 400
      } as ErrorResponse);
      return;
    }

    // Obtener movimiento del bot desde Python con el ELO configurado
    console.log(`🤖 Solicitando movimiento del bot (ELO: ${game.botElo})`);
    const botResponse = await chessEngineClient.getBotMove(game.fen, game.botElo);

    // Realizar el movimiento del bot
    const updatedGame = gameManager.makeMove(id, botResponse.move);

    const response: ApiBotMoveResponse = {
      gameId: updatedGame.id,
      move: botResponse.move,
      fen: updatedGame.fen,
      evaluation: botResponse.evaluation,
      status: updatedGame.status,
      winner: updatedGame.winner || undefined
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof Error) {
      // Errores específicos del chess engine
      if (error.message.includes('Chess engine')) {
        res.status(503).json({
          error: 'Service Unavailable',
          message: error.message,
          statusCode: 503
        } as ErrorResponse);
        return;
      }

      res.status(400).json({
        error: 'Bad Request',
        message: error.message,
        statusCode: 400
      } as ErrorResponse);
    } else {
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Error al obtener movimiento del bot',
        statusCode: 500
      } as ErrorResponse);
    }
  }
}

