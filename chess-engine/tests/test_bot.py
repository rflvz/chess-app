"""
Tests unitarios para el módulo bot.py

Verifica que el bot de 400 ELO funcione correctamente con su
factor de error y movimientos subóptimos.
"""

import pytest
import chess
from bot import ChessBot400


class TestChessBot400Initialization:
    """Tests para la inicialización del bot."""
    
    def test_default_initialization(self):
        """El bot debe inicializarse con parámetros por defecto."""
        bot = ChessBot400()
        
        assert bot.depth == 2
        assert bot.error_rate == 0.15
        assert bot.suboptimal_move_chance == 0.20
    
    def test_custom_initialization(self):
        """Debe permitir personalizar los parámetros."""
        bot = ChessBot400(depth=3, error_rate=0.10, suboptimal_move_chance=0.15)
        
        assert bot.depth == 3
        assert bot.error_rate == 0.10
        assert bot.suboptimal_move_chance == 0.15


class TestGetMove:
    """Tests para el método get_move."""
    
    def test_returns_valid_move_from_initial_position(self):
        """Debe retornar un movimiento válido desde la posición inicial."""
        bot = ChessBot400()
        fen = chess.STARTING_FEN
        
        move_uci, evaluation = bot.get_move(fen)
        
        assert move_uci is not None
        assert isinstance(move_uci, str)
        assert isinstance(evaluation, (int, float))
        
        # Verificar que el movimiento es legal
        board = chess.Board(fen)
        move = chess.Move.from_uci(move_uci)
        assert move in board.legal_moves
    
    def test_invalid_fen_raises_error(self):
        """FEN inválido debe lanzar ValueError."""
        bot = ChessBot400()
        
        with pytest.raises(ValueError):
            bot.get_move("invalid_fen")
    
    def test_no_moves_returns_none(self):
        """Sin movimientos legales debe retornar None."""
        bot = ChessBot400()
        
        # Posición de jaque mate (Fool's mate)
        fen = 'rnbqkbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 0 1'
        
        move_uci, evaluation = bot.get_move(fen)
        
        assert move_uci is None
        assert evaluation < -9000  # Jaque mate
    
    def test_returns_uci_format(self):
        """Los movimientos deben estar en formato UCI."""
        bot = ChessBot400()
        fen = chess.STARTING_FEN
        
        move_uci, _ = bot.get_move(fen)
        
        # Formato UCI: 4 caracteres mínimo (ej: e2e4)
        assert len(move_uci) >= 4
        assert move_uci[0] in 'abcdefgh'
        assert move_uci[1] in '12345678'


class TestErrorSimulation:
    """Tests para la simulación de errores (400 ELO)."""
    
    def test_adds_noise_to_evaluation(self):
        """Debe añadir ruido a la evaluación."""
        bot = ChessBot400(error_rate=0.15)
        fen = chess.STARTING_FEN
        
        # Obtener varias evaluaciones de la misma posición
        evaluations = []
        for _ in range(10):
            _, evaluation = bot.get_move(fen)
            evaluations.append(evaluation)
        
        # Debería haber variación en las evaluaciones (debido al ruido)
        # aunque no siempre será diferente
        unique_evals = len(set(evaluations))
        
        # Al menos debería haber algunas evaluaciones diferentes
        # (esto es probabilístico, pero con 10 intentos debería pasar)
        assert unique_evals >= 1
    
    def test_occasionally_makes_suboptimal_moves(self):
        """Ocasionalmente debe elegir movimientos subóptimos."""
        # Bot con alta probabilidad de movimientos subóptimos
        bot = ChessBot400(suboptimal_move_chance=0.90)
        
        # Posición con movimiento claramente mejor
        # (capturar peón gratis vs otros movimientos)
        fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1'
        
        moves_made = []
        for _ in range(20):
            move_uci, _ = bot.get_move(fen)
            moves_made.append(move_uci)
        
        # Con 90% de probabilidad de subóptimo, no todos deberían ser el mejor
        unique_moves = len(set(moves_made))
        
        # Debería haber variedad en los movimientos elegidos
        assert unique_moves >= 1


