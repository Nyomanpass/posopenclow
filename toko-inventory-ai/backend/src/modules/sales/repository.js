import { pool } from '../../db/index.js';
import { sqlNowInAppTimezone } from '../../utils/timezone.js';

export const withTransaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const getProductForUpdate = async (client, productId) => {
  const res = await client.query(
    'SELECT id, name, stock, selling_price FROM products WHERE id=$1 FOR UPDATE',
    [productId]
  );
  return res.rows[0];
};

export const createSaleRow = async (client, payload) => {
  const res = await client.query(
    `INSERT INTO sales
      (invoice_number,total_amount,paid_amount,change_amount,payment_method,sale_date,created_by,created_at)
     VALUES ($1,$2,$3,$4,$5,${sqlNowInAppTimezone},$6,${sqlNowInAppTimezone})
     RETURNING *`,
    [
      payload.invoice_number,
      payload.total_amount,
      payload.paid_amount,
      payload.change_amount,
      payload.payment_method,
      payload.created_by,
    ]
  );
  return res.rows[0];
};

export const updateSaleRow = async (client, saleId, payload) => {
  const res = await client.query(
    `UPDATE sales
     SET total_amount=$1, paid_amount=$2, change_amount=$3, payment_method=$4
     WHERE id=$5
     RETURNING *`,
    [
      payload.total_amount,
      payload.paid_amount,
      payload.change_amount,
      payload.payment_method,
      saleId,
    ]
  );
  return res.rows[0];
};

export const insertSaleItem = async (client, payload) => {
  const res = await client.query(
    `INSERT INTO sale_items (sale_id,product_id,quantity,price,subtotal)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [payload.sale_id, payload.product_id, payload.quantity, payload.price, payload.subtotal]
  );
  return res.rows[0];
};

export const updateProductStock = async (client, productId, delta) => {
  const res = await client.query(
    `UPDATE products
     SET stock = stock + $1, updated_at=${sqlNowInAppTimezone}
     WHERE id=$2
     RETURNING *`,
    [delta, productId]
  );
  return res.rows[0];
};

export const insertStockMovement = async (client, payload) => {
  const res = await client.query(
    `INSERT INTO stock_movements (product_id,type,quantity,note,created_by,created_at)
     VALUES ($1,$2,$3,$4,$5,${sqlNowInAppTimezone})
     RETURNING *`,
    [payload.product_id, payload.type, payload.quantity, payload.note, payload.created_by]
  );
  return res.rows[0];
};

export const getSaleForUpdate = async (client, saleId) => {
  const res = await client.query('SELECT * FROM sales WHERE id=$1 FOR UPDATE', [saleId]);
  return res.rows[0];
};

export const getSaleItems = async (client, saleId) => {
  const res = await client.query(
    `SELECT si.*, p.name AS product_name
     FROM sale_items si
     LEFT JOIN products p ON p.id = si.product_id
     WHERE si.sale_id=$1
     ORDER BY si.id`,
    [saleId]
  );
  return res.rows;
};

export const deleteSaleItems = async (client, saleId) => {
  await client.query('DELETE FROM sale_items WHERE sale_id=$1', [saleId]);
};

export const deleteSaleMovements = async (client, saleId) => {
  await client.query(`DELETE FROM stock_movements WHERE type='sale' AND note=$1`, [`Sale #${saleId}`]);
};

export const deleteSaleRow = async (client, saleId) => {
  const res = await client.query('DELETE FROM sales WHERE id=$1 RETURNING *', [saleId]);
  return res.rows[0];
};

export const listSales = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT s.*, COUNT(si.id)::int AS item_count
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT 100`
    );
    return res.rows;
  } finally {
    client.release();
  }
};

export const getSaleById = async (saleId) => {
  const client = await pool.connect();
  try {
    const saleRes = await client.query('SELECT * FROM sales WHERE id=$1', [saleId]);
    const sale = saleRes.rows[0];
    if (!sale) return null;

    sale.items = await getSaleItems(client, saleId);
    return sale;
  } finally {
    client.release();
  }
};
