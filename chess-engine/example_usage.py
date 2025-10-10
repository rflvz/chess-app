"""
Ejemplo de uso del motor de ajedrez.

Este script muestra cómo usar el bot de 400 ELO directamente
sin necesidad de la API REST.
"""

import chess
from bot import ChessBot400
from evaluator import evaluate_position


def print_board(board: chess.Board) -> None:
    """Imprime el tablero en la consola."""
    print("\n" + "=" * 40)
    print(board)
    print("=" * 40)


def play_example_game():
    """Juega una partida de ejemplo contra el bot."""
    print("🎮 Ejemplo de uso del Motor de Ajedrez")
    print("=" * 50)
    
    # Inicializar el bot de 400 ELO
    bot = ChessBot400(depth=2, error_rate=0.15, suboptimal_move_chance=0.20)
    
    # Mostrar información del bot
    info = bot.get_bot_info()
    print(f"\n🤖 Bot configurado:")
    print(f"   - Profundidad: {info['depth']}")
    print(f"   - Error rate: {info['error_rate'] * 100}%")
    print(f"   - Movimientos subóptimos: {info['suboptimal_move_chance'] * 100}%")
    print(f"   - ELO estimado: ~{info['estimated_elo']}")
    
    # Crear tablero
    board = chess.Board()
    
    print("\n📋 Posición inicial:")
    print_board(board)
    
    # Jugar algunos movimientos
    move_count = 0
    max_moves = 10  # Limitar a 10 movimientos para el ejemplo
    
    while not board.is_game_over() and move_count < max_moves:
        move_count += 1
        
        if board.turn == chess.WHITE:
            # Turno de las blancas (bot)
            print(f"\n🔵 Turno {move_count} - Blancas (Bot)")
            
            move_uci, evaluation = bot.get_move(board.fen())
            
            if move_uci:
                move = chess.Move.from_uci(move_uci)
                san_move = board.san(move)
                board.push(move)
                
                print(f"   Movimiento: {san_move} ({move_uci})")
                print(f"   Evaluación: {evaluation:.2f}")
                print_board(board)
        else:
            # Turno de las negras (también el bot, para demostración)
            print(f"\n🔴 Turno {move_count} - Negras (Bot)")
            
            move_uci, evaluation = bot.get_move(board.fen())
            
            if move_uci:
                move = chess.Move.from_uci(move_uci)
                san_move = board.san(move)
                board.push(move)
                
                print(f"   Movimiento: {san_move} ({move_uci})")
                print(f"   Evaluación: {evaluation:.2f}")
                print_board(board)
    
    # Resultado final
    print("\n" + "=" * 50)
    print("📊 Resumen de la partida:")
    print(f"   - Movimientos jugados: {board.fullmove_number}")
    print(f"   - FEN final: {board.fen()}")
    
    if board.is_checkmate():
        winner = "Negras" if board.turn == chess.WHITE else "Blancas"
        print(f"   - Resultado: ¡Jaque mate! Ganan las {winner}")
    elif board.is_stalemate():
        print(f"   - Resultado: Tablas por ahogado")
    elif board.is_insufficient_material():
        print(f"   - Resultado: Tablas por material insuficiente")
    else:
        print(f"   - Resultado: Partida en progreso")
    
    print("=" * 50)


def test_position_analysis():
    """Analiza una posición específica."""
    print("\n\n🔍 Análisis de Posición Específica")
    print("=" * 50)
    
    # Posición con mate en 1 (Scholar's mate setup)
    fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1'
    
    board = chess.Board(fen)
    print("\n📋 Posición a analizar:")
    print_board(board)
    
    # Evaluar posición
    evaluation = evaluate_position(board)
    print(f"\n📈 Evaluación estática: {evaluation:.2f}")
    
    # Obtener mejor movimiento
    bot = ChessBot400(depth=3)  # Profundidad 3 para encontrar el mate
    move_uci, bot_eval = bot.get_move(fen)
    
    if move_uci:
        move = chess.Move.from_uci(move_uci)
        san_move = board.san(move)
        
        print(f"🎯 Mejor movimiento: {san_move} ({move_uci})")
        print(f"📊 Evaluación del bot: {bot_eval:.2f}")
        
        # Hacer el movimiento
        board.push(move)
        print("\n📋 Posición después del movimiento:")
        print_board(board)
        
        if board.is_checkmate():
            print("✅ ¡Es jaque mate!")
    
    print("=" * 50)


def test_difficulty_levels():
    """Prueba diferentes niveles de dificultad."""
    print("\n\n⚙️ Prueba de Niveles de Dificultad")
    print("=" * 50)
    
    fen = chess.STARTING_FEN
    
    for elo in [200, 400, 600, 800]:
        bot = ChessBot400()
        bot.set_difficulty(elo)
        
        info = bot.get_bot_info()
        
        print(f"\n🎚️ Nivel {elo} ELO:")
        print(f"   - Profundidad: {info['depth']}")
        print(f"   - Error rate: {info['error_rate'] * 100:.1f}%")
        print(f"   - Movimientos subóptimos: {info['suboptimal_move_chance'] * 100:.1f}%")
        print(f"   - ELO estimado: ~{info['estimated_elo']}")
        
        # Obtener un movimiento
        move_uci, evaluation = bot.get_move(fen)
        print(f"   - Movimiento de apertura: {move_uci}")
        print(f"   - Evaluación: {evaluation:.2f}")
    
    print("\n" + "=" * 50)


if __name__ == '__main__':
    # Ejecutar ejemplos
    play_example_game()
    test_position_analysis()
    test_difficulty_levels()
    
    print("\n\n✅ Ejemplo completado exitosamente!")
    print("\n💡 Consejo: Para usar el motor en producción, inicia la API con:")
    print("   python app.py")

