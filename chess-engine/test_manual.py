#!/usr/bin/env python3
"""
Script de prueba manual del Chess Engine
Permite probar interactivamente el bot de ajedrez
"""

import chess
from bot import ChessBot400
from engine import ChessEngine

def mostrar_tablero(board):
    """Muestra el tablero de forma visual"""
    print("\n" + "=" * 50)
    print(board)
    print("=" * 50)

def probar_posicion_inicial():
    """Prueba el bot desde la posición inicial"""
    print("\n🎯 PRUEBA 1: Posición Inicial")
    print("-" * 50)
    
    bot = ChessBot400()
    board = chess.Board()
    
    mostrar_tablero(board)
    
    movimiento, evaluacion = bot.get_move(board.fen())
    print(f"\n✅ Movimiento sugerido: {movimiento}")
    print(f"📊 Evaluación: {evaluacion:.2f}")
    
    # Aplicar el movimiento
    board.push(chess.Move.from_uci(movimiento))
    mostrar_tablero(board)

def probar_diferentes_niveles():
    """Prueba el bot con diferentes niveles ELO"""
    print("\n🎯 PRUEBA 2: Diferentes Niveles de Dificultad")
    print("-" * 50)
    
    bot = ChessBot400()
    fen = chess.STARTING_FEN
    
    niveles = [200, 400, 600, 800]
    
    for nivel in niveles:
        bot.set_difficulty(nivel)
        info = bot.get_bot_info()
        movimiento, _ = bot.get_move(fen)
        
        print(f"\n📌 Nivel {nivel} ELO:")
        print(f"   Depth: {info['depth']}")
        print(f"   Error Rate: {info['error_rate']}")
        print(f"   Movimiento: {movimiento}")

def probar_partida_corta():
    """Juega una mini-partida de 5 movimientos"""
    print("\n🎯 PRUEBA 3: Mini-Partida (5 movimientos)")
    print("-" * 50)
    
    bot = ChessBot400()
    board = chess.Board()
    
    movimientos_realizados = []
    
    for i in range(10):  # 5 movimientos por cada lado
        if board.is_game_over():
            print("\n🏁 ¡Partida terminada!")
            break
        
        turno = "Blancas" if board.turn == chess.WHITE else "Negras"
        
        movimiento, evaluacion = bot.get_move(board.fen())
        movimientos_realizados.append(movimiento)
        
        print(f"\n{i+1}. {turno}: {movimiento} (eval: {evaluacion:.2f})")
        
        board.push(chess.Move.from_uci(movimiento))
    
    mostrar_tablero(board)
    print(f"\n📝 Movimientos: {' '.join(movimientos_realizados)}")

def probar_posiciones_especiales():
    """Prueba posiciones especiales (mate en 1, capturas)"""
    print("\n🎯 PRUEBA 4: Posiciones Especiales")
    print("-" * 50)
    
    bot = ChessBot400()
    
    posiciones = {
        "Mate en 1": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
        "Captura gratis": "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1",
        "Final de peones": "8/8/4k3/8/8/4K3/4P3/8 w - - 0 1"
    }
    
    for nombre, fen in posiciones.items():
        print(f"\n📌 {nombre}:")
        board = chess.Board(fen)
        mostrar_tablero(board)
        
        movimiento, evaluacion = bot.get_move(fen)
        print(f"   ✅ Movimiento: {movimiento}")
        print(f"   📊 Evaluación: {evaluacion:.2f}")

def probar_motor_base():
    """Prueba el motor ChessEngine directamente"""
    print("\n🎯 PRUEBA 5: Motor Base (sin errores)")
    print("-" * 50)
    
    engine = ChessEngine(depth=3)
    board = chess.Board()
    
    mostrar_tablero(board)
    
    movimiento, evaluacion = engine.get_best_move(board.fen())
    stats = engine.get_stats()
    
    print(f"\n✅ Mejor movimiento: {movimiento.uci()}")
    print(f"📊 Evaluación: {evaluacion:.2f}")
    print(f"🔍 Nodos explorados: {stats['nodes_searched']}")

def menu_interactivo():
    """Menú para elegir qué probar"""
    print("\n" + "=" * 50)
    print("🎮 PRUEBAS MANUALES - CHESS ENGINE")
    print("=" * 50)
    
    opciones = {
        "1": ("Posición Inicial", probar_posicion_inicial),
        "2": ("Diferentes Niveles ELO", probar_diferentes_niveles),
        "3": ("Mini-Partida (5 movimientos)", probar_partida_corta),
        "4": ("Posiciones Especiales", probar_posiciones_especiales),
        "5": ("Motor Base", probar_motor_base),
        "6": ("Todas las pruebas", None)
    }
    
    print("\nElige una opción:")
    for key, (nombre, _) in opciones.items():
        print(f"  {key}. {nombre}")
    print("  0. Salir")
    
    return opciones

if __name__ == "__main__":
    opciones = menu_interactivo()
    
    eleccion = input("\n👉 Opción: ").strip()
    
    if eleccion == "0":
        print("\n👋 ¡Hasta luego!")
    elif eleccion == "6":
        # Ejecutar todas las pruebas
        probar_posicion_inicial()
        probar_diferentes_niveles()
        probar_partida_corta()
        probar_posiciones_especiales()
        probar_motor_base()
        print("\n✅ ¡Todas las pruebas completadas!")
    elif eleccion in opciones:
        nombre, funcion = opciones[eleccion]
        funcion()
    else:
        print("\n❌ Opción inválida")

