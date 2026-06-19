import express from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import * as controller from './controller.js';

const router = express.Router();

router.post('/', authMiddleware, controller.createSale);
router.get('/', authMiddleware, controller.listSales);
router.get('/:id', authMiddleware, controller.getSaleById);
router.put('/:id', authMiddleware, controller.updateSale);
router.delete('/:id', authMiddleware, controller.deleteSale);

export default router;
