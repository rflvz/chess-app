/**
 * Mock del Chess Engine Client para testing
 * Simula respuestas del motor Python sin necesidad de tenerlo corriendo
 */

import { BotMoveResponse } from '../../types/game.types';

export class MockChessEngineClient {
  private mockResponses: Map<string, BotMoveResponse> = new Map();
  private shouldFail: boolean = false;
  private failureError: Error | null = null;

  /**
   * Configura una respuesta mock para un FEN específico
   */
  setMockResponse(fen: string, response: BotMoveResponse): void {
    this.mockResponses.set(fen, response);
  }

  /**
   * Configura el mock para que falle
   */
  setShouldFail(error: Error): void {
    this.shouldFail = true;
    this.failureError = error;
  }

  /**
   * Reinicia el mock a su estado inicial
   */
  reset(): void {
    this.mockResponses.clear();
    this.shouldFail = false;
    this.failureError = null;
  }

  /**
   * Simula getBotMove
   */
  async getBotMove(fen: string): Promise<BotMoveResponse> {
    if (this.shouldFail && this.failureError) {
      throw this.failureError;
    }

    const mockResponse = this.mockResponses.get(fen);
    if (mockResponse) {
      return Promise.resolve(mockResponse);
    }

    // Respuesta por defecto si no hay mock específico
    return Promise.resolve({
      move: 'e7e5',
      evaluation: 0.15
    });
  }

  /**
   * Simula isAvailable
   */
  async isAvailable(): Promise<boolean> {
    return !this.shouldFail;
  }
}

/**
 * Factory para crear mocks del engine client
 */
export const createMockChessEngineClient = (): MockChessEngineClient => {
  return new MockChessEngineClient();
};

/**
 * Respuestas de ejemplo para tests
 */
export const MOCK_RESPONSES = {
  INITIAL_POSITION: {
    move: 'e7e5',
    evaluation: 0.15
  },
  AFTER_E4: {
    move: 'e7e5',
    evaluation: 0.10
  },
  WINNING_POSITION: {
    move: 'e7e8q', // Promoción a dama
    evaluation: 9.0
  },
  LOSING_POSITION: {
    move: 'e7e6',
    evaluation: -5.5
  }
};

