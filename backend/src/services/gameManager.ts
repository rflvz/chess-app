// Gestor de partidas en memoria

import { Chess } from 'chess.js';
import { v4 as uuidv4 } from 'uuid';
import { Game, GameStatus, GameWinner } from '../types/game.types';

/**
 * Clase para gestionar partidas de ajedrez en memoria
 */
export class GameManager {
  private games: Map<string, Game>;

  constructor() {
    this.games = new Map();
  }

  /**
   * Crea una nueva partida
   * @param botElo - Nivel ELO del bot (default: 400)
   * @returns Partida creada
   */
  createGame(botElo: number = 400): Game {
    const id = uuidv4();
    const chess = new Chess();
    
    // Validar rango de ELO
    const validatedElo = Math.max(200, Math.min(2000, botElo));
    
    const game: Game = {
      id,
      fen: chess.fen(),
      moves: [],
      status: 'active' as GameStatus,
      winner: null,
      botElo: validatedElo,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.games.set(id, game);
    console.log(`✅ Partida creada: ${id} (Bot ELO: ${validatedElo})`);
    
    return game;
  }

  /**
   * Obtiene una partida por ID
   * @param gameId - ID de la partida
   * @returns Partida o undefined si no existe
   */
  getGame(gameId: string): Game | undefined {
    return this.games.get(gameId);
  }

  /**
   * Realiza un movimiento en una partida
   * @param gameId - ID de la partida
   * @param move - Movimiento en notación UCI o SAN
   * @returns Partida actualizada
   * @throws Error si la partida no existe o el movimiento es inválido
   */
  makeMove(gameId: string, move: string): Game {
    const game = this.games.get(gameId);
    
    if (!game) {
      throw new Error(`Partida ${gameId} no encontrada`);
    }

    if (game.status !== 'active') {
      throw new Error('La partida ya ha finalizado');
    }

    // Validar y ejecutar movimiento
    const chess = new Chess(game.fen);
    console.log(`      🔧 GameManager: Movimiento "${move}" en FEN: ${game.fen.substring(0, 50)}...`);
    const result = chess.move(move);

    if (!result) {
      throw new Error(`Movimiento inválido: ${move}`);
    }
    
    console.log(`      ✅ Chess.js procesó: ${result.san} (promotion: ${result.promotion || 'none'})`);

    // Actualizar partida
    game.fen = chess.fen();
    game.moves.push(result.san); // Guardar en notación SAN
    game.updatedAt = new Date();

    // Verificar fin de partida
    if (chess.isGameOver()) {
      game.status = 'finished';
      game.winner = this.determineWinner(chess);
      console.log(`🏁 Partida ${gameId} finalizada. Ganador: ${game.winner || 'empate'}`);
    }

    return game;
  }

  /**
   * Determina el ganador de una partida terminada
   * @param chess - Instancia de Chess.js
   * @returns Ganador ('white', 'black', 'draw')
   */
  private determineWinner(chess: Chess): GameWinner {
    if (chess.isCheckmate()) {
      // Si es jaque mate, gana el que acaba de mover
      return chess.turn() === 'w' ? 'black' : 'white';
    }
    
    // Empate por ahogado, insuficiencia de material, etc.
    return 'draw';
  }

  /**
   * Elimina una partida de la memoria
   * @param gameId - ID de la partida
   * @returns true si se eliminó, false si no existía
   */
  deleteGame(gameId: string): boolean {
    const deleted = this.games.delete(gameId);
    if (deleted) {
      console.log(`🗑️  Partida ${gameId} eliminada`);
    }
    return deleted;
  }

  /**
   * Obtiene todas las partidas activas
   * @returns Array de partidas activas
   */
  getActiveGames(): Game[] {
    return Array.from(this.games.values()).filter(game => game.status === 'active');
  }

  /**
   * Obtiene el número total de partidas en memoria
   * @returns Cantidad de partidas
   */
  getTotalGames(): number {
    return this.games.size;
  }

  /**
   * Limpia todas las partidas de la memoria
   * Útil para testing o mantenimiento
   */
  clearAll(): void {
    const count = this.games.size;
    this.games.clear();
    console.log(`🧹 ${count} partidas eliminadas de la memoria`);
  }

  /**
   * Valida si un movimiento es legal en una partida
   * @param gameId - ID de la partida
   * @param move - Movimiento a validar
   * @returns true si es válido, false si no
   */
  isValidMove(gameId: string, move: string): boolean {
    const game = this.games.get(gameId);
    
    if (!game || game.status !== 'active') {
      return false;
    }

    try {
      const chess = new Chess(game.fen);
      const result = chess.move(move);
      return result !== null;
    } catch {
      return false;
    }
  }
}

// Instancia singleton del gestor
export const gameManager = new GameManager();

