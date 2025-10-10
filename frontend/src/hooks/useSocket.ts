import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

interface UseSocketReturn {
  socket: Socket | null;
  connected: boolean;
  joinGame: (gameId: string) => void;
  sendMove: (gameId: string, move: string) => void;
}

export function useSocket(
  onGameUpdated?: (data: any) => void,
  onBotMove?: (data: any) => void,
  onError?: (data: any) => void
): UseSocketReturn {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Crear conexión WebSocket
    const socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    // Evento: Conexión establecida
    socket.on('connect', () => {
      console.log('WebSocket conectado');
      setConnected(true);
    });

    // Evento: Conexión perdida
    socket.on('disconnect', () => {
      console.log('WebSocket desconectado');
      setConnected(false);
    });

    // Evento: Partida actualizada
    socket.on('game:updated', (data) => {
      console.log('Game updated:', data);
      onGameUpdated?.(data);
    });

    // Evento: Bot movió
    socket.on('game:bot-move', (data) => {
      console.log('Bot moved:', data);
      onBotMove?.(data);
    });

    // Evento: Error
    socket.on('game:error', (data) => {
      console.error('Game error:', data);
      onError?.(data);
    });

    // Cleanup al desmontar
    return () => {
      socket.close();
    };
  }, [onGameUpdated, onBotMove, onError]);

  const joinGame = (gameId: string) => {
    if (socketRef.current) {
      console.log('Joining game:', gameId);
      socketRef.current.emit('game:join', { gameId });
    }
  };

  const sendMove = (gameId: string, move: string) => {
    if (socketRef.current) {
      console.log('Sending move:', move);
      socketRef.current.emit('game:move', { gameId, move });
    }
  };

  return {
    socket: socketRef.current,
    connected,
    joinGame,
    sendMove,
  };
}
