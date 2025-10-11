/**
 * Datos de prueba para tests
 * Incluye FENs, movimientos y partidas de ejemplo
 */

import { Game } from '../../types/game.types';

export const TEST_FENS = {
  // Posición inicial
  INITIAL: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  
  // Después de 1.e4
  AFTER_E4: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  
  // Después de 1.e4 e5
  AFTER_E4_E5: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  
  // Mate del tonto (Fool's mate)
  FOOLS_MATE: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
  
  // Mate del pastor (Scholar's mate position)
  SCHOLARS_MATE_SETUP: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
  
  // Empate por ahogado (stalemate)
  STALEMATE: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
  
  // Final de peones
  PAWN_ENDGAME: '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1',
  
  // Insuficiencia de material (K vs K)
  INSUFFICIENT_MATERIAL: '7k/8/8/8/8/8/8/K7 w - - 0 1',
};

export const TEST_MOVES = {
  VALID: {
    E4: 'e2e4',
    E5: 'e7e5',
    NF3: 'g1f3',
    NC6: 'b8c6',
  },
  INVALID: {
    E5_FROM_START: 'e2e5', // Movimiento ilegal desde posición inicial
    RANDOM: 'z9z9',
    OUT_OF_BOUNDS: 'a1a9',
  },
};

export const createMockGame = (overrides?: Partial<Game>): Game => {
  return {
    id: 'test-game-id',
    fen: TEST_FENS.INITIAL,
    moves: [],
    status: 'active',
    winner: null,
    botElo: 400,  // Nivel ELO por defecto para tests
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    ...overrides,
  };
};

export const createMockGameWithMoves = (moves: string[]): Game => {
  return createMockGame({
    moves,
    updatedAt: new Date(),
  });
};

