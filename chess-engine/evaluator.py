"""
Módulo de evaluación de posiciones de ajedrez.

Este módulo implementa una función de evaluación simple optimizada para un bot de ~400 ELO.
La evaluación se basa en:
- Material (valores estándar de piezas)
- Posición de peones (tabla de valores posicionales)
"""

import chess
from typing import Dict

# Valores de material de las piezas
PIECE_VALUES: Dict[chess.PieceType, int] = {
    chess.PAWN: 1,
    chess.KNIGHT: 3,
    chess.BISHOP: 3,
    chess.ROOK: 5,
    chess.QUEEN: 9,
    chess.KING: 0  # El rey no tiene valor material (solo importa el jaque mate)
}

# Tabla de valores posicionales para peones (desde perspectiva blanca)
# Incentiva el avance de peones centrales y penaliza peones retrasados
PAWN_TABLE = [
    0,   0,   0,   0,   0,   0,   0,   0,   # Fila 1 (no hay peones aquí)
    5,  10,  10, -20, -20,  10,  10,   5,   # Fila 2
    5,  -5, -10,   0,   0, -10,  -5,   5,   # Fila 3
    0,   0,   0,  20,  20,   0,   0,   0,   # Fila 4
    5,   5,  10,  25,  25,  10,   5,   5,   # Fila 5
   10,  10,  20,  30,  30,  20,  10,  10,   # Fila 6
   50,  50,  50,  50,  50,  50,  50,  50,   # Fila 7 (promoción inminente)
    0,   0,   0,   0,   0,   0,   0,   0    # Fila 8 (no hay peones aquí)
]


def evaluate_position(board: chess.Board) -> float:
    """
    Evalúa la posición actual del tablero.
    
    La evaluación es desde la perspectiva de las blancas:
    - Valores positivos favorecen a las blancas
    - Valores negativos favorecen a las negras
    - Cero indica posición equilibrada
    
    Args:
        board: Tablero de python-chess a evaluar
        
    Returns:
        # Retorna un float que representa la evaluación de la posición desde la perspectiva de las blancas.
        # El valor es la diferencia de material y bonificación posicional, expresado en "peones" (ej: 1.0 = un peón de ventaja para las blancas,
        # -1.0 = un peón de ventaja para las negras, 0.0 = posición equilibrada).
        # Valores muy grandes (±9999.0) indican jaque mate a favor de uno de los bandos.
        float
        
    Examples:
        >>> board = chess.Board()
        >>> evaluate_position(board)
        0.0  # Posición inicial equilibrada
    """
    # Verificar condiciones de fin de juego
    if board.is_checkmate():
        # Si es jaque mate, quien tiene el turno perdió
        return -9999.0 if board.turn == chess.WHITE else 9999.0
    
    if board.is_stalemate() or board.is_insufficient_material():
        return 0.0
    
    # Si hay empate por repetición o regla de 50 movimientos
    if board.can_claim_draw():
        return 0.0
    
    score = 0.0
    
    # Evaluar material
    for piece_type in PIECE_VALUES:
        # Contar piezas blancas
        white_pieces = len(board.pieces(piece_type, chess.WHITE))
        # Contar piezas negras
        black_pieces = len(board.pieces(piece_type, chess.BLACK))
        
        # Por cada tipo de pieza (peón, caballo, alfil, torre, dama, rey),
        # calculamos la diferencia entre la cantidad de piezas blancas y negras,
        # multiplicamos esa diferencia por el valor asignado a ese tipo de pieza
        # (por ejemplo, peón=1, caballo=3, etc.), y sumamos el resultado al puntaje total.
        # Esto refleja la ventaja o desventaja material para las blancas.
        piece_value = PIECE_VALUES[piece_type]
        score += (white_pieces - black_pieces) * piece_value
    # Evaluar posición de peones (bonificación por posición)
    for square in chess.SQUARES:
        piece = board.piece_at(square)
        
        if piece and piece.piece_type == chess.PAWN:
            # Obtener valor posicional de la tabla
            position_value = PAWN_TABLE[square] / 100.0  # Convertir a escala de peones
            # Esta sección aplica bonificaciones posicionales a los peones, usando la tabla "PAWN_TABLE".
            # Para las blancas, simplemente se suma el valor de la casilla correspondiente al puntaje.
            # Para las negras, se usa la casilla "espejo" (es decir, como si miráramos el tablero desde el lado blanco),
            # porque PAWN_TABLE está orientada para blancas. El valor resultante se resta al puntaje, ya que es ventaja de negras.
            if piece.color == chess.WHITE:
                score += position_value
            else:
                mirrored_square = chess.square_mirror(square)
                mirrored_value = PAWN_TABLE[mirrored_square] / 100.0
                score -= mirrored_value
    return score


def get_piece_count(board: chess.Board, piece_type: chess.PieceType, color: chess.Color) -> int:
    """
    Cuenta cuántas piezas de un tipo y color hay en el tablero.
    
    Args:
        board: Tablero de ajedrez
        piece_type: Tipo de pieza (PAWN, KNIGHT, etc.)
        color: Color de las piezas (WHITE o BLACK)
        
    Returns:
        int: Número de piezas de ese tipo y color
    """
    return len(board.pieces(piece_type, color))


def get_material_balance(board: chess.Board) -> float:
    """
    Calcula el balance de material (solo valores de piezas, sin posición).
    
    Args:
        board: Tablero de ajedrez
        
    Returns:
        float: Balance material (positivo = ventaja blancas, negativo = ventaja negras)
    """
    balance = 0.0
    
    for piece_type in PIECE_VALUES:
        white_count = get_piece_count(board, piece_type, chess.WHITE)
        black_count = get_piece_count(board, piece_type, chess.BLACK)
        balance += (white_count - black_count) * PIECE_VALUES[piece_type]
    
    return balance

