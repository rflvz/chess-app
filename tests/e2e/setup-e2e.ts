/**
 * Setup para tests E2E (End-to-End)
 * Configura servidores reales para pruebas de integración
 */

import { spawn, ChildProcess } from 'child_process';
import { promisify } from 'util';
import axios from 'axios';

export interface TestServers {
  backend: ChildProcess | null;
  chessEngine: ChildProcess | null;
}

export interface ServerHealth {
  backend: boolean;
  chessEngine: boolean;
}

/**
 * Espera a que un servidor esté disponible
 */
export async function waitForServer(url: string, timeout: number = 10000): Promise<boolean> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      await axios.get(`${url}/health`, { timeout: 1000 });
      return true;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return false;
}

/**
 * Inicia el servidor backend
 */
export async function startBackend(): Promise<ChildProcess> {
  const backendProcess = spawn('node', [
    'node_modules/.bin/ts-node-dev',
    '--respawn',
    '--transpile-only',
    'src/index.ts'
  ], {
    cwd: '/home/raflvz/Documentos/GitHub/chess-app/backend',
    stdio: 'pipe',
    detached: true
  });

  // Esperar a que el backend esté listo
  const backendReady = await waitForServer('http://localhost:3000');
  if (!backendReady) {
    throw new Error('Backend no se inició correctamente');
  }

  console.log('✅ Backend iniciado en puerto 3000');
  return backendProcess;
}

/**
 * Inicia el Chess Engine (Python)
 */
export async function startChessEngine(): Promise<ChildProcess> {
  const chessEngineProcess = spawn('python', ['app.py'], {
    cwd: '/home/raflvz/Documentos/GitHub/chess-app/chess-engine',
    stdio: 'pipe',
    detached: true,
    env: {
      ...process.env,
      PYTHONPATH: '/home/raflvz/Documentos/GitHub/chess-app/chess-engine'
    }
  });

  // Esperar a que el chess engine esté listo
  const engineReady = await waitForServer('http://localhost:5000');
  if (!engineReady) {
    throw new Error('Chess Engine no se inició correctamente');
  }

  console.log('✅ Chess Engine iniciado en puerto 5000');
  return chessEngineProcess;
}

/**
 * Inicia ambos servidores para tests E2E
 */
export async function startTestServers(): Promise<TestServers> {
  console.log('🚀 Iniciando servidores para tests E2E...');

  try {
    const [backend, chessEngine] = await Promise.all([
      startBackend(),
      startChessEngine()
    ]);

    return { backend, chessEngine };
  } catch (error) {
    console.error('❌ Error iniciando servidores:', error);
    throw error;
  }
}

/**
 * Detiene los servidores de test
 */
export async function stopTestServers(servers: TestServers): Promise<void> {
  console.log('🛑 Deteniendo servidores de test...');

  const promises: Promise<void>[] = [];

  if (servers.backend && !servers.backend.killed) {
    promises.push(new Promise<void>((resolve) => {
      servers.backend!.on('close', () => resolve());
      process.kill(-servers.backend.pid);
    }));
  }

  if (servers.chessEngine && !servers.chessEngine.killed) {
    promises.push(new Promise<void>((resolve) => {
      servers.chessEngine!.on('close', () => resolve());
      process.kill(-servers.chessEngine.pid);
    }));
  }

  await Promise.all(promises);
  console.log('✅ Servidores detenidos');
}

/**
 * Verifica que ambos servidores estén disponibles
 */
export async function checkServerHealth(): Promise<ServerHealth> {
  const [backend, chessEngine] = await Promise.all([
    waitForServer('http://localhost:3000').catch(() => false),
    waitForServer('http://localhost:5000').catch(() => false)
  ]);

  return { backend, chessEngine };
}

/**
 * Crea una partida de test
 */
export async function createTestGame(): Promise<string> {
  try {
    const response = await axios.post('http://localhost:3000/api/game/start', {}, {
      headers: { 'Content-Type': 'application/json' }
    });

    return response.data.gameId;
  } catch (error) {
    throw new Error(`Error creando partida de test: ${error}`);
  }
}

/**
 * Hace un movimiento en una partida de test
 */
export async function makeTestMove(gameId: string, move: string): Promise<any> {
  try {
    const response = await axios.post(
      `http://localhost:3000/api/game/${gameId}/move`,
      { move },
      { headers: { 'Content-Type': 'application/json' } }
    );

    return response.data;
  } catch (error) {
    throw new Error(`Error haciendo movimiento ${move}: ${error}`);
  }
}

/**
 * Pide movimiento del bot en una partida de test
 */
export async function getBotMove(gameId: string): Promise<any> {
  try {
    const response = await axios.post(`http://localhost:3000/api/game/${gameId}/bot-move`);
    return response.data;
  } catch (error) {
    throw new Error(`Error obteniendo movimiento del bot: ${error}`);
  }
}

/**
 * Obtiene el estado de una partida de test
 */
export async function getGameState(gameId: string): Promise<any> {
  try {
    const response = await axios.get(`http://localhost:3000/api/game/${gameId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error obteniendo estado de partida: ${error}`);
  }
}

