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
    
    Optimizaciones implementadas:
    - Transposition Table: Caché de posiciones ya evaluadas
    - Move Ordering: Prioriza movimientos prometedores
    - Quiescence Search: Evita el horizon effect buscando en capturas
    
    Attributes:
        depth: Profundidad máxima de búsqueda (número de plys/movimientos)
        transposition_table: Diccionario que almacena posiciones evaluadas
        tt_hits: Contador de aciertos en la tabla de transposición
    """
    
    def __init__(self, depth: int = 3):
        """
        Inicializa el motor de ajedrez.
        
        Args:
            depth: Profundidad de búsqueda (default: 3 para ~400 ELO)
        """
        self.depth = depth
        self.nodes_searched = 0  # Para estadísticas
        self.transposition_table = {}  # Caché de posiciones
        self.tt_hits = 0  # Aciertos en caché
        self.tt_max_size = 100000  # Límite de entradas en caché
    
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
        
        # Limpiar caché si crece demasiado (mantener 50% más recientes)
        if len(self.transposition_table) > self.tt_max_size:
            items = list(self.transposition_table.items())
            self.transposition_table = dict(items[self.tt_max_size // 2:])
        
        # Reiniciar contadores
        self.nodes_searched = 0
        self.tt_hits = 0
        
        # Verificar si hay movimientos legales
        legal_moves = list(board.legal_moves)
        if not legal_moves:
            return None, evaluate_position(board)
        
        best_move = None
        best_value = float('-inf') if board.turn == chess.WHITE else float('inf')
        
        # Ordenar movimientos para mejorar podas
        legal_moves = self.order_moves(board, legal_moves)
        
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
    
    def order_moves(self, board: chess.Board, moves: list) -> list:
        """
        Ordena movimientos por prioridad para mejorar podas alpha-beta.
        
        Prioridad (de mayor a menor):
        # 1. Capturas de piezas valiosas: Se da mayor prioridad a movimientos donde una pieza captura a una pieza rival más valiosa.
        #    Ejemplo: Que una dama capture otra dama (QxQ) es más prioritario que que la dama capture un peón (QxP).
        #    Esto se implementa usando el método MVV-LVA (Most Valuable Victim - Least Valuable Attacker).
        2. Promociones de peones: Se da mayor prioridad a movimientos donde un peón se promociona a una pieza más valiosa.
        #    Ejemplo: Que un peón se promocione a una dama (P=Q) es más prioritario que que el peón se promocione a un caballo (P=N).
        3. Jaques: Se da mayor prioridad a movimientos que causan jaque.
        #    Ejemplo: Que una torre cause jaque a la reina (RxQ) es más prioritario que que la torre cause jaque a un peón (RxP).
        3. Jaques: Se da mayor prioridad a movimientos que causan jaque.
        #    Ejemplo: Que una torre cause jaque a la reina (RxQ) es más prioritario que que la torre cause jaque a un peón (RxP).
        4. Desarrollo de piezas
        5. Resto de movimientos
        
        Args:
            board: Tablero actual
            moves: Lista de movimientos legales
            
        Returns:
            Lista de movimientos ordenados por prioridad
        """
        piece_values = {
            chess.PAWN: 100,
            chess.KNIGHT: 320,
            chess.BISHOP: 330,
            chess.ROOK: 500,
            chess.QUEEN: 900,
            chess.KING: 20000
        }
        
        def move_priority(move: chess.Move) -> int:
            priority = 0
            
            # 1. Capturas (MVV-LVA: Most Valuable Victim - Least Valuable Attacker)
            if board.is_capture(move):
                captured_piece = board.piece_at(move.to_square)
                moving_piece = board.piece_at(move.from_square)
                
                if captured_piece and moving_piece:
                    victim_value = piece_values.get(captured_piece.piece_type, 0)
                    attacker_value = piece_values.get(moving_piece.piece_type, 100)
                    # Priorizar: capturar piezas valiosas con piezas baratas
                    priority += 10000 + victim_value - attacker_value
            
            # 2. Promociones
            if move.promotion:
                promotion_bonus = piece_values.get(move.promotion, 0)
                priority += 9000 + promotion_bonus
            
            # 3. Jaques
            board.push(move)
            if board.is_check():
                priority += 5000
            board.pop()
            
            # 4. Desarrollo (mover piezas desde posición inicial)
            # -----------------------------------------------------------
            # Explicación y lógica de la prioridad de desarrollo (punto 4)
            #
            # Aquí se incentiva el "desarrollo" de piezas menores y el juego hacia el centro del tablero.
            # Esto es típico de motores básicos y bots con ELO bajo-medio porque simula reglas
            # de estrategia básica en ajedrez.
            #
            # - Se verifica primero si la pieza que se mueve existe.
            # - Si es un caballo o un alfil, se premia salir de la fila inicial (desarrollo temprano):
            #     - Para blancas: la fila inicial es 0 (primera fila)
            #     - Para negras:  la fila inicial es 7 (última fila)
            #   Se otorga un bonus a estos movimientos para incentivar el desarrollo rápido de piezas menores.
            # - Se incentiva también llevar piezas hacia el centro del tablero, sumando puntos según cercanía.
            #   Se calcula la distancia al centro (las casillas centrales son más cercanas a (3.5, 3.5)).
            #   Cuanto más cerca esté el destino del movimiento al centro, mayor es la prioridad.
            #
            moving_piece = board.piece_at(move.from_square)
            if moving_piece:
                from_rank = chess.square_rank(move.from_square)
                piece_type = moving_piece.piece_type

                # Desarrollo: Bonificación si un caballo o alfil sale de su fila inicial
                if piece_type in [chess.KNIGHT, chess.BISHOP]:
                    if (board.turn == chess.WHITE and from_rank == 0) or \
                       (board.turn == chess.BLACK and from_rank == 7):
                        priority += 1000  # Premia el desarrollo temprano

                # Bonificación por ir hacia el centro
                to_file = chess.square_file(move.to_square)
                to_rank = chess.square_rank(move.to_square)
                # La distancia al centro (3.5, 3.5) es óptima de tener valor bajo
                center_proximity = abs(to_file - 3.5) + abs(to_rank - 3.5)
                priority += int((7 - center_proximity) * 10)
            # -----------------------------------------------------------
            
            return priority
        
        # Ordenar de mayor a menor prioridad
        return sorted(moves, key=move_priority, reverse=True)
    
    def quiescence_search(
        self,
        board: chess.Board,
        alpha: float,
        beta: float,
        maximizing_player: bool,
        max_qs_depth: int = 4
    ) -> float:
        """
        Búsqueda de quietud para evitar el horizon effect.
        
        Busca más profundo solo en capturas y jaques hasta que la posición
        esté "tranquila" (sin capturas inmediatas disponibles).
        
        Esto evita el problema del horizonte donde el motor no ve una captura
        que ocurre justo después del límite de profundidad.
        
        Args:
            board: Tablero actual
            alpha: Mejor valor para maximizador
            beta: Mejor valor para minimizador
            maximizing_player: True para blancas
            max_qs_depth: Profundidad máxima de búsqueda de quietud
            
        Returns:
            float: Evaluación de la posición quieta
        """
        self.nodes_searched += 1
        
        # Evaluación estática (stand-pat)
        stand_pat = evaluate_position(board)
        
        # Condición de parada
        if max_qs_depth == 0 or board.is_game_over():
            return stand_pat
        
        # Beta cutoff / Alpha cutoff
        if maximizing_player:
            if stand_pat >= beta:
                return beta
            if alpha < stand_pat:
                alpha = stand_pat
        else:
            if stand_pat <= alpha:
                return alpha
            if beta > stand_pat:
                beta = stand_pat
        
        # Solo considerar capturas (movimientos "ruidosos")
        captures = [move for move in board.legal_moves if board.is_capture(move)]
        
        # Si no hay capturas, la posición está quieta
        if not captures:
            return stand_pat
        
        # Ordenar capturas por MVV-LVA
        captures = self.order_moves(board, captures)
        
        # Buscar en capturas
        for move in captures:
            board.push(move)
            score = self.quiescence_search(
                board, alpha, beta, not maximizing_player, max_qs_depth - 1
            )
            board.pop()
            
            if maximizing_player:
                if score >= beta:
                    return beta
                if score > alpha:
                    alpha = score
            else:
                if score <= alpha:
                    return alpha
                if score < beta:
                    beta = score
        
        return alpha if maximizing_player else beta
    
    def minimax(
        self, 
        board: chess.Board, 
        depth: int, 
        alpha: float, 
        beta: float, 
        maximizing_player: bool
    ) -> float:
        """
        Algoritmo Minimax con poda Alpha-Beta y optimizaciones.
        
        Optimizaciones:
        - Transposition Table: Evita recalcular posiciones
        - Move Ordering: Mejora eficiencia de podas
        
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
        
        # 🚀 OPTIMIZACIÓN 1: Buscar en Transposition Table
        # Usar board_fen() para ignorar contadores de movimiento (50 moves, etc)
        board_hash = hash(board.board_fen())
        
        if board_hash in self.transposition_table:
            stored_depth, stored_value = self.transposition_table[board_hash]
            # Solo usar si la profundidad almacenada es >= a la actual
            if stored_depth >= depth:
                self.tt_hits += 1
                return stored_value
        
        # Condiciones de parada
        if board.is_game_over():
            eval_value = evaluate_position(board)
            self.transposition_table[board_hash] = (depth, eval_value)
            return eval_value
        
        # 🚀 OPTIMIZACIÓN 3: Usar Quiescence Search en profundidad 0
        if depth == 0:
            # En lugar de evaluación estática, buscar capturas
            return self.quiescence_search(board, alpha, beta, maximizing_player)
        
        legal_moves = list(board.legal_moves)
        
        # 🚀 OPTIMIZACIÓN 2: Ordenar movimientos para mejorar podas
        legal_moves = self.order_moves(board, legal_moves)
        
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
            
            # Guardar resultado en transposition table
            self.transposition_table[board_hash] = (depth, max_eval)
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
            
            # Guardar resultado en transposition table
            self.transposition_table[board_hash] = (depth, min_eval)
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
            dict: Diccionario con estadísticas (nodos buscados, tt hits, etc.)
        """
        tt_hit_rate = (self.tt_hits / self.nodes_searched * 100) if self.nodes_searched > 0 else 0
        
        return {
            'nodes_searched': self.nodes_searched,
            'depth': self.depth,
            'tt_size': len(self.transposition_table),
            'tt_hits': self.tt_hits,
            'tt_hit_rate': f"{tt_hit_rate:.1f}%",
            'effective_nodes': self.nodes_searched - self.tt_hits  # Nodos realmente calculados
        }

