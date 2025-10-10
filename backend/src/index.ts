// Backend Entry Point - Chess App
// Este archivo será completado por el Agente 2: Backend Developer

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import gameRoutes from './routes/gameRoutes';
import { setupGameSocket } from './socket/gameSocket';

const app = express();
const httpServer = createServer(app);

// Socket.IO configurado para funcionalidades en tiempo real
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Configurar WebSocket para partidas
setupGameSocket(io);

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Rutas de la API
app.use('/api/game', gameRoutes);

httpServer.listen(PORT, () => {
  console.log(`🟢 Backend running on http://localhost:${PORT}`);
});

