import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/route.js';
import categoriesRoutes from './modules/categories/route.js';
import productsRoutes from './modules/products/route.js';
import stockRoutes from './modules/stock/route.js';
import salesRoutes from './modules/sales/route.js';
import reportsRoutes from './modules/reports/route.js';
import aiRoutes from './modules/ai/route.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/ai', aiRoutes);

app.use(errorHandler);

export default app;
