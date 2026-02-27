import { Router } from 'express';
import { getWeatherStats } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

router.get('/weather-stats', getWeatherStats);

export default router;
