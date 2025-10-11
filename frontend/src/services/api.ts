import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos
});

export interface StartGameResponse {
  gameId: string;
  fen: string;
  status: 'active';
}

export interface GameStateResponse {
  gameId: string;
  fen: string;
  moves: string[];
  status: 'active' | 'finished';
  winner?: 'white' | 'black' | 'draw';
  createdAt: string;
  updatedAt: string;
}

// Iniciar nueva partida
export async function startGame(playerColor?: 'white' | 'black', botElo?: number): Promise<StartGameResponse> {
  const response = await api.post('/api/game/start', { playerColor, botElo });
  return response.data;
}

// Obtener estado de partida
export async function getGameState(gameId: string): Promise<GameStateResponse> {
  const response = await api.get(`/api/game/${gameId}`);
  return response.data;
}

// Hacer movimiento (alternativa a WebSocket)
export async function makeMove(gameId: string, move: string) {
  const response = await api.post(`/api/game/${gameId}/move`, { move });
  return response.data;
}

// Solicitar movimiento del bot (alternativa a WebSocket)
export async function requestBotMove(gameId: string) {
  const response = await api.post(`/api/game/${gameId}/bot-move`);
  return response.data;
}

// Health check
export async function checkHealth() {
  const response = await api.get('/health');
  return response.data;
}

export default api;
