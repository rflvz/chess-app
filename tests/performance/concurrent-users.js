#!/usr/bin/env node

/**
 * Test de múltiples usuarios concurrentes jugando simultáneamente
 * Simula un escenario real de múltiples jugadores usando la aplicación
 */

import axios from 'axios';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:3000';

/**
 * Estadísticas por usuario
 */
interface UserStats {
  userId: number;
  gamesCreated: number;
  movesMade: number;
  botMovesRequested: number;
  totalTime: number;
  errors: string[];
}

/**
 * Simular un usuario jugando ajedrez
 */
async function simulateUser(userId: number, duration: number): Promise<UserStats> {
  const stats: UserStats = {
    userId,
    gamesCreated: 0,
    movesMade: 0,
    botMovesRequested: 0,
    totalTime: 0,
    errors: []
  };

  const startTime = performance.now();
  const endTime = startTime + duration;

  try {
    // Crear múltiples partidas durante la sesión
    const maxGames = 3;
    const gameIds: string[] = [];

    for (let gameIndex = 0; gameIndex < maxGames; gameIndex++) {
      try {
        const response = await axios.post(`${BASE_URL}/api/game/start`, {}, {
          timeout: 3000
        });

        const gameId = response.data.gameId;
        gameIds.push(gameId);
        stats.gamesCreated++;

        // Jugar algunos movimientos en esta partida
        const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6'];
        let moveIndex = 0;

        while (moveIndex < moves.length && performance.now() < endTime) {
          try {
            // Movimiento del usuario
            await axios.post(
              `${BASE_URL}/api/game/${gameId}/move`,
              { move: moves[moveIndex] },
              { timeout: 3000 }
            );
            stats.movesMade++;
            moveIndex++;

            // Pedir movimiento del bot si está disponible
            try {
              await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`, {}, {
                timeout: 5000
              });
              stats.botMovesRequested++;
            } catch (botError) {
              // Si el bot falla, hacer otro movimiento manual
              if (moveIndex < moves.length) {
                await axios.post(
                  `${BASE_URL}/api/game/${gameId}/move`,
                  { move: moves[moveIndex] },
                  { timeout: 3000 }
                );
                stats.movesMade++;
                moveIndex++;
              }
            }

            // Pequeña pausa entre movimientos
            await new Promise(resolve => setTimeout(resolve, 200));

          } catch (moveError) {
            stats.errors.push(`Usuario ${userId}, Partida ${gameId}, Movimiento ${moveIndex}: ${moveError.message}`);
            break;
          }
        }

      } catch (gameError) {
        stats.errors.push(`Usuario ${userId}, Error creando partida ${gameIndex}: ${gameError.message}`);
      }
    }

  } catch (error) {
    stats.errors.push(`Usuario ${userId}, Error general: ${error.message}`);
  }

  stats.totalTime = performance.now() - startTime;
  return stats;
}

/**
 * Ejecutar test de múltiples usuarios concurrentes
 */
async function runConcurrentUsersTest(numUsers: number, duration: number): Promise<UserStats[]> {
  console.log(`🚀 Simulando ${numUsers} usuarios jugando durante ${duration}ms`);

  // Crear promesas para todos los usuarios
  const userPromises = [];
  for (let i = 0; i < numUsers; i++) {
    userPromises.push(simulateUser(i + 1, duration));
  }

  // Ejecutar todas las sesiones de usuario simultáneamente
  const results = await Promise.allSettled(userPromises);

  const successfulUsers = results
    .filter(result => result.status === 'fulfilled')
    .map(result => (result as PromiseFulfilledResult<UserStats>).value);

  const failedUsers = results.filter(result => result.status === 'rejected').length;

  console.log(`✅ ${successfulUsers.length}/${numUsers} usuarios completaron exitosamente`);
  if (failedUsers > 0) {
    console.log(`❌ ${failedUsers} usuarios fallaron`);
  }

  return successfulUsers;
}

/**
 * Mostrar estadísticas agregadas
 */
function displayAggregatedStats(users: UserStats[]): void {
  if (users.length === 0) {
    console.log('❌ No hay estadísticas para mostrar');
    return;
  }

  console.log('\n📊 ESTADÍSTICAS AGREGADAS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const totalGames = users.reduce((sum, user) => sum + user.gamesCreated, 0);
  const totalMoves = users.reduce((sum, user) => sum + user.movesMade, 0);
  const totalBotMoves = users.reduce((sum, user) => sum + user.botMovesRequested, 0);
  const totalErrors = users.reduce((sum, user) => sum + user.errors.length, 0);
  const avgTime = users.reduce((sum, user) => sum + user.totalTime, 0) / users.length;

  console.log(`Usuarios activos: ${users.length}`);
  console.log(`Partidas creadas: ${totalGames}`);
  console.log(`Movimientos realizados: ${totalMoves}`);
  console.log(`Movimientos del bot: ${totalBotMoves}`);
  console.log(`Errores encontrados: ${totalErrors}`);
  console.log(`Tiempo promedio por usuario: ${avgTime.toFixed(2)}ms`);

  // Estadísticas por usuario
  console.log('\n📋 DETALLE POR USUARIO:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  users.forEach(user => {
    console.log(`Usuario ${user.userId}: ${user.gamesCreated} juegos, ${user.movesMade} movimientos, ${user.botMovesRequested} bot moves, ${user.totalTime.toFixed(0)}ms`);

    if (user.errors.length > 0) {
      console.log(`  ❌ ${user.errors.length} errores`);
    }
  });

  // Análisis de rendimiento
  console.log('\n📈 ANÁLISIS DE RENDIMIENTO:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const successRate = totalMoves > 0 ? ((totalMoves - totalErrors) / totalMoves * 100) : 100;
  console.log(`Tasa de éxito de movimientos: ${successRate.toFixed(2)}%`);

  if (avgTime < 1000) {
    console.log('✅ Excelente rendimiento (respuesta rápida)');
  } else if (avgTime < 5000) {
    console.log('⚠️  Buen rendimiento (respuesta aceptable)');
  } else {
    console.log('❌ Rendimiento lento (necesita optimización)');
  }
}

/**
 * Función principal
 */
async function main() {
  const args = process.argv.slice(2);
  const numUsers = parseInt(args[0]) || 5;
  const duration = parseInt(args[1]) || 10000; // 10 segundos por defecto

  console.log('🎯 Test de Múltiples Usuarios Concurrentes');
  console.log('=========================================');
  console.log(`Usuarios: ${numUsers}, Duración: ${duration}ms`);

  try {
    const userStats = await runConcurrentUsersTest(numUsers, duration);
    displayAggregatedStats(userStats);

  } catch (error) {
    console.error('❌ Error ejecutando test de usuarios concurrentes:', error);
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { simulateUser, runConcurrentUsersTest };

