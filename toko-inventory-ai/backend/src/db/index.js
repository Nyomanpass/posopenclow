import dotenv from 'dotenv';
import pkg from 'pg';
import { APP_TIMEZONE } from '../utils/timezone.js';

dotenv.config();

const { Pool } = pkg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  options: `-c timezone=${APP_TIMEZONE}`,
});

pool.on('error', (err) => {
  console.error('Unexpected PG client error', err);
});

console.log('DB pool initialized');
