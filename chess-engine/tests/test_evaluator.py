"""
Tests unitarios para el módulo evaluator.py

Verifica que la función de evaluación funcione correctamente para
diferentes posiciones de ajedrez.
"""

import pytest
import chess
from evaluator import (
    evaluate_position, 
    get_material_balance, 
    get_piece_count,
    PIECE_VALUES
)


class TestEvaluatePosition:
    """Tests para la función de evaluación principal."""
    
    def test_initial_position_is_balanced(self):
        """La posición inicial debe tener evaluación cercana a 0."""
        board = chess.Board()
        evaluation = evaluate_position(board)
        
        # La posición inicial debe estar equilibrada
        # Permitimos un pequeño margen por la tabla de posición de peones
        assert -0.5 <= evaluation <= 0.5
    
    def test_white_checkmate_returns_high_value(self):
        """Jaque mate a las negras debe retornar valor muy alto."""
        # Mate del pastor (Scholar's mate)
        board = chess.Board()
        moves = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']
        
        for move in moves:
            board.push(chess.Move.from_uci(move))
        
        evaluation = evaluate_position(board)
        
        # Jaque mate debe ser un valor muy alto para las blancas
        assert evaluation > 9000
    
    def test_black_checkmate_returns_low_value(self):
        """Jaque mate a las blancas debe retornar valor muy bajo."""
        # Fool's mate (mate del tonto)
        board = chess.Board()
        moves = ['f2f3', 'e7e5', 'g2g4', 'd8h4']
        
        for move in moves:
            board.push(chess.Move.from_uci(move))
        
        evaluation = evaluate_position(board)
        
        # Jaque mate debe ser un valor muy bajo para las negras
        assert evaluation < -9000
    
    def test_stalemate_returns_zero(self):
        """Tablas por ahogado debe retornar 0."""
        # Posición de ahogado simple
        board = chess.Board('7k/8/6Q1/8/8/8/8/K7 b - - 0 1')
        
        evaluation = evaluate_position(board)
        
        assert evaluation == 0.0
    
    def test_white_material_advantage(self):
        """Ventaja material de blancas debe dar evaluación positiva."""
        # Blancas con dama extra
        board = chess.Board('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
        board.remove_piece_at(chess.D8)  # Quitar dama negra
        
        evaluation = evaluate_position(board)
        
        # Debería estar cerca de +9 (valor de la dama)
        assert evaluation >= 8.5  # Con bonificaciones de posición puede variar
    
    def test_black_material_advantage(self):
        """Ventaja material de negras debe dar evaluación negativa."""
        # Negras con torre extra
        board = chess.Board()
        board.remove_piece_at(chess.A1)  # Quitar torre blanca
        
        evaluation = evaluate_position(board)
        
        # Debería estar cerca de -5 (valor de la torre)
        assert evaluation <= -4.5


class TestMaterialBalance:
    """Tests para la función de balance de material."""
    
    def test_initial_position_material_is_balanced(self):
        """La posición inicial debe tener balance de material = 0."""
        board = chess.Board()
        balance = get_material_balance(board)
        
        assert balance == 0.0
    
    def test_white_extra_pawn(self):
        """Blancas con peón extra debe dar balance +1."""
        board = chess.Board()
        board.remove_piece_at(chess.A7)  # Quitar peón negro
        
        balance = get_material_balance(board)
        
        assert balance == 1.0
    
    def test_black_extra_knight(self):
        """Negras con caballo extra debe dar balance -3."""
        board = chess.Board()
        board.remove_piece_at(chess.B1)  # Quitar caballo blanco
        
        balance = get_material_balance(board)
        
        assert balance == -3.0
    
    def test_equal_trades_maintain_balance(self):
        """Intercambios iguales deben mantener el balance."""
        board = chess.Board()
        
        # Quitar un caballo de cada bando
        board.remove_piece_at(chess.B1)  # Caballo blanco
        board.remove_piece_at(chess.B8)  # Caballo negro
        
        balance = get_material_balance(board)
        
        assert balance == 0.0


class TestGetPieceCount:
    """Tests para la función de conteo de piezas."""
    
    def test_initial_pawn_count(self):
        """Debe haber 8 peones de cada color al inicio."""
        board = chess.Board()
        
        white_pawns = get_piece_count(board, chess.PAWN, chess.WHITE)
        black_pawns = get_piece_count(board, chess.PAWN, chess.BLACK)
        
        assert white_pawns == 8
        assert black_pawns == 8
    
    def test_initial_queen_count(self):
        """Debe haber 1 dama de cada color al inicio."""
        board = chess.Board()
        
        white_queens = get_piece_count(board, chess.QUEEN, chess.WHITE)
        black_queens = get_piece_count(board, chess.QUEEN, chess.BLACK)
        
        assert white_queens == 1
        assert black_queens == 1
    
    def test_count_after_capture(self):
        """El conteo debe reflejar las capturas."""
        board = chess.Board()
        
        # Hacer un intercambio de peones
        board.push(chess.Move.from_uci('e2e4'))
        board.push(chess.Move.from_uci('d7d5'))
        board.push(chess.Move.from_uci('e4d5'))
        
        white_pawns = get_piece_count(board, chess.PAWN, chess.WHITE)
        black_pawns = get_piece_count(board, chess.PAWN, chess.BLACK)
        
        assert white_pawns == 8  # Sigue teniendo 8 (capturó 1, perdió 0)
        assert black_pawns == 7  # Perdió 1


class TestPieceValues:
    """Tests para verificar los valores de las piezas."""
    
    def test_piece_values_are_correct(self):
        """Verificar que los valores de las piezas sean correctos."""
        assert PIECE_VALUES[chess.PAWN] == 1
        assert PIECE_VALUES[chess.KNIGHT] == 3
        assert PIECE_VALUES[chess.BISHOP] == 3
        assert PIECE_VALUES[chess.ROOK] == 5
        assert PIECE_VALUES[chess.QUEEN] == 9
        assert PIECE_VALUES[chess.KING] == 0


class TestPositionalEvaluation:
    """Tests para la evaluación posicional (tabla de peones)."""
    
    def test_advanced_pawn_is_better(self):
        """Un peón avanzado debe tener mejor evaluación."""
        # Peón en fila 2 (inicial)
        board1 = chess.Board('8/8/8/8/8/8/4P3/8 w - - 0 1')
        eval1 = evaluate_position(board1)
        
        # Peón en fila 6 (avanzado)
        board2 = chess.Board('8/8/4P3/8/8/8/8/8 w - - 0 1')
        eval2 = evaluate_position(board2)
        
        # El peón avanzado debe tener mejor evaluación
        assert eval2 > eval1
    
    def test_central_pawn_bonus(self):
        """Los peones centrales deben recibir bonificación."""
        # Peón en columna lateral
        board1 = chess.Board('8/8/8/8/P7/8/8/8 w - - 0 1')
        eval1 = evaluate_position(board1)
        
        # Peón en columna central
        board2 = chess.Board('8/8/8/8/4P3/8/8/8 w - - 0 1')
        eval2 = evaluate_position(board2)
        
        # El peón central debería tener mejor evaluación
        assert eval2 >= eval1


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

