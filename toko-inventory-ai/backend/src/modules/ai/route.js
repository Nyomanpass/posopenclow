import express from 'express';
import * as controller from './controller.js';
import { authMiddleware } from '../../middleware/auth.js';

const router = express.Router();

router.post('/chat', authMiddleware, controller.chat);

export default router;
