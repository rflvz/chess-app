"""
API REST del motor de ajedrez usando Flask.

Este módulo expone el bot de ajedrez a través de una API REST que puede ser
consumida por el backend Node.js.
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from bot import ChessBot400
import chess

# Cargar variables de entorno
load_dotenv()

# Inicializar Flask
app = Flask(__name__)

# Configurar CORS para permitir requests desde el backend Node.js
CORS(app, resources={
    r"/*": {
        "origins": [
            "http://localhost:3000",  # Backend Node.js
            "http://localhost:5173",  # Frontend (para debugging directo)
        ]
    }
})

# Inicializar el bot de 400 ELO
bot = ChessBot400(depth=2, error_rate=0.15, suboptimal_move_chance=0.20)


@app.route('/health', methods=['GET'])
def health_check():
    """
    Endpoint de verificación de salud del servicio.
    
    Returns:
        JSON con estado del servicio
    """
    return jsonify({
        'status': 'ok',
        'service': 'Chess Engine',
        'version': '1.0.0',
        'bot_info': bot.get_bot_info()
    }), 200


@app.route('/get-move', methods=['POST'])
def get_move():
    """
    Endpoint principal para obtener el movimiento del bot.
    
    Request Body:
        {
            "fen": "posición en notación FEN",
            "elo": 1000  # Opcional: nivel ELO del bot (200-2000, default: 400)
        }
    
    Response:
        {
            "move": "e2e4",  # Movimiento en notación UCI
            "evaluation": 0.15  # Evaluación de la posición
        }
    
    Error Responses:
        400: FEN faltante o inválido
        500: Error interno del motor
    """
    try:
        # Obtener datos del request
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'Request body vacío o inválido'
            }), 400
        
        fen = data.get('fen')
        elo = data.get('elo', 400)  # Default: 400 ELO
        
        if not fen:
            return jsonify({
                'error': 'Campo "fen" requerido'
            }), 400
        
        # Validar y ajustar ELO
        if not isinstance(elo, (int, float)):
            return jsonify({
                'error': 'Campo "elo" debe ser un número'
            }), 400
        
        elo = int(elo)
        if elo < 200 or elo > 2000:
            return jsonify({
                'error': 'ELO debe estar entre 200 y 2000'
            }), 400
        
        # Ajustar dificultad del bot según el ELO solicitado
        app.logger.info(f'🎯 Ajustando bot a ELO: {elo}')
        bot.set_difficulty(elo)
        
        # Validar FEN básico
        try:
            chess.Board(fen)
        except ValueError as e:
            return jsonify({
                'error': f'FEN inválido: {str(e)}'
            }), 400
        
        # Obtener movimiento del bot
        move_uci, evaluation = bot.get_move(fen)
        
        if move_uci is None:
            # No hay movimientos legales (jaque mate o tablas)
            return jsonify({
                'move': None,
                'evaluation': evaluation,
                'message': 'No hay movimientos legales disponibles'
            }), 200
        
        # Obtener estadísticas del motor
        stats = bot.engine.get_stats()
        
        # Log con información de ELO y estadísticas de optimización
        app.logger.info(
            f'🤖 Bot move (ELO {elo}): {move_uci} (eval: {evaluation:.2f}) | '
            f'Nodos: {stats["nodes_searched"]:,} | TT hits: {stats["tt_hits"]} ({stats["tt_hit_rate"]}) | '
            f'Efectivos: {stats["effective_nodes"]:,}'
        )
        
        # Respuesta exitosa
        return jsonify({
            'move': move_uci,
            'evaluation': round(evaluation, 2)
        }), 200
        
    except ValueError as e:
        return jsonify({
            'error': str(e)
        }), 400
    
    except Exception as e:
        app.logger.error(f'Error en get_move: {str(e)}')
        return jsonify({
            'error': 'Error interno del motor',
            'details': str(e)
        }), 500


@app.route('/set-difficulty', methods=['POST'])
def set_difficulty():
    """
    Endpoint para ajustar la dificultad del bot.
    
    Request Body:
        {
            "elo": 400  # Nivel ELO deseado (200-800)
        }
    
    Response:
        {
            "message": "Dificultad ajustada",
            "bot_info": { ... }
        }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'Request body vacío'
            }), 400
        
        elo = data.get('elo')
        
        if elo is None:
            return jsonify({
                'error': 'Campo "elo" requerido'
            }), 400
        
        # Validar rango de ELO
        if not isinstance(elo, int) or elo < 200 or elo > 2000:
            return jsonify({
                'error': 'ELO debe ser un entero entre 200 y 2000'
            }), 400
        
        # Ajustar dificultad
        bot.set_difficulty(elo)
        
        return jsonify({
            'message': f'Dificultad ajustada a ~{elo} ELO',
            'bot_info': bot.get_bot_info()
        }), 200
        
    except Exception as e:
        app.logger.error(f'Error en set_difficulty: {str(e)}')
        return jsonify({
            'error': 'Error al ajustar dificultad',
            'details': str(e)
        }), 500


@app.route('/analyze', methods=['POST'])
def analyze_position():
    """
    Endpoint para analizar una posición sin hacer movimiento.
    
    Request Body:
        {
            "fen": "posición en notación FEN"
        }
    
    Response:
        {
            "evaluation": 0.5,
            "material_balance": 2.0,
            "is_checkmate": false,
            "is_stalemate": false
        }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'Request body vacío'
            }), 400
        
        fen = data.get('fen')
        
        if not fen:
            return jsonify({
                'error': 'Campo "fen" requerido'
            }), 400
        
        # Crear tablero y analizar
        from evaluator import evaluate_position, get_material_balance
        board = chess.Board(fen)
        
        evaluation = evaluate_position(board)
        material = get_material_balance(board)
        
        return jsonify({
            'evaluation': round(evaluation, 2),
            'material_balance': round(material, 2),
            'is_checkmate': board.is_checkmate(),
            'is_stalemate': board.is_stalemate(),
            'is_game_over': board.is_game_over(),
            'turn': 'white' if board.turn == chess.WHITE else 'black'
        }), 200
        
    except ValueError as e:
        return jsonify({
            'error': f'FEN inválido: {str(e)}'
        }), 400
    
    except Exception as e:
        app.logger.error(f'Error en analyze_position: {str(e)}')
        return jsonify({
            'error': 'Error al analizar posición',
            'details': str(e)
        }), 500


@app.errorhandler(404)
def not_found(error):
    """Manejador de rutas no encontradas."""
    return jsonify({
        'error': 'Endpoint no encontrado',
        'available_endpoints': [
            'GET /health',
            'POST /get-move',
            'POST /set-difficulty',
            'POST /analyze'
        ]
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Manejador de errores internos."""
    app.logger.error(f'Error interno: {str(error)}')
    return jsonify({
        'error': 'Error interno del servidor'
    }), 500


if __name__ == '__main__':
    # Obtener configuración del entorno
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    print(f"""
    ╔══════════════════════════════════════╗
    ║     Chess Engine API - Starting      ║
    ╠══════════════════════════════════════╣
    ║  Port: {port}                           ║
    ║  Debug: {debug}                        ║
    ║  Bot Level: ~{bot.get_bot_info()['estimated_elo']} ELO               ║
    ╚══════════════════════════════════════╝
    """)
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug
    )

