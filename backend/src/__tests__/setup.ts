/**
 * Setup global para Jest
 * Este archivo se ejecuta antes de cada test suite
 */

// Extender timeout para tests que interactúan con servicios externos
jest.setTimeout(10000);

// Mock de consola para evitar spam en tests
global.console = {
  ...console,
  log: jest.fn(), // Mock de console.log para evitar output en tests
  error: console.error, // Mantener error para debugging
  warn: console.warn, // Mantener warn para debugging
};

// Variables de entorno para testing
process.env.NODE_ENV = 'test';
process.env.PYTHON_ENGINE_URL = 'http://localhost:5000';

