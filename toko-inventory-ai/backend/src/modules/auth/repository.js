import { pool } from '../../db/index.js';

export const getUserByEmail = async (email) => {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT * FROM users WHERE email=$1 LIMIT 1', [email]);
    return res.rows[0];
  } finally {
    client.release();
  }
};
