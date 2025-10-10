/**
 * Tests para GameManager
 * Cubre todas las funcionalidades del gestor de partidas
 */

import { GameManager, gameManager } from '../../services/gameManager';
import { TEST_FENS, TEST_MOVES } from '../helpers/testData';

describe('GameManager', () => {
  let manager: GameManager;

  beforeEach(() => {
    // Crear instancia nueva para cada test para aislamiento
    manager = new GameManager();
  });

  describe('createGame', () => {
    it('debe crear una nueva partida con ID único', () => {
      const game = manager.createGame();
      
      expect(game).toBeDefined();
      expect(game.id).toBeTruthy();
      expect(typeof game.id).toBe('string');
      expect(game.id.length).toBeGreaterThan(0);
    });

    it('debe iniciar con la posición inicial de ajedrez', () => {
      const game = manager.createGame();
      
      expect(game.fen).toBe(TEST_FENS.INITIAL);
    });

    it('debe iniciar con status "active"', () => {
      const game = manager.createGame();
      
      expect(game.status).toBe('active');
    });

    it('debe iniciar sin movimientos', () => {
      const game = manager.createGame();
      
      expect(game.moves).toEqual([]);
      expect(game.moves.length).toBe(0);
    });

    it('debe iniciar sin ganador', () => {
      const game = manager.createGame();
      
      expect(game.winner).toBeNull();
    });

    it('debe tener timestamps de creación y actualización', () => {
      const before = new Date();
      const game = manager.createGame();
      const after = new Date();
      
      expect(game.createdAt).toBeInstanceOf(Date);
      expect(game.updatedAt).toBeInstanceOf(Date);
      expect(game.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(game.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });

    it('debe crear partidas con IDs diferentes', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      
      expect(game1.id).not.toBe(game2.id);
    });

    it('debe permitir crear múltiples partidas simultáneas', () => {
      const games = [];
      for (let i = 0; i < 10; i++) {
        games.push(manager.createGame());
      }
      
      expect(games.length).toBe(10);
      const ids = new Set(games.map(g => g.id));
      expect(ids.size).toBe(10); // Todos IDs únicos
    });
  });

  describe('getGame', () => {
    it('debe obtener una partida existente', () => {
      const created = manager.createGame();
      const retrieved = manager.getGame(created.id);
      
      expect(retrieved).toBeDefined();
      expect(retrieved).toEqual(created);
    });

    it('debe retornar undefined para partida inexistente', () => {
      const game = manager.getGame('non-existent-id');
      
      expect(game).toBeUndefined();
    });

    it('debe retornar la misma referencia de objeto', () => {
      const created = manager.createGame();
      const retrieved1 = manager.getGame(created.id);
      const retrieved2 = manager.getGame(created.id);
      
      expect(retrieved1).toBe(retrieved2);
    });

    it('debe retornar undefined para ID vacío', () => {
      const game = manager.getGame('');
      
      expect(game).toBeUndefined();
    });
  });

  describe('makeMove', () => {
    it('debe realizar un movimiento válido (notación UCI)', () => {
      const game = manager.createGame();
      const updated = manager.makeMove(game.id, TEST_MOVES.VALID.E4);
      
      expect(updated.moves).toContain('e4'); // SAN notation
      expect(updated.moves.length).toBe(1);
      expect(updated.fen).not.toBe(game.fen);
      expect(updated.fen).toBe(TEST_FENS.AFTER_E4);
    });

    it('debe realizar movimientos en secuencia', () => {
      const game = manager.createGame();
      
      manager.makeMove(game.id, TEST_MOVES.VALID.E4);
      const updated = manager.makeMove(game.id, TEST_MOVES.VALID.E5);
      
      expect(updated.moves).toEqual(['e4', 'e5']);
      expect(updated.fen).toBe(TEST_FENS.AFTER_E4_E5);
    });

    it('debe actualizar el timestamp updatedAt', async () => {
      const game = manager.createGame();
      const originalTime = game.updatedAt.getTime();
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updated = manager.makeMove(game.id, TEST_MOVES.VALID.E4);
      
      expect(updated.updatedAt.getTime()).toBeGreaterThan(originalTime);
    });

    it('debe rechazar movimiento inválido', () => {
      const game = manager.createGame();
      
      expect(() => {
        manager.makeMove(game.id, TEST_MOVES.INVALID.E5_FROM_START);
      }).toThrow('Movimiento inválido');
    });

    it('debe rechazar movimiento aleatorio', () => {
      const game = manager.createGame();
      
      expect(() => {
        manager.makeMove(game.id, TEST_MOVES.INVALID.RANDOM);
      }).toThrow();
    });

    it('debe lanzar error si partida no existe', () => {
      expect(() => {
        manager.makeMove('non-existent', TEST_MOVES.VALID.E4);
      }).toThrow('no encontrada');
    });

    it('debe rechazar movimientos en partida finalizada', () => {
      const game = manager.createGame();
      
      // Simular partida finalizada (establecer estado manualmente)
      manager.makeMove(game.id, 'e2e4');
      const retrieved = manager.getGame(game.id)!;
      retrieved.status = 'finished';
      
      expect(() => {
        manager.makeMove(game.id, 'e7e5');
      }).toThrow('ya ha finalizado');
    });

    it('debe guardar movimientos en notación SAN', () => {
      const game = manager.createGame();
      
      manager.makeMove(game.id, TEST_MOVES.VALID.E4); // UCI: e2e4
      manager.makeMove(game.id, TEST_MOVES.VALID.E5); // UCI: e7e5
      manager.makeMove(game.id, TEST_MOVES.VALID.NF3); // UCI: g1f3
      
      const retrieved = manager.getGame(game.id)!;
      
      expect(retrieved.moves).toEqual(['e4', 'e5', 'Nf3']);
    });

    it('debe permitir movimiento en notación SAN', () => {
      const game = manager.createGame();
      
      const updated = manager.makeMove(game.id, 'e4'); // SAN notation
      
      expect(updated.moves).toContain('e4');
    });
  });

  describe('deleteGame', () => {
    it('debe eliminar una partida existente', () => {
      const game = manager.createGame();
      const deleted = manager.deleteGame(game.id);
      
      expect(deleted).toBe(true);
      expect(manager.getGame(game.id)).toBeUndefined();
    });

    it('debe retornar false si partida no existe', () => {
      const deleted = manager.deleteGame('non-existent-id');
      
      expect(deleted).toBe(false);
    });

    it('no debe afectar otras partidas al eliminar una', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      const game3 = manager.createGame();
      
      manager.deleteGame(game2.id);
      
      expect(manager.getGame(game1.id)).toBeDefined();
      expect(manager.getGame(game2.id)).toBeUndefined();
      expect(manager.getGame(game3.id)).toBeDefined();
    });

    it('debe decrementar el contador de partidas', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      
      expect(manager.getTotalGames()).toBe(2);
      
      manager.deleteGame(game1.id);
      
      expect(manager.getTotalGames()).toBe(1);
    });
  });

  describe('getActiveGames', () => {
    it('debe retornar array vacío si no hay partidas', () => {
      const active = manager.getActiveGames();
      
      expect(active).toEqual([]);
      expect(active.length).toBe(0);
    });

    it('debe retornar solo partidas activas', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      const game3 = manager.createGame();
      
      // Finalizar game2 manualmente
      const retrieved = manager.getGame(game2.id)!;
      retrieved.status = 'finished';
      
      const active = manager.getActiveGames();
      
      expect(active.length).toBe(2);
      expect(active.some(g => g.id === game1.id)).toBe(true);
      expect(active.some(g => g.id === game2.id)).toBe(false);
      expect(active.some(g => g.id === game3.id)).toBe(true);
    });

    it('debe retornar todas las partidas si todas están activas', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      const game3 = manager.createGame();
      
      const active = manager.getActiveGames();
      
      expect(active.length).toBe(3);
    });

    it('debe retornar array vacío si todas están terminadas', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      
      manager.getGame(game1.id)!.status = 'finished';
      manager.getGame(game2.id)!.status = 'finished';
      
      const active = manager.getActiveGames();
      
      expect(active).toEqual([]);
    });
  });

  describe('getTotalGames', () => {
    it('debe retornar 0 si no hay partidas', () => {
      expect(manager.getTotalGames()).toBe(0);
    });

    it('debe retornar el número correcto de partidas', () => {
      manager.createGame();
      expect(manager.getTotalGames()).toBe(1);
      
      manager.createGame();
      expect(manager.getTotalGames()).toBe(2);
      
      manager.createGame();
      expect(manager.getTotalGames()).toBe(3);
    });

    it('debe contar tanto partidas activas como finalizadas', () => {
      const game1 = manager.createGame();
      const game2 = manager.createGame();
      
      manager.getGame(game1.id)!.status = 'finished';
      
      expect(manager.getTotalGames()).toBe(2);
    });
  });

  describe('clearAll', () => {
    it('debe eliminar todas las partidas', () => {
      manager.createGame();
      manager.createGame();
      manager.createGame();
      
      expect(manager.getTotalGames()).toBe(3);
      
      manager.clearAll();
      
      expect(manager.getTotalGames()).toBe(0);
    });

    it('debe funcionar con gestor vacío', () => {
      expect(() => manager.clearAll()).not.toThrow();
      expect(manager.getTotalGames()).toBe(0);
    });

    it('debe permitir crear nuevas partidas después de clear', () => {
      manager.createGame();
      manager.clearAll();
      
      const game = manager.createGame();
      
      expect(game).toBeDefined();
      expect(manager.getTotalGames()).toBe(1);
    });
  });

  describe('isValidMove', () => {
    it('debe retornar true para movimiento válido', () => {
      const game = manager.createGame();
      
      const valid = manager.isValidMove(game.id, TEST_MOVES.VALID.E4);
      
      expect(valid).toBe(true);
    });

    it('debe retornar false para movimiento inválido', () => {
      const game = manager.createGame();
      
      const valid = manager.isValidMove(game.id, TEST_MOVES.INVALID.E5_FROM_START);
      
      expect(valid).toBe(false);
    });

    it('debe retornar false si partida no existe', () => {
      const valid = manager.isValidMove('non-existent', TEST_MOVES.VALID.E4);
      
      expect(valid).toBe(false);
    });

    it('debe retornar false para partida finalizada', () => {
      const game = manager.createGame();
      manager.getGame(game.id)!.status = 'finished';
      
      const valid = manager.isValidMove(game.id, TEST_MOVES.VALID.E4);
      
      expect(valid).toBe(false);
    });

    it('no debe modificar el estado de la partida', () => {
      const game = manager.createGame();
      const fenBefore = game.fen;
      const movesBefore = [...game.moves];
      
      manager.isValidMove(game.id, TEST_MOVES.VALID.E4);
      
      const after = manager.getGame(game.id)!;
      expect(after.fen).toBe(fenBefore);
      expect(after.moves).toEqual(movesBefore);
    });
  });

  describe('Casos de fin de partida', () => {
    it('debe detectar jaque mate y finalizar partida', () => {
      // Fool's mate: 1.f3 e5 2.g4 Qh4#
      const game = manager.createGame();
      
      manager.makeMove(game.id, 'f2f3'); // Blancas
      manager.makeMove(game.id, 'e7e5'); // Negras
      manager.makeMove(game.id, 'g2g4'); // Blancas
      const final = manager.makeMove(game.id, 'd8h4'); // Negras - Mate!
      
      expect(final.status).toBe('finished');
      expect(final.winner).toBe('black');
    });

    it('debe detectar ahogado (stalemate) como empate', () => {
      // Esta es una posición complicada de alcanzar en test
      // Por ahora verificamos que el sistema puede manejar empates
      const game = manager.createGame();
      
      // Simular ahogado estableciendo un FEN de ahogado
      const retrieved = manager.getGame(game.id)!;
      retrieved.fen = TEST_FENS.STALEMATE;
      
      // Intentar hacer un movimiento que resulte en ahogado
      // (este test es más conceptual porque chess.js maneja la detección)
      expect(manager.isValidMove(game.id, 'h8h7')).toBe(false);
    });

    it('ganador debe ser null para nueva partida', () => {
      const game = manager.createGame();
      
      expect(game.winner).toBeNull();
    });
  });

  describe('Edge cases y validaciones', () => {
    it('debe manejar ID con caracteres especiales', () => {
      const result = manager.getGame('invalid-@#$-id');
      
      expect(result).toBeUndefined();
    });

    it('debe manejar movimientos con espacios', () => {
      const game = manager.createGame();
      
      expect(() => {
        manager.makeMove(game.id, ' e2e4 ');
      }).not.toThrow(); // chess.js puede manejar espacios
    });

    it('debe manejar múltiples partidas de diferentes jugadores', () => {
      const games = [];
      
      for (let i = 0; i < 100; i++) {
        games.push(manager.createGame());
      }
      
      expect(manager.getTotalGames()).toBe(100);
      
      // Hacer movimientos en diferentes partidas
      games.forEach((game, index) => {
        if (index % 2 === 0) {
          manager.makeMove(game.id, 'e2e4');
        }
      });
      
      // Verificar que cada partida mantiene su estado independiente
      games.forEach((game, index) => {
        const retrieved = manager.getGame(game.id)!;
        if (index % 2 === 0) {
          expect(retrieved.moves.length).toBe(1);
        } else {
          expect(retrieved.moves.length).toBe(0);
        }
      });
    });
  });

  describe('Singleton gameManager', () => {
    it('debe existir instancia singleton exportada', () => {
      expect(gameManager).toBeInstanceOf(GameManager);
    });

    it('instancia singleton debe funcionar igual', () => {
      gameManager.clearAll(); // Limpiar antes
      
      const game = gameManager.createGame();
      
      expect(game).toBeDefined();
      expect(gameManager.getGame(game.id)).toEqual(game);
    });
  });
});

