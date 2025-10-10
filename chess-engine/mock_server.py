#!/usr/bin/env python3
"""
Servidor mock del Chess Engine para tests E2E
Simula las respuestas del servidor Flask real
"""

import json
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse

class MockChessEngineHandler(BaseHTTPRequestHandler):
    """Handler para el servidor mock del Chess Engine"""

    def do_GET(self):
        """Manejar requests GET (health check)"""
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            response = {
                'status': 'ok',
                'message': 'Mock Chess Engine is running',
                'bot_level': 450,
                'available_moves': 20
            }
            self.wfile.write(json.dumps(response).encode())
        else:
            self.send_error(404, 'Endpoint not found')

    def do_POST(self):
        """Manejar requests POST (get-move, analyze)"""
        if self.path == '/get-move':
            self.handle_get_move()
        elif self.path == '/analyze':
            self.handle_analyze()
        elif self.path == '/set-difficulty':
            self.handle_set_difficulty()
        else:
            self.send_error(404, 'Endpoint not found')

    def handle_get_move(self):
        """Manejar solicitud de movimiento del bot"""
        try:
            # Obtener datos del request
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode())

            fen = data.get('fen', '')

            # Validar FEN básico
            if not fen or len(fen.split()) < 4:
                self.send_error(400, 'Invalid FEN format')
                return

            # Simular cálculo de movimiento
            # Para posición inicial, retornar e7e5 (respuesta negra común)
            if fen.startswith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w'):
                move = 'e7e5'
                evaluation = 0.15
            else:
                # Para otras posiciones, retornar movimiento aleatorio válido
                move = 'e7e6'
                evaluation = 0.1

            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            response = {
                'move': move,
                'evaluation': evaluation,
                'fen': fen,
                'bot_level': 450
            }
            self.wfile.write(json.dumps(response).encode())

        except json.JSONDecodeError:
            self.send_error(400, 'Invalid JSON')
        except Exception as e:
            self.send_error(500, f'Internal error: {str(e)}')

    def handle_analyze(self):
        """Manejar análisis de posición"""
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode())

            fen = data.get('fen', '')

            # Simular análisis básico
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            response = {
                'evaluation': 0.0,
                'material_balance': 0.0,
                'is_checkmate': False,
                'is_stalemate': False,
                'is_game_over': False,
                'turn': 'white' if fen.split()[1] == 'w' else 'black'
            }
            self.wfile.write(json.dumps(response).encode())

        except Exception as e:
            self.send_error(500, f'Internal error: {str(e)}')

    def handle_set_difficulty(self):
        """Manejar cambio de dificultad"""
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode())

            difficulty = data.get('difficulty', 400)

            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            response = {
                'success': True,
                'new_difficulty': difficulty,
                'estimated_elo': difficulty
            }
            self.wfile.write(json.dumps(response).encode())

        except Exception as e:
            self.send_error(500, f'Internal error: {str(e)}')

    def log_message(self, format, *args):
        """Sobrescribir para reducir logs"""
        pass

def run_server(port=5000):
    """Ejecutar el servidor mock"""
    server_address = ('', port)
    httpd = HTTPServer(server_address, MockChessEngineHandler)

    print(f"🚀 Mock Chess Engine corriendo en puerto {port}")
    print(f"📡 Health check: http://localhost:{port}/health")
    print(f"🎯 Get move: POST http://localhost:{port}/get-move")
    print(f"📊 Analyze: POST http://localhost:{port}/analyze")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Servidor detenido")
        httpd.shutdown()

if __name__ == '__main__':
    run_server()

