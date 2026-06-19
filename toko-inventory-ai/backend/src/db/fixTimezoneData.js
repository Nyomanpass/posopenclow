import { pool } from './index.js';

const fix = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const salesFix = await client.query(
      `UPDATE sales
       SET created_at = sale_date
       WHERE sale_date::date = created_at::date + 1
         AND sale_date::time = created_at::time
       RETURNING id`
    );

    const saleMovementFix = await client.query(
      `UPDATE stock_movements sm
       SET created_at = s.sale_date
       FROM sales s
       WHERE sm.type = 'sale'
         AND sm.note = CONCAT('Sale #', s.id)
         AND s.sale_date::date = sm.created_at::date + 1
         AND s.sale_date::time = sm.created_at::time
       RETURNING sm.id`
    );

    const stockInFix = await client.query(
      `UPDATE stock_movements
       SET created_at = created_at + INTERVAL '1 day'
       WHERE type = 'in'
         AND created_at::date = CURRENT_DATE - INTERVAL '1 day'
       RETURNING id`
    );

    await client.query('COMMIT');

    console.log(
      JSON.stringify(
        {
          salesFixed: salesFix.rowCount,
          saleMovementsFixed: saleMovementFix.rowCount,
          stockInFixed: stockInFix.rowCount,
        },
        null,
        2
      )
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end().catch(() => {});
  }
};

fix().catch((err) => {
  console.error(err);
  process.exit(1);
});
