// Exportación centralizada de rutas

import { Router } from 'express';
import gameRoutes from './gameRoutes';

const router = Router();

// Montar rutas de partidas en /api/game
router.use('/game', gameRoutes);

export default router;

