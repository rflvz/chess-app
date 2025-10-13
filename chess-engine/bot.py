"""
Bot de ajedrez calibrado a nivel 400 ELO.

Este módulo implementa un bot que juega deliberadamente con errores para simular
el nivel de un jugador principiante (~400 ELO). Utiliza el motor Minimax base
pero añade factor de error aleatorio y ocasionalmente elige movimientos subóptimos.
"""

import random
import chess
from typing import Tuple, Optional, List
from engine import ChessEngine
from evaluator import evaluate_position


class ChessBot400:
    """
    Bot de ajedrez calibrado a ~400 ELO.
    
    Características:
    - Profundidad de búsqueda limitada (2-3)
    - Factor de error aleatorio en la evaluación (10-15%)
    - Ocasionalmente elige movimientos subóptimos
    """
    
    def __init__(
        self, 
        depth: int = 2,
        error_rate: float = 0.15,
        suboptimal_move_chance: float = 0.20
    ):
        """
        Inicializa el bot de 400 ELO.
        
        Args:
            depth: Profundidad de búsqueda (2-3 para 400 ELO)
            error_rate: Porcentaje de error en evaluación (0.10-0.15)
            suboptimal_move_chance: Probabilidad de elegir movimiento subóptimo (0.15-0.25)
        """
        self.engine = ChessEngine(depth=depth)
        self.error_rate = error_rate
        self.suboptimal_move_chance = suboptimal_move_chance
        self.depth = depth
    
    def get_move(self, fen: str) -> Tuple[Optional[str], float]:
        """
        Obtiene el movimiento del bot para la posición dada.
        
        Este método añade factor de error aleatorio y ocasionalmente elige
        movimientos subóptimos para simular el comportamiento de un jugador de 400 ELO.
        
        Args:
            fen: Posición en notación FEN
            
        Returns:
            Tupla (movimiento_uci, evaluación)
            - movimiento_uci: Movimiento en formato UCI (ej: "e2e4")
            - evaluación: Valor evaluado de la posición
            
        Raises:
            ValueError: Si el FEN es inválido
        """
        # ⚠️ "fen" es una cadena en notación Forsyth-Edwards (FEN) que describe el estado completo de un tablero de ajedrez.
        # Ejemplo: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        # Se utiliza para inicializar la posición con python-chess.
        try:
            board = chess.Board(fen)
        except ValueError as e:
            raise ValueError(f"FEN inválido: {e}")
        
        # Verificar si hay movimientos legales
        legal_moves = list(board.legal_moves)
        if not legal_moves:
            return None, evaluate_position(board)
        # Decidir si hacer un movimiento subóptimo (simular error de principiante)
        # Elegir movimiento subóptimo con cierta probabilidad
        # Ejemplo de ejecución:
        #   self.suboptimal_move_chance = 0.20
        #   random.random() devuelve 0.15  --> 0.15 < 0.20, entra al if (elige subóptimo)
        #   random.random() devuelve 0.85  --> 0.85 > 0.20, NO entra al if (elige mejor movimiento)
        if random.random() < self.suboptimal_move_chance and len(legal_moves) > 3:
            move, evaluation = self._get_suboptimal_move(board)
        else:
            move, evaluation = self._get_best_move_with_noise(board)
        
        # Convertir a formato UCI
        # El formato UCI (Universal Chess Interface) representa movimientos como "e2e4", "g1f3", etc.
        # Es una cadena de 4 caracteres: casilla_origen + casilla_destino (opcionalmente promoción).
        move_uci = move.uci() if move else None

        return move_uci, evaluation
    
    def _get_best_move_with_noise(self, board: chess.Board) -> Tuple[Optional[chess.Move], float]:
        """
        Obtiene el mejor movimiento pero añade ruido a la evaluación.
        
        Args:
            board: Tablero actual
            
        Returns:
            Tupla (movimiento, evaluación_con_ruido)
        """
        # Obtener mejor movimiento del motor
        best_move, evaluation = self.engine.get_best_move(board.fen())
        
        if best_move is None:
            return None, evaluation
        
        # Añadir ruido aleatorio a la evaluación (simular imprecisión)
        noisy_evaluation = self._add_evaluation_noise(evaluation)
        
        return best_move, noisy_evaluation
    
    def _get_suboptimal_move(self, board: chess.Board) -> Tuple[chess.Move, float]:
        """
        Elige un movimiento subóptimo (segundo, tercero o aleatorio).
        
        Esto simula los errores típicos de un jugador de 400 ELO que no siempre
        encuentra el mejor movimiento.
        
        Args:
            board: Tablero actual
            
        Returns:
            Tupla (movimiento_subóptimo, evaluación)
        """
        legal_moves = list(board.legal_moves)
        
        # Evaluar todos los movimientos
        move_evaluations: List[Tuple[chess.Move, float]] = []
        
        for move in legal_moves:
            board.push(move)
            evaluation = evaluate_position(board)
            board.pop()
            move_evaluations.append((move, evaluation))
        
        # Ordenar movimientos por evaluación
        if board.turn == chess.WHITE:
            # Blancas: ordenar de mayor a menor
            move_evaluations.sort(key=lambda x: x[1], reverse=True)
        else:
            # Negras: ordenar de menor a mayor
            move_evaluations.sort(key=lambda x: x[1])
        
        # Elegir aleatoriamente entre el 2do, 3ro o 4to mejor movimiento
        if len(move_evaluations) >= 4:
            # Elegir entre posiciones 1-3 (índices en Python: 1, 2, 3)
            choice_index = random.randint(1, 3)
            chosen_move, evaluation = move_evaluations[choice_index]
        elif len(move_evaluations) >= 2:
            # Si hay menos de 4 movimientos, elegir el segundo mejor
            chosen_move, evaluation = move_evaluations[1]
        else:
            # Si solo hay un movimiento, elegirlo
            chosen_move, evaluation = move_evaluations[0]
        
        # Añadir ruido a la evaluación
        noisy_evaluation = self._add_evaluation_noise(evaluation)
        
        return chosen_move, noisy_evaluation
    
    def _add_evaluation_noise(self, evaluation: float) -> float:
        """
        Añade ruido aleatorio a la evaluación.
        
        El ruido simula la imprecisión en la evaluación de posiciones
        característica de jugadores principiantes.
        
        Args:
            evaluation: Evaluación original
            
        Returns:
            float: Evaluación con ruido añadido
        """
        # Generar ruido aleatorio entre -error_rate y +error_rate
        noise = random.uniform(-self.error_rate, self.error_rate)
        
        # Para evaluaciones grandes (ventaja decisiva), el ruido es proporcional
        if abs(evaluation) > 5:
            noise *= abs(evaluation) / 5
        
        return evaluation + noise
    
    def set_difficulty(self, elo_level: int) -> None:
        """
        Ajusta la dificultad del bot según el nivel ELO aproximado.
        
        Niveles disponibles:
        - 200-300: Muy principiante (depth=1, error=25%, suboptimal=40%)
        - 400-500: Principiante (depth=2, error=20%, suboptimal=30%)
        - 600-700: Nivel bajo (depth=2, error=15%, suboptimal=20%)
        - 800-900: Nivel medio (depth=3, error=10%, suboptimal=15%)
        - 1000-1100: Nivel alto (depth=4, error=4%, suboptimal=8%)
        - 1200-1300: Nivel experto (depth=4, error=2%, suboptimal=4%)
        - 1400-1500: Nivel avanzado (depth=5, error=1.5%, suboptimal=2.5%)
        - 1600+: Nivel maestro (depth=5, error=1%, suboptimal=2%)
        
        Args:
            elo_level: Nivel ELO deseado (200-2000)
        """
        # Tabla de niveles ELO y sus configuraciones asociadas
        # (mínimo, máximo, profundidad, error, subóptimo)
        niveles = [
            (0,    200,   1, 0.25, 0.40),  # Muy principiante
            (201,  399,   2, 0.20, 0.30),  # Principiante
            (400,  599,   2, 0.15, 0.20),  # Nivel bajo
            (600,  799,   3, 0.12, 0.18),  # Nivel medio-bajo
            (800,  999,   3, 0.08, 0.12),  # Nivel medio-alto
            (1000, 1199,  3, 0.03, 0.06),  # Nivel alto
            (1200, 1399,  3, 0.015, 0.03), # Nivel experto
            (1400, 1599,  3, 0.008, 0.015),  # Nivel avanzado (optimizado)
            (1600, float('inf'), 3, 0.003, 0.005),  # Nivel maestro (optimizado)
        ]

        # Buscar configuración adecuada para el elo_level
        for minimo, maximo, profundidad, error, suboptimo in niveles:
            if minimo <= elo_level <= maximo:
                self.depth = profundidad
                self.error_rate = error
                self.suboptimal_move_chance = suboptimo
                break

        # Actualizar profundidad del motor
        self.engine.set_depth(self.depth)
        
        print(f"🤖 Dificultad ajustada: ~{elo_level} ELO (depth={self.depth}, error={self.error_rate}, suboptimal={self.suboptimal_move_chance})")
    
    def get_bot_info(self) -> dict:
        """
        Obtiene información sobre la configuración actual del bot.
        
        Returns:
            dict: Configuración del bot
        """
        return {
            'depth': self.depth,
            'error_rate': self.error_rate,
            'suboptimal_move_chance': self.suboptimal_move_chance,
            'estimated_elo': self._estimate_elo()
        }
    
    def _estimate_elo(self) -> int:
        """
        Estima el ELO aproximado según la configuración actual del bot.

        Returns:
            int: ELO estimado
        """
        # Tabla de estimación de ELO basada en profundidad y error
        # Orden de prioridad: profundidad descendente, error ascendente
        configuraciones_elo = [
            # (profundidad, error_min, error_max, elo_estimado)
            (1, 0.20, 1.0,   200),
            (2, 0.20, 1.0,   350),
            (2, 0.15, 0.20,  450),
            (2, 0.00, 0.15,  550),
            (3, 0.12, 1.0,   750),
            (3, 0.08, 0.12,  900),
            (3, 0.03, 0.08,  1050),
            (3, 0.015, 0.03, 1250),
            (3, 0.008, 0.015,1450),
            (3, 0.003, 0.008,1650),
            (3, 0.000, 0.003,1800),
            (4, 0.01, 1.0,   1900),
            (4, 0.00, 0.01,  2000),
            (5, 0.00, 1.0,   2100),  # Muy avanzado
        ]

        for prof, err_min, err_max, elo in configuraciones_elo:
            if self.depth == prof and err_min <= self.error_rate < err_max:
                return elo
        # Caso por defecto si configuración no está en tabla
        return 1800

