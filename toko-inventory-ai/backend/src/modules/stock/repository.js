import { pool } from '../../db/index.js';
import { sqlNowInAppTimezone } from '../../utils/timezone.js';

export const insertMovement = async (product_id, type, quantity, note, created_by) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `INSERT INTO stock_movements (product_id,type,quantity,note,created_by,created_at)
       VALUES ($1,$2,$3,$4,$5,${sqlNowInAppTimezone}) RETURNING *`,
      [product_id,type,quantity,note,created_by]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const adjustStock = async (product_id, delta) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `UPDATE products SET stock = stock + $1, updated_at=${sqlNowInAppTimezone} WHERE id=$2 RETURNING *`,
      [delta, product_id]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const getProduct = async (id) => { const client = await pool.connect(); try { const res = await client.query('SELECT * FROM products WHERE id=$1',[id]); return res.rows[0]; } finally { client.release(); } };

export const listMovements = async () => { const client = await pool.connect(); try { const res = await client.query('SELECT sm.*, p.name as product_name FROM stock_movements sm LEFT JOIN products p ON p.id=sm.product_id ORDER BY sm.created_at DESC'); return res.rows; } finally { client.release(); } };
