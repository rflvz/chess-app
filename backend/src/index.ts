// Backend Entry Point - Chess App
// Este archivo será completado por el Agente 2: Backend Developer

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// TODO: Agente 2 implementará:
// - Routes para gestión de partidas
// - Controllers para lógica de negocio
// - Services para integración con Python
// - WebSocket events con Socket.IO

httpServer.listen(PORT, () => {
  console.log(`🟢 Backend running on http://localhost:${PORT}`);
});

