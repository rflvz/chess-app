#!/usr/bin/env node

/**
 * Tests de carga avanzados para Chess App
 * Prueba concurrencia, rendimiento y límites del sistema
 */

import axios from 'axios';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:3000';
const ENGINE_URL = 'http://localhost:5000';

/**
 * Configuración de tests de carga
 */
const LOAD_TESTS = {
  // Test básico de concurrencia
  concurrency: {
    name: 'Test de Concurrencia Básica',
    users: 10,
    duration: 5000, // 5 segundos
    requestsPerUser: 5
  },

  // Test de estrés
  stress: {
    name: 'Test de Estrés',
    users: 50,
    duration: 10000, // 10 segundos
    requestsPerUser: 10
  },

  // Test de límites
  limits: {
    name: 'Test de Límites',
    users: 100,
    duration: 15000, // 15 segundos
    requestsPerUser: 15
  }
};

/**
 * Estadísticas de rendimiento
 * @typedef {Object} PerformanceStats
 * @property {number} totalRequests
 * @property {number} successfulRequests
 * @property {number} failedRequests
 * @property {number} averageResponseTime
 * @property {number} minResponseTime
 * @property {number} maxResponseTime
 * @property {number} requestsPerSecond
 * @property {string[]} errors
 */

/**
 * Crear nueva partida
 * @returns {Promise<string>}
 */
async function createGame() {
  try {
    const response = await axios.post(`${BASE_URL}/api/game/start`, {}, {
      timeout: 5000
    });
    return response.data.gameId;
  } catch (error) {
    throw new Error(`Error creando partida: ${error.message}`);
  }
}

/**
 * Hacer movimiento en partida
 * @param {string} gameId
 * @param {string} move
 * @returns {Promise<any>}
 */
async function makeMove(gameId, move) {
  try {
    const response = await axios.post(
      `${BASE_URL}/api/game/${gameId}/move`,
      { move },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    throw new Error(`Error haciendo movimiento ${move}: ${error.message}`);
  }
}

/**
 * Obtener movimiento del bot
 * @param {string} gameId
 * @returns {Promise<any>}
 */
async function getBotMove(gameId) {
  try {
    const response = await axios.post(`${BASE_URL}/api/game/${gameId}/bot-move`, {}, {
      timeout: 10000 // Más tiempo para el bot
    });
    return response.data;
  } catch (error) {
    throw new Error(`Error obteniendo movimiento del bot: ${error.message}`);
  }
}

/**
 * Ejecutar test de carga para un usuario
 * @param {number} userId
 * @param {any} config
 * @param {PerformanceStats} stats
 */
async function runUserLoadTest(userId, config, stats) {
  const startTime = performance.now();
  let requestsCompleted = 0;

  try {
    for (let i = 0; i < config.requestsPerUser; i++) {
      const requestStart = performance.now();

      try {
        // Crear partida
        const gameId = await createGame();

        // Hacer algunos movimientos
        await makeMove(gameId, 'e2e4');

        // Pedir movimiento del bot si está disponible
        try {
          await getBotMove(gameId);
        } catch (botError) {
          // Si el bot falla, continuar con movimientos manuales
          await makeMove(gameId, 'e7e5');
        }

        requestsCompleted++;
        const requestTime = performance.now() - requestStart;
        stats.averageResponseTime = (stats.averageResponseTime * (requestsCompleted - 1) + requestTime) / requestsCompleted;

        if (requestTime < stats.minResponseTime || stats.minResponseTime === 0) {
          stats.minResponseTime = requestTime;
        }

        if (requestTime > stats.maxResponseTime) {
          stats.maxResponseTime = requestTime;
        }

        stats.successfulRequests++;

      } catch (error) {
        stats.failedRequests++;
        stats.errors.push(`${userId}-${i}: ${error.message}`);
      }
    }

  } catch (error) {
    stats.errors.push(`${userId}: Error general: ${error.message}`);
  }

  stats.totalRequests += requestsCompleted;
  const userDuration = performance.now() - startTime;
  console.log(`Usuario ${userId}: ${requestsCompleted} requests en ${userDuration.toFixed(2)}ms`);
}

/**
 * Ejecutar test de carga completo
 * @param {string} testName
 * @param {any} config
 * @returns {Promise<PerformanceStats>}
 */
async function runLoadTest(testName, config) {
  console.log(`\n🚀 Iniciando ${testName}`);
  console.log(`Usuarios: ${config.users}, Duración: ${config.duration}ms, Requests/Usuario: ${config.requestsPerUser}`);

  const stats = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    minResponseTime: 0,
    maxResponseTime: 0,
    requestsPerSecond: 0,
    errors: []
  };

  const startTime = performance.now();

  // Crear promesas para todos los usuarios
  const userPromises = [];
  for (let i = 0; i < config.users; i++) {
    userPromises.push(runUserLoadTest(i + 1, config, stats));
  }

  // Ejecutar todas las promesas (simultáneamente para máxima concurrencia)
  await Promise.allSettled(userPromises);

  const totalDuration = performance.now() - startTime;
  stats.requestsPerSecond = (stats.totalRequests / totalDuration) * 1000;

  return stats;
}

