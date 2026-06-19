import { pool } from '../../db/index.js';
import { sqlNowInAppTimezone } from '../../utils/timezone.js';

export const list = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT c.*, COUNT(p.id)::int AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.id`
    );
    return res.rows;
  } finally {
    client.release();
  }
};

export const getById = async (id) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT c.*, COUNT(p.id)::int AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       WHERE c.id=$1
       GROUP BY c.id`,
      [id]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const create = async ({ name }) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `INSERT INTO categories (name,created_at,updated_at)
       VALUES ($1, ${sqlNowInAppTimezone}, ${sqlNowInAppTimezone})
       RETURNING *`,
      [name]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const update = async (id, { name }) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `UPDATE categories
       SET name=$1, updated_at=${sqlNowInAppTimezone}
       WHERE id=$2
       RETURNING *`,
      [name, id]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const remove = async (id) => {
  const client = await pool.connect();
  try {
    const res = await client.query('DELETE FROM categories WHERE id=$1 RETURNING *', [id]);
    return res.rows[0];
  } finally { client.release(); }
};
