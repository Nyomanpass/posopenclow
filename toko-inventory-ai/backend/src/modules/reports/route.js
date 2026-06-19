import express from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import * as controller from './controller.js';

const router = express.Router();

router.get('/summary', authMiddleware, controller.summary);
router.get('/today/transactions', authMiddleware, controller.todayTransactions);
router.get('/today/revenue', authMiddleware, controller.todayRevenue);
router.get('/range', authMiddleware, controller.rangeSales);
router.get('/low-stock', authMiddleware, controller.lowStock);
router.get('/top-selling', authMiddleware, controller.topSelling);
router.get('/export/sales', authMiddleware, controller.exportSales);

export default router;
