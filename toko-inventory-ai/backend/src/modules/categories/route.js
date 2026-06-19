import express from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import * as controller from './controller.js';

const router = express.Router();

router.get('/', authMiddleware, controller.list);
router.get('/:id', authMiddleware, controller.getById);
router.post('/', authMiddleware, controller.create);
router.put('/:id', authMiddleware, controller.update);
router.delete('/:id', authMiddleware, controller.remove);

export default router;
