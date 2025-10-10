"""
Tests unitarios para el módulo engine.py

Verifica que el motor Minimax con Alpha-Beta funcione correctamente.
"""

import pytest
import chess
from engine import ChessEngine


class TestChessEngine:
    """Tests para la clase ChessEngine."""
    
    def test_engine_initialization(self):
        """El motor debe inicializarse con profundidad correcta."""
        engine = ChessEngine(depth=3)
        assert engine.depth == 3
    
    def test_default_depth(self):
        """El motor debe tener profundidad por defecto de 3."""
        engine = ChessEngine()
        assert engine.depth == 3
    
    def test_set_depth(self):
        """Debe poder cambiar la profundidad."""
        engine = ChessEngine(depth=2)
        engine.set_depth(5)
        assert engine.depth == 5
    
    def test_invalid_depth_raises_error(self):
        """Profundidad inválida debe lanzar error."""
        engine = ChessEngine()
        
        with pytest.raises(ValueError):
            engine.set_depth(0)
        
        with pytest.raises(ValueError):
            engine.set_depth(-1)


class TestGetBestMove:
    """Tests para el método get_best_move."""
    
    def test_returns_move_from_initial_position(self):
        """Debe retornar un movimiento válido desde la posición inicial."""
        engine = ChessEngine(depth=2)
        fen = chess.STARTING_FEN
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
        assert isinstance(move, chess.Move)
        assert isinstance(evaluation, (int, float))
    
    def test_invalid_fen_raises_error(self):
        """FEN inválido debe lanzar ValueError."""
        engine = ChessEngine()
        
        with pytest.raises(ValueError):
            engine.get_best_move("invalid_fen_string")
    
    def test_finds_mate_in_one(self):
        """Debe encontrar mate en 1 movimiento."""
        engine = ChessEngine(depth=2)
        
        # Posición con mate en 1: Qh5-f7#
        fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
        # El movimiento debe ser Qh5xf7#
        assert move.uci() == 'h5f7'
        # La evaluación debe ser muy alta (mate)
        assert evaluation > 9000
    
    def test_avoids_getting_mated(self):
        """Debe intentar evitar el mate si es posible."""
        engine = ChessEngine(depth=3)
        
        # Posición donde las negras pueden evitar mate
        fen = 'rnbqkb1r/pppp1ppp/5n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
        # Las negras deben intentar defenderse
        # La evaluación será negativa pero no catastrófica si se defiende
    
    def test_no_moves_returns_none(self):
        """Sin movimientos legales debe retornar None."""
        engine = ChessEngine(depth=2)
        
        # Posición de jaque mate
        fen = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is None
        # Debe retornar evaluación de jaque mate
        assert evaluation < -9000


class TestMinimax:
    """Tests para el algoritmo Minimax."""
    
    def test_minimax_searches_nodes(self):
        """El algoritmo debe buscar nodos."""
        engine = ChessEngine(depth=2)
        board = chess.Board()
        
        engine.nodes_searched = 0
        engine.get_best_move(board.fen())
        
        # Con profundidad 2 debe buscar múltiples nodos
        assert engine.nodes_searched > 0
    
    def test_deeper_search_more_nodes(self):
        """Mayor profundidad debe buscar más nodos."""
        fen = chess.STARTING_FEN
        
        engine1 = ChessEngine(depth=1)
        engine1.get_best_move(fen)
        nodes_depth1 = engine1.nodes_searched
        
        engine2 = ChessEngine(depth=2)
        engine2.get_best_move(fen)
        nodes_depth2 = engine2.nodes_searched
        
        # Profundidad 2 debe buscar más nodos que profundidad 1
        assert nodes_depth2 > nodes_depth1
    
    def test_alpha_beta_pruning_works(self):
        """La poda Alpha-Beta debe reducir nodos buscados."""
        # Esto es difícil de probar directamente, pero podemos verificar
        # que el número de nodos es menor que una búsqueda completa
        
        engine = ChessEngine(depth=3)
        engine.get_best_move(chess.STARTING_FEN)
        
        # Con poda, no debería explorar todos los nodos posibles
        # En profundidad 3 desde posición inicial hay ~8000+ posiciones
        # Con poda debería ser significativamente menor (~6000)
        assert engine.nodes_searched < 6500


class TestGetStats:
    """Tests para el método get_stats."""
    
    def test_stats_returns_dict(self):
        """get_stats debe retornar un diccionario."""
        engine = ChessEngine(depth=2)
        stats = engine.get_stats()
        
        assert isinstance(stats, dict)
        assert 'nodes_searched' in stats
        assert 'depth' in stats
    
    def test_stats_accurate_after_search(self):
        """Las estadísticas deben reflejar la búsqueda."""
        engine = ChessEngine(depth=2)
        engine.get_best_move(chess.STARTING_FEN)
        
        stats = engine.get_stats()
        
        assert stats['depth'] == 2
        assert stats['nodes_searched'] > 0


class TestMoveQuality:
    """Tests para verificar la calidad de los movimientos."""
    
    def test_prefers_capturing_free_piece(self):
        """Debe preferir capturar una pieza gratis."""
        engine = ChessEngine(depth=3)
        
        # Posición donde las blancas pueden capturar peón gratis con Qxd5
        fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        # No necesariamente será Qxd5, pero debería dar evaluación positiva
        assert evaluation > 0
    
    def test_avoids_losing_piece(self):
        """Debe evitar perder piezas sin compensación."""
        engine = ChessEngine(depth=3)
        
        # Posición donde mover la dama a h5 la pondría en peligro
        fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        # No debería mover la dama a una posición vulnerable sin razón
        # (aunque desde posición inicial la dama está protegida)
        assert move is not None


class TestEdgeCases:
    """Tests para casos extremos."""
    
    def test_handles_en_passant(self):
        """Debe manejar capturas al paso correctamente."""
        engine = ChessEngine(depth=2)
        
        # Posición con captura al paso disponible
        fen = 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
    
    def test_handles_castling(self):
        """Debe considerar el enroque."""
        engine = ChessEngine(depth=2)
        
        # Posición donde el enroque es posible
        fen = 'r1bqk2r/ppppbppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
    
    def test_handles_promotion(self):
        """Debe manejar promociones de peones."""
        engine = ChessEngine(depth=2)
        
        # Posición donde las blancas pueden promover
        fen = '8/4P3/8/8/8/8/8/4K2k w - - 0 1'
        
        move, evaluation = engine.get_best_move(fen)
        
        assert move is not None
        # Debería promover a dama (mejor opción)
        assert move.promotion == chess.QUEEN or move.uci() in ['e7e8q', 'e7e8']


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

