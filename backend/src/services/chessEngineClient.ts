// Cliente HTTP para comunicación con el motor de ajedrez Python

import axios, { AxiosError } from 'axios';
import { BotMoveResponse } from '../types/game.types';

const PYTHON_ENGINE_URL = process.env.PYTHON_ENGINE_URL || 'http://localhost:5000';
const TIMEOUT = 30000; // 30 segundos (para niveles expertos con depth=4)
const MAX_RETRIES = 3;

/**
 * Request para obtener movimiento del bot
 */
interface GetMoveRequest {
  fen: string;
  elo?: number;  // Nivel ELO del bot (200-2000)
}

/**
 * Response del endpoint Python /get-move
 */
interface PythonMoveResponse {
  move: string;
  evaluation: number;
}

/**
 * Clase para comunicación con el Chess Engine Python
 */
export class ChessEngineClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = PYTHON_ENGINE_URL, timeout: number = TIMEOUT) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  /**
   * Obtiene el mejor movimiento del bot dada una posición FEN
   * @param fen - Posición en notación FEN
   * @param elo - Nivel ELO del bot (default: 400)
   * @returns Movimiento en notación UCI y evaluación
   * @throws Error si el motor no responde o hay error
   */
  async getBotMove(fen: string, elo: number = 400): Promise<BotMoveResponse> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const requestBody: GetMoveRequest = { fen, elo };
        
        const response = await axios.post<PythonMoveResponse>(
          `${this.baseURL}/get-move`,
          requestBody,
          {
            timeout: this.timeout,
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        return {
          move: response.data.move,
          evaluation: response.data.evaluation
        };

      } catch (error) {
        lastError = this.handleError(error, attempt);
        
        // Si no es el último intento, esperar antes de reintentar
        if (attempt < MAX_RETRIES) {
          await this.sleep(1000 * attempt); // Backoff exponencial
        }
      }
    }

    // Si llegamos aquí, todos los reintentos fallaron
    throw lastError || new Error('Chess engine not responding');
  }

  /**
   * Verifica si el motor Python está disponible
   * @returns true si está disponible, false si no
   */
  async isAvailable(): Promise<boolean> {
    try {
      await axios.get(`${this.baseURL}/health`, {
        timeout: 2000
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Maneja errores de axios y los convierte en errores descriptivos
   */
  private handleError(error: unknown, attempt: number): Error {
    // Verificar si es un error tipo axios (funciona con mocks de Jest)
    const isAxiosLike = error && typeof error === 'object' && ('isAxiosError' in error || 'code' in error || 'response' in error);
    
    if (isAxiosLike || axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.code === 'ECONNREFUSED') {
        console.error(`[Attempt ${attempt}/${MAX_RETRIES}] Chess engine not reachable at ${this.baseURL}`);
        return new Error(`Chess engine not running on ${this.baseURL}. Make sure Python server is started.`);
      }

      if (axiosError.code === 'ETIMEDOUT' || axiosError.code === 'ECONNABORTED') {
        console.error(`[Attempt ${attempt}/${MAX_RETRIES}] Chess engine timeout`);
        return new Error('Chess engine timeout. The bot is taking too long to respond.');
      }

      if (axiosError.response) {
        console.error(`[Attempt ${attempt}/${MAX_RETRIES}] Chess engine error:`, axiosError.response.data);
        return new Error(`Chess engine error: ${axiosError.response.data}`);
      }
    }

    console.error(`[Attempt ${attempt}/${MAX_RETRIES}] Unexpected error:`, error);
    return error instanceof Error ? error : new Error('Unknown error communicating with chess engine');
  }

  /**
   * Utilidad para esperar un tiempo determinado
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Instancia singleton del cliente
export const chessEngineClient = new ChessEngineClient();

