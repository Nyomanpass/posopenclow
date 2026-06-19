import express from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import * as controller from './controller.js';

const router = express.Router();

router.post('/in', authMiddleware, controller.stockIn);
router.post('/out', authMiddleware, controller.stockOut);
router.get('/history', authMiddleware, controller.history);

export default router;
