"""
Motor de ajedrez con algoritmo Minimax y poda Alpha-Beta.

Este módulo implementa el motor principal del bot de ajedrez usando búsqueda
Minimax con optimización Alpha-Beta para reducir el espacio de búsqueda.
"""

import chess
from typing import Tuple, Optional
from evaluator import evaluate_position


class ChessEngine:
    """
    Motor de ajedrez que utiliza el algoritmo Minimax con poda Alpha-Beta.
    
    Attributes:
        depth: Profundidad máxima de búsqueda (número de plys/movimientos)
    """
    
    def __init__(self, depth: int = 3):
        """
        Inicializa el motor de ajedrez.
        
        Args:
            depth: Profundidad de búsqueda (default: 3 para ~400 ELO)
        """
        self.depth = depth
        self.nodes_searched = 0  # Para estadísticas
    
    def get_best_move(self, fen: str) -> Tuple[Optional[chess.Move], float]:
        """
        Encuentra el mejor movimiento para la posición dada usando Minimax.
        
        Args:
            fen: Posición en notación FEN
            
        Returns:
            Tupla (mejor_movimiento, evaluación)
            - mejor_movimiento: Objeto Move de python-chess (None si no hay movimientos)
            - evaluación: Valor numérico de la posición
            
        Raises:
            ValueError: Si el FEN es inválido
        """
        try:
            board = chess.Board(fen)
        except ValueError as e:
            raise ValueError(f"FEN inválido: {e}")
        
        # Reiniciar contador de nodos
        self.nodes_searched = 0
        
        # Verificar si hay movimientos legales
        legal_moves = list(board.legal_moves)
        if not legal_moves:
            return None, evaluate_position(board)
        
        best_move = None
        best_value = float('-inf') if board.turn == chess.WHITE else float('inf')
        
        # Evaluar cada movimiento posible
        for move in legal_moves:
            board.push(move)
            
            # Llamar a minimax para evaluar la posición resultante
            value = self.minimax(
                board, 
                self.depth - 1, 
                float('-inf'), 
                float('inf'), 
                board.turn  # Después del push, board.turn ya es del oponente
            )
            
            board.pop()
            
            # Actualizar mejor movimiento según quien juega
            if board.turn == chess.WHITE:
                if value > best_value:
                    best_value = value
                    best_move = move
            else:
                if value < best_value:
                    best_value = value
                    best_move = move
        
        return best_move, best_value
    
    def minimax(
        self, 
        board: chess.Board, 
        depth: int, 
        alpha: float, 
        beta: float, 
        maximizing_player: bool
    ) -> float:
        """
        Algoritmo Minimax con poda Alpha-Beta.
        
        Args:
            board: Tablero actual
            depth: Profundidad restante de búsqueda
            alpha: Mejor valor garantizado para el jugador maximizador
            beta: Mejor valor garantizado para el jugador minimizador
            maximizing_player: True si es turno del maximizador (blancas)
            
        Returns:
            float: Evaluación de la posición
        """
        self.nodes_searched += 1
        
        # Condiciones de parada
        if depth == 0 or board.is_game_over():
            return evaluate_position(board)
        
        legal_moves = list(board.legal_moves)
        
        if maximizing_player:
            # Jugador maximizador (blancas) busca el valor máximo
            max_eval = float('-inf')
            
            for move in legal_moves:
                board.push(move)
                eval_score = self.minimax(board, depth - 1, alpha, beta, False)
                board.pop()
                
                max_eval = max(max_eval, eval_score)
                alpha = max(alpha, eval_score)
                
                # Poda Beta: si beta <= alpha, podar
                if beta <= alpha:
                    break
            
            return max_eval
        
        else:
            # Jugador minimizador (negras) busca el valor mínimo
            min_eval = float('inf')
            
            for move in legal_moves:
                board.push(move)
                eval_score = self.minimax(board, depth - 1, alpha, beta, True)
                board.pop()
                
                min_eval = min(min_eval, eval_score)
                beta = min(beta, eval_score)
                
                # Poda Alpha: si beta <= alpha, podar
                if beta <= alpha:
                    break
            
            return min_eval
    
    def set_depth(self, depth: int) -> None:
        """
        Cambia la profundidad de búsqueda del motor.
        
        Args:
            depth: Nueva profundidad (1-10 recomendado)
        """
        if depth < 1:
            raise ValueError("La profundidad debe ser al menos 1")
        self.depth = depth
    
    def get_stats(self) -> dict:
        """
        Obtiene estadísticas de la última búsqueda.
        
        Returns:
            dict: Diccionario con estadísticas (nodos buscados, etc.)
        """
        return {
            'nodes_searched': self.nodes_searched,
            'depth': self.depth
        }

