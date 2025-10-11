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
        try:
            board = chess.Board(fen)
        except ValueError as e:
            raise ValueError(f"FEN inválido: {e}")
        
        # Verificar si hay movimientos legales
        legal_moves = list(board.legal_moves)
        if not legal_moves:
            return None, evaluate_position(board)
        
        # Decidir si hacer un movimiento subóptimo (simular error de principiante)
        if random.random() < self.suboptimal_move_chance and len(legal_moves) > 3:
            move, evaluation = self._get_suboptimal_move(board)
        else:
            move, evaluation = self._get_best_move_with_noise(board)
        
        # Convertir a formato UCI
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
        if elo_level <= 200:
            # Muy principiante
            self.depth = 1
            self.error_rate = 0.25
            self.suboptimal_move_chance = 0.40
        elif elo_level < 400:
            # Principiante
            self.depth = 2
            self.error_rate = 0.20
            self.suboptimal_move_chance = 0.30
        elif elo_level < 600:
            # Nivel bajo
            self.depth = 2
            self.error_rate = 0.15
            self.suboptimal_move_chance = 0.20
        elif elo_level < 800:
            # Nivel medio-bajo
            self.depth = 3
            self.error_rate = 0.12
            self.suboptimal_move_chance = 0.18
        elif elo_level < 1000:
            # Nivel medio-alto
            self.depth = 3
            self.error_rate = 0.08
            self.suboptimal_move_chance = 0.12
        elif elo_level < 1200:
            # Nivel alto (1000-1100 ELO) - Optimizado para velocidad
            self.depth = 3  # Reducido de 4 a 3 para mejor rendimiento
            self.error_rate = 0.03  # Ligeramente aumentado para compensar
            self.suboptimal_move_chance = 0.06
        elif elo_level < 1400:
            # Nivel experto (1200-1300 ELO)
            self.depth = 3  # Reducido de 4 a 3
            self.error_rate = 0.015
            self.suboptimal_move_chance = 0.03
        elif elo_level < 1600:
            # Nivel avanzado (1400-1500 ELO)
            self.depth = 4  # Reducido de 5 a 4
            self.error_rate = 0.01
            self.suboptimal_move_chance = 0.02
        else:
            # Nivel maestro (1600+ ELO)
            self.depth = 4  # Reducido de 5 a 4
            self.error_rate = 0.005
            self.suboptimal_move_chance = 0.01
        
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
        Estima el ELO aproximado según la configuración actual.
        
        Returns:
            int: ELO estimado
        """
        if self.depth == 1:
            return 200
        elif self.depth == 2 and self.error_rate >= 0.20:
            return 350
        elif self.depth == 2 and self.error_rate >= 0.15:
            return 450
        elif self.depth == 2:
            return 550
        elif self.depth == 3 and self.error_rate >= 0.12:
            return 750
        elif self.depth == 3 and self.error_rate >= 0.08:
            return 900
        elif self.depth == 3 and self.error_rate >= 0.03:
            return 1050
        elif self.depth == 3 and self.error_rate >= 0.015:
            return 1250
        elif self.depth == 4 and self.error_rate >= 0.01:
            return 1450
        elif self.depth == 4:
            return 1650
        else:
            return 1800

