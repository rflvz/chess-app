#!/usr/bin/env node

/**
 * Script para gestionar servidores durante tests E2E
 * Permite iniciar y detener servidores de forma controlada
 */

import { spawn, execSync } from 'child_process';
import { promisify } from 'util';
import axios from 'axios';

const execAsync = promisify(execSync);

/**
 * Espera a que un servidor esté disponible
 */
async function waitForServer(url, timeout = 10000) {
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
 * Inicia el Chess Engine
 */
async function startChessEngine() {
  console.log('🚀 Iniciando Chess Engine...');

  const chessEngineProcess = spawn('python', ['app.py'], {
    cwd: '/home/raflvz/Documentos/GitHub/chess-app/chess-engine',
    stdio: 'pipe',
    detached: true,
    env: {
      ...process.env,
      PYTHONPATH: '/home/raflvz/Documentos/GitHub/chess-app/chess-engine'
    }
  });

  // Esperar a que esté listo
  const ready = await waitForServer('http://localhost:5000');
  if (!ready) {
    throw new Error('Chess Engine no se inició correctamente');
  }

  console.log('✅ Chess Engine iniciado en puerto 5000');
  return chessEngineProcess;
}

/**
 * Inicia el Backend
 */
async function startBackend() {
  console.log('🚀 Iniciando Backend...');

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

  // Esperar a que esté listo
  const ready = await waitForServer('http://localhost:3000');
  if (!ready) {
    throw new Error('Backend no se inició correctamente');
  }

  console.log('✅ Backend iniciado en puerto 3000');
  return backendProcess;
}

/**
 * Detiene servidores
 */
async function stopServers(servers) {
  console.log('🛑 Deteniendo servidores...');

  const promises = [];

  if (servers.backend && !servers.backend.killed) {
    promises.push(new Promise(resolve => {
      servers.backend.on('close', () => resolve());
      process.kill(-servers.backend.pid);
    }));
  }

  if (servers.chessEngine && !servers.chessEngine.killed) {
    promises.push(new Promise(resolve => {
      servers.chessEngine.on('close', () => resolve());
      process.kill(-servers.chessEngine.pid);
    }));
  }

  await Promise.all(promises);
  console.log('✅ Servidores detenidos');
}

/**
 * Main function
 */
async function main() {
  const command = process.argv[2];

  try {
    switch (command) {
      case 'start':
        console.log('🎯 Iniciando servidores para tests E2E...');
        const servers = await Promise.all([
          startBackend(),
          startChessEngine()
        ]);

        // Guardar PIDs para poder detenerlos después
        const pids = servers.map(s => s.pid);
        console.log(`✅ Servidores iniciados. PIDs: ${pids.join(', ')}`);

        // Mantener el proceso vivo
        process.stdin.resume();

        // Manejar señales de interrupción
        process.on('SIGINT', async () => {
          console.log('\n🛑 Recibida señal de interrupción...');
          await stopServers({ backend: servers[0], chessEngine: servers[1] });
          process.exit(0);
        });

        break;

      case 'stop':
        // Aquí se podría implementar lógica para detener servidores específicos
        console.log('🛑 Función de stop no implementada aún');
        break;

      default:
        console.log('Uso:');
        console.log('  node scripts/test-servers.js start  # Iniciar servidores');
        console.log('  node scripts/test-servers.js stop   # Detener servidores');
        process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();

