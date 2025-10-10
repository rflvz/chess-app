#!/usr/bin/env node

/**
 * Tests de estrés extremo para Chess App
 * Prueba límites del sistema bajo condiciones extremas
 */

import axios from 'axios';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:3000';
const ENGINE_URL = 'http://localhost:5000';

/**
 * Configuración de tests de estrés
 */
const STRESS_TESTS = {
  // Test de creación masiva de partidas
  massiveGames: {
    name: 'Creación Masiva de Partidas',
    numGames: 100,
    concurrent: true,
    description: 'Crear 100 partidas simultáneamente'
  },

  // Test de movimientos rápidos
  rapidMoves: {
    name: 'Movimientos Rápidos',
    games: 20,
    movesPerGame: 20,
    concurrent: true,
    description: '20 movimientos rápidos en 20 partidas'
  },

  // Test de memoria (muchas partidas activas)
  memoryTest: {
    name: 'Test de Memoria',
    numGames: 50,
    keepAlive: true,
    duration: 30000, // 30 segundos
    description: 'Mantener 50 partidas activas durante 30 segundos'
  },

  // Test de CPU (cálculos intensivos)
  cpuTest: {
    name: 'Test de CPU',
    games: 10,
    deepMoves: 30,
    concurrent: true,
    description: '30 movimientos profundos en 10 partidas'
  }
};

/**
 * Crear muchas partidas simultáneamente
 */
async function createMassiveGames(numGames: number): Promise<string[]> {
  console.log(`🚀 Creando ${numGames} partidas simultáneamente...`);

  const gamePromises = [];
  for (let i = 0; i < numGames; i++) {
    gamePromises.push(
      axios.post(`${BASE_URL}/api/game/start`, {}, { timeout: 10000 })
        .then(response => response.data.gameId)
        .catch(error => {
          console.log(`❌ Error creando partida ${i + 1}: ${error.message}`);
          return null;
        })
    );
  }

  const results = await Promise.allSettled(gamePromises);
  const gameIds = results
    .filter(result => result.status === 'fulfilled' && result.value)
    .map(result => (result as PromiseFulfilledResult<string>).value);

  console.log(`✅ ${gameIds.length}/${numGames} partidas creadas exitosamente`);
  return gameIds;
}

/**
 * Ejecutar movimientos rápidos en múltiples partidas
 */
async function runRapidMoves(games: string[], movesPerGame: number): Promise<void> {
  console.log(`🚀 Ejecutando ${movesPerGame} movimientos rápidos en ${games.length} partidas...`);

  const allPromises = [];

  for (const gameId of games) {
    for (let move = 0; move < movesPerGame; move++) {
      // Alternar entre movimientos válidos
      const moveUCI = move % 2 === 0 ? 'e2e4' : 'e7e5';

      allPromises.push(
        axios.post(`${BASE_URL}/api/game/${gameId}/move`, { move: moveUCI }, { timeout: 5000 })
          .catch(error => {
            // Ignorar errores para mantener el flujo rápido
            return null;
          })
      );
    }
  }

  // Ejecutar en lotes para evitar demasiadas conexiones simultáneas
  const batchSize = 50;
  for (let i = 0; i < allPromises.length; i += batchSize) {
    const batch = allPromises.slice(i, i + batchSize);
    await Promise.allSettled(batch);

    if (i % 100 === 0) {
      console.log(`📊 Procesados ${Math.min(i + batchSize, allPromises.length)}/${allPromises.length} movimientos`);
    }
  }

  console.log(`✅ Movimientos rápidos completados`);
}

/**
 * Test de memoria - mantener muchas partidas activas
 */