/**
 * Mostrar resultados de rendimiento
 * @param {string} testName
 * @param {Object} stats
 */
function displayResults(testName, stats) {
  console.log(`\n📊 Resultados de ${testName}:`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`Total de requests: ${stats.totalRequests}`);
  console.log(`Requests exitosos: ${stats.successfulRequests}`);
  console.log(`Requests fallidos: ${stats.failedRequests}`);
  console.log(`Tasa de éxito: ${((stats.successfulRequests / stats.totalRequests) * 100).toFixed(2)}%`);
  console.log(`Tiempo promedio de respuesta: ${stats.averageResponseTime.toFixed(2)}ms`);
  console.log(`Tiempo mínimo de respuesta: ${stats.minResponseTime.toFixed(2)}ms`);
  console.log(`Tiempo máximo de respuesta: ${stats.maxResponseTime.toFixed(2)}ms`);
  console.log(`Requests por segundo: ${stats.requestsPerSecond.toFixed(2)}`);

  if (stats.errors.length > 0) {
    console.log(`\n❌ Errores encontrados (${stats.errors.length}):`);
    stats.errors.slice(0, 5).forEach(error => console.log(`   • ${error}`));
    if (stats.errors.length > 5) {
      console.log(`   ... y ${stats.errors.length - 5} errores más`);
    }
  } else {
    console.log(`\n✅ Sin errores encontrados`);
  }
}

/**
 * Verificar que los servidores estén disponibles
 * @returns {Promise<boolean>}
 */
async function checkServers() {
  try {
    await axios.get(`${BASE_URL}/health`, { timeout: 2000 });
    console.log(`✅ Backend disponible en ${BASE_URL}`);
    return true;
  } catch (error) {
    console.log(`❌ Backend no disponible en ${BASE_URL}`);
    return false;
  }
}

/**
 * Función principal
 */
async function main() {
  console.log('🎯 Tests de Carga Avanzados - Chess App');
  console.log('=======================================');

  // Verificar servidores
  if (!(await checkServers())) {
    console.log('\n❌ No se puede ejecutar tests de carga: servidores no disponibles');
    console.log('💡 Inicia los servidores primero:');
    console.log('   cd backend && npm run dev');
    console.log('   cd ../chess-engine && python mock_server.py');
    process.exit(1);
  }

  const results = {};

  // Ejecutar cada test de carga
  for (const [testKey, config] of Object.entries(LOAD_TESTS)) {
    try {
      const stats = await runLoadTest(config.name, config);
      results[testKey] = stats;
      displayResults(config.name, stats);
    } catch (error) {
      console.log(`❌ Error en ${config.name}: ${error.message}`);
      results[testKey] = { error: error.message };
    }
  }

  // Resumen general
  console.log('\n📈 RESUMEN GENERAL DE CARGA');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  let totalRequests = 0;
  let totalSuccessful = 0;
  let totalErrors = 0;

  for (const [testKey, stats] of Object.entries(results)) {
    if (stats.error) {
      console.log(`${testKey}: ❌ Error - ${stats.error}`);
      continue;
    }

    const { totalRequests: requests, successfulRequests, failedRequests, errors } = stats;

    console.log(`${testKey}: ${successfulRequests}/${requests} ✅ (${((successfulRequests / requests) * 100).toFixed(1)}%)`);

    totalRequests += requests;
    totalSuccessful += successfulRequests;
    totalErrors += errors.length;
  }

  console.log(`\n📊 TOTAL: ${totalSuccessful}/${totalRequests} requests exitosos (${((totalSuccessful / totalRequests) * 100).toFixed(1)}%)`);

  if (totalErrors > 0) {
    console.log(`❌ ${totalErrors} errores encontrados durante los tests`);
  } else {
    console.log(`✅ Sin errores críticos encontrados`);
  }

  // Recomendaciones basadas en resultados
  console.log('\n💡 RECOMENDACIONES:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  if (totalSuccessful / totalRequests > 0.95) {
    console.log('✅ Excelente rendimiento bajo carga');
    console.log('💡 El sistema puede manejar carga alta sin problemas');
  } else if (totalSuccessful / totalRequests > 0.8) {
    console.log('⚠️  Buen rendimiento, pero con algunos fallos');
    console.log('💡 Considerar optimizaciones para mayor estabilidad');
  } else {
    console.log('❌ Rendimiento bajo carga necesita mejoras');
    console.log('💡 Revisar logs del servidor y considerar optimizaciones');
  }

  console.log('\n🎉 Tests de carga completados!');
}

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Error ejecutando tests de carga:', error);
    process.exit(1);
  });
}

export { runLoadTest, createGame, makeMove, getBotMove };