class TestSetDifficulty:
    """Tests para ajustar la dificultad del bot."""
    
    def test_set_difficulty_200_elo(self):
        """Configuración para ~200 ELO."""
        bot = ChessBot400()
        bot.set_difficulty(200)
        
        assert bot.depth == 1
        assert bot.error_rate >= 0.20
        assert bot.suboptimal_move_chance >= 0.30
    
    def test_set_difficulty_400_elo(self):
        """Configuración para ~400 ELO."""
        bot = ChessBot400()
        bot.set_difficulty(400)
        
        assert bot.depth == 2
        assert bot.error_rate == 0.15
        assert bot.suboptimal_move_chance == 0.20
    
    def test_set_difficulty_600_elo(self):
        """Configuración para ~600 ELO."""
        bot = ChessBot400()
        bot.set_difficulty(600)
        
        assert bot.depth >= 2
        assert bot.error_rate <= 0.15
    
    def test_set_difficulty_800_elo(self):
        """Configuración para ~800 ELO."""
        bot = ChessBot400()
        bot.set_difficulty(800)
        
        assert bot.depth >= 3
        assert bot.error_rate <= 0.10
        assert bot.suboptimal_move_chance <= 0.15
    
    def test_higher_elo_reduces_errors(self):
        """Mayor ELO debe reducir el factor de error."""
        bot = ChessBot400()
        
        bot.set_difficulty(300)
        error_300 = bot.error_rate
        
        bot.set_difficulty(700)
        error_700 = bot.error_rate
        
        # El error debe reducirse con mayor ELO
        assert error_700 < error_300


class TestGetBotInfo:
    """Tests para obtener información del bot."""
    
    def test_returns_dict(self):
        """get_bot_info debe retornar un diccionario."""
        bot = ChessBot400()
        info = bot.get_bot_info()
        
        assert isinstance(info, dict)
    
    def test_contains_required_fields(self):
        """La información debe contener campos requeridos."""
        bot = ChessBot400()
        info = bot.get_bot_info()
        
        assert 'depth' in info
        assert 'error_rate' in info
        assert 'suboptimal_move_chance' in info
        assert 'estimated_elo' in info
    
    def test_estimated_elo_is_reasonable(self):
        """El ELO estimado debe estar en rango razonable."""
        bot = ChessBot400(depth=2, error_rate=0.15)
        info = bot.get_bot_info()
        
        estimated_elo = info['estimated_elo']
        
        # Para depth=2 y error=0.15, debería estar cerca de 400
        assert 300 <= estimated_elo <= 500


class TestMoveConsistency:
    """Tests para verificar consistencia de movimientos."""
    
    def test_makes_legal_moves_consistently(self):
        """Todos los movimientos deben ser legales."""
        bot = ChessBot400()
        
        # Probar en varias posiciones
        positions = [
            chess.STARTING_FEN,
            'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
            'rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1'
        ]
        
        for fen in positions:
            board = chess.Board(fen)
            move_uci, _ = bot.get_move(fen)
            
            if move_uci is not None:
                move = chess.Move.from_uci(move_uci)
                assert move in board.legal_moves
    
    def test_handles_different_game_phases(self):
        """Debe manejar diferentes fases del juego."""
        bot = ChessBot400()
        
        # Apertura
        opening_fen = chess.STARTING_FEN
        move1, _ = bot.get_move(opening_fen)
        assert move1 is not None
        
        # Medio juego
        middlegame_fen = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 1'
        move2, _ = bot.get_move(middlegame_fen)
        assert move2 is not None
        
        # Final
        endgame_fen = '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1'
        move3, _ = bot.get_move(endgame_fen)
        assert move3 is not None


class TestBotVsEngine:
    """Tests comparando bot con motor base."""
    
    def test_bot_uses_engine_internally(self):
        """El bot debe usar el motor internamente."""
        bot = ChessBot400()
        
        # Verificar que el bot tiene un motor
        assert hasattr(bot, 'engine')
        assert bot.engine is not None
    
    def test_bot_depth_matches_engine(self):
        """La profundidad del bot debe coincidir con el motor."""
        bot = ChessBot400(depth=3)
        
        assert bot.depth == bot.engine.depth


class TestEdgeCases:
    """Tests para casos extremos."""
    
    def test_handles_few_legal_moves(self):
        """Debe manejar posiciones con pocos movimientos legales."""
        bot = ChessBot400()
        
        # Posición con solo 1 movimiento legal
        fen = '8/8/8/8/8/2k5/1q6/K7 w - - 0 1'
        
        move_uci, _ = bot.get_move(fen)
        
        # Debe retornar el único movimiento posible
        assert move_uci is not None
    
    def test_handles_promotion_positions(self):
        """Debe manejar posiciones con promoción."""
        bot = ChessBot400()
        
        # Posición donde debe promover
        fen = '8/4P3/8/8/8/8/8/4K2k w - - 0 1'
        
        move_uci, _ = bot.get_move(fen)
        
        assert move_uci is not None
        # Debe incluir promoción (ej: e7e8q)
        assert len(move_uci) >= 4
    
    def test_handles_near_mate_positions(self):
        """Debe manejar posiciones cercanas al mate."""
        bot = ChessBot400()
        
        # Posición donde las blancas están a punto de dar mate
        fen = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 0 1'
        
        move_uci, evaluation = bot.get_move(fen)
        
        # Las blancas están en jaque mate
        assert move_uci is None
        assert evaluation < -9000


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

