import { pool } from '../../db/index.js';
import { sqlNowInAppTimezone } from '../../utils/timezone.js';

export const list = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.id`
    );
    return res.rows;
  } finally { client.release(); }
};

export const getById = async (id) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id=$1`,
      [id]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const create = async (p) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `INSERT INTO products (name,barcode,category_id,purchase_price,selling_price,stock,min_stock,unit,created_at,updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,${sqlNowInAppTimezone},${sqlNowInAppTimezone}) RETURNING *`,
      [p.name,p.barcode||'',p.category_id||null,p.purchase_price||0,p.selling_price||0,p.stock||0,p.min_stock||0,p.unit||'pcs']
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const update = async (id,p) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `UPDATE products SET name=$1,barcode=$2,category_id=$3,purchase_price=$4,selling_price=$5,stock=$6,min_stock=$7,unit=$8,updated_at=${sqlNowInAppTimezone} WHERE id=$9 RETURNING *`,
      [p.name,p.barcode||'',p.category_id||null,p.purchase_price||0,p.selling_price||0,p.stock||0,p.min_stock||0,p.unit||'pcs',id]
    );
    return res.rows[0];
  } finally { client.release(); }
};

export const remove = async (id) => {
  const client = await pool.connect();
  try {
    const res = await client.query('DELETE FROM products WHERE id=$1 RETURNING *', [id]);
    return res.rows[0];
  } finally { client.release(); }
};
