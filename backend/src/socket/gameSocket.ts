import { Server } from 'socket.io';
import { gameManager } from '../services/gameManager';
import { chessEngineClient } from '../services/chessEngineClient';

export function setupGameSocket(io: Server) {
  io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Unirse a una partida
    socket.on('game:join', async ({ gameId }: { gameId: string }) => {
      console.log(`Cliente ${socket.id} se une a partida ${gameId}`);
      socket.join(gameId);
      
      try {
        const game = gameManager.getGame(gameId);
        if (game) {
          socket.emit('game:updated', game);
        }
      } catch (error: any) {
        socket.emit('game:error', { message: error.message });
      }
    });

    // Recibir movimiento del jugador
    socket.on('game:move', async ({ gameId, move }: { gameId: string; move: string }) => {
      console.log(`📥 Movimiento recibido: "${move}" en partida ${gameId}`);
      console.log(`   Longitud: ${move.length}, Caracteres: [${move.split('').join(', ')}]`);
      
      try {
        // Ejecutar movimiento del jugador
        console.log(`   Intentando ejecutar movimiento...`);
        const result = gameManager.makeMove(gameId, move);
        console.log(`   ✅ Movimiento ejecutado exitosamente`);
        
        // Emitir actualización a todos en la partida
        io.to(gameId).emit('game:updated', result);
        
        // Si la partida sigue activa, solicitar movimiento del bot
        if (result.status === 'active') {
          // Solicitar movimiento del bot con el ELO configurado para esta partida
          console.log(`🤖 Solicitando movimiento del bot (ELO: ${result.botElo})`);
          const botMove = await chessEngineClient.getBotMove(result.fen, result.botElo);
          
          // Ejecutar movimiento del bot
          const botResult = gameManager.makeMove(gameId, botMove.move);
          
          // Emitir movimiento del bot
          io.to(gameId).emit('game:bot-move', {
            move: botMove.move,
            fen: botResult.fen,
            evaluation: botMove.evaluation,
            status: botResult.status,
            winner: botResult.winner,
          });
        }
      } catch (error: any) {
        console.error('Error al procesar movimiento:', error);
        socket.emit('game:error', { message: error.message });
      }
    });

    // Desconexión
    socket.on('disconnect', () => {
      console.log(`Cliente desconectado: ${socket.id}`);
    });
  });
}