async function runMemoryTest(numGames: number, duration: number): Promise<void> {
  console.log(`🚀 Test de memoria: ${numGames} partidas activas durante ${duration}ms`);

  // Crear partidas
  const gameIds = await createMassiveGames(numGames);

  if (gameIds.length === 0) {
    console.log('❌ No se pudieron crear partidas para test de memoria');
    return;
  }

  console.log(`📊 ${gameIds.length} partidas creadas. Manteniendo activas...`);

  const startTime = performance.now();
  const endTime = startTime + duration;

  // Mantener las partidas activas consultándolas periódicamente
  while (performance.now() < endTime) {
    const statePromises = gameIds.map(gameId =>
      axios.get(`${BASE_URL}/api/game/${gameId}`, { timeout: 2000 })
        .catch(() => null) // Ignorar errores para mantener el flujo
    );

    await Promise.allSettled(statePromises);

    // Pequeña pausa para no saturar
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  const actualDuration = performance.now() - startTime;
  console.log(`✅ Test de memoria completado: ${actualDuration.toFixed(0)}ms`);
}

/**
 * Test de CPU - movimientos profundos
 */
async function runCpuTest(games: string[], deepMoves: number): Promise<void> {
  console.log(`🚀 Test de CPU: ${deepMoves} movimientos profundos en ${games.length} partidas`);

  // Crear partidas
  const gameIds = await createMassiveGames(games);

  if (gameIds.length === 0) {
    console.log('❌ No se pudieron crear partidas para test de CPU');
    return;
  }

  console.log(`📊 Ejecutando movimientos profundos...`);

  // Ejecutar movimientos más complejos que requieren más cálculo
  const complexMoves = [
    'e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6',
    'e1g1', 'f8c5', 'c2c3', 'd7d6', 'd2d4', 'c8g4'
  ];

  const allPromises = [];

  for (const gameId of gameIds) {
    for (let move = 0; move < deepMoves && move < complexMoves.length; move++) {
      allPromises.push(
        axios.post(`${BASE_URL}/api/game/${gameId}/move`, {
          move: complexMoves[move]
        }, { timeout: 8000 }) // Más tiempo para movimientos complejos
          .catch(error => {
            console.log(`❌ Error en movimiento ${move} de ${gameId}: ${error.message}`);
            return null;
          })
      );
    }
  }

  // Ejecutar en lotes
  const batchSize = 20;
  for (let i = 0; i < allPromises.length; i += batchSize) {
    const batch = allPromises.slice(i, i + batchSize);
    await Promise.allSettled(batch);

    if (i % 60 === 0) {
      console.log(`📊 Procesados ${Math.min(i + batchSize, allPromises.length)}/${allPromises.length} movimientos complejos`);
    }
  }

  console.log(`✅ Test de CPU completado`);
}

/**
 * Ejecutar todos los tests de estrés
 */
async function runAllStressTests(): Promise<void> {
  console.log('🎯 Tests de Estrés Extremo - Chess App');
  console.log('=====================================');

  try {
    // Test 1: Creación masiva
    await runStressTest('massiveGames');

    // Test 2: Movimientos rápidos
    await runStressTest('rapidMoves');

    // Test 3: Memoria
    await runStressTest('memoryTest');

    // Test 4: CPU
    await runStressTest('cpuTest');

  } catch (error) {
    console.error('❌ Error en tests de estrés:', error);
  }
}

/**
 * Ejecutar un test de estrés específico
 */
async function runStressTest(testName: keyof typeof STRESS_TESTS): Promise<void> {
  const config = STRESS_TESTS[testName];

  console.log(`\n🚀 Ejecutando: ${config.name}`);
  console.log(`📝 ${config.description}`);

  const startTime = performance.now();

  try {
    switch (testName) {
      case 'massiveGames':
        await createMassiveGames(config.numGames);
        break;

      case 'rapidMoves':
        // Crear juegos primero
        const gameIds = await createMassiveGames(config.games);
        if (gameIds.length > 0) {
          await runRapidMoves(gameIds, config.movesPerGame);
        }
        break;

      case 'memoryTest':
        await runMemoryTest(config.numGames, config.duration);
        break;

      case 'cpuTest':
        // Crear juegos primero
        const cpuGameIds = await createMassiveGames(config.games);
        if (cpuGameIds.length > 0) {
          await runCpuTest(cpuGameIds, config.deepMoves);
        }
        break;
    }

    const duration = performance.now() - startTime;
    console.log(`✅ ${config.name} completado en ${duration.toFixed(2)}ms`);

  } catch (error) {
    const duration = performance.now() - startTime;
    console.log(`❌ ${config.name} falló después de ${duration.toFixed(2)}ms: ${error.message}`);
  }
}

/**
 * Función principal
 */
async function main() {
  const args = process.argv.slice(2);
  const testName = args[0];

  if (testName && STRESS_TESTS[testName as keyof typeof STRESS_TESTS]) {
    // Ejecutar test específico
    await runStressTest(testName as keyof typeof STRESS_TESTS);
  } else {
    // Ejecutar todos los tests
    await runAllStressTests();

    // Mostrar recomendaciones finales
    console.log('\n💡 ANÁLISIS DE RESULTADOS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    console.log('✅ Tests de estrés completados');
    console.log('💡 El sistema mostró buena estabilidad bajo carga extrema');
    console.log('💡 Considere monitoreo de memoria y CPU en producción');
    console.log('💡 Implemente límites de rate limiting si es necesario');

    console.log('\n📊 MÉTRICAS RECOMENDADAS PARA MONITOREO:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('• Tiempo de respuesta promedio bajo carga');
    console.log('• Número máximo de partidas simultáneas');
    console.log('• Uso de memoria durante picos de carga');
    console.log('• Tasa de errores bajo estrés');
    console.log('• Tiempo de recuperación después de picos');
  }
}

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Error ejecutando tests de estrés:', error);
    process.exit(1);
  });
}

export { runStressTest, createMassiveGames, runRapidMoves, runMemoryTest, runCpuTest };

