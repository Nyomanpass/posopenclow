import { pool } from '../../db/index.js';
import ExcelJS from 'exceljs';
import {
  getDateInAppTimezone,
  sqlTodayInAppTimezone,
  sqlYesterdayInAppTimezone,
} from '../../utils/timezone.js';

export const getTodayTransactions = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT * FROM sales WHERE DATE(sale_date)=${sqlTodayInAppTimezone} ORDER BY created_at DESC`
    );
    return res.rows;
  } finally { client.release(); }
};

export const getYesterdayTransactions = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT * FROM sales WHERE DATE(sale_date)=${sqlYesterdayInAppTimezone} ORDER BY created_at DESC`
    );
    return res.rows;
  } finally { client.release(); }
};

export const getTodayRevenue = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT COALESCE(SUM(total_amount),0) as revenue FROM sales WHERE DATE(sale_date)=${sqlTodayInAppTimezone}`
    );
    return { revenue: res.rows[0].revenue };
  } finally { client.release(); }
};

export const getYesterdayRevenue = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT COALESCE(SUM(total_amount),0) as revenue FROM sales WHERE DATE(sale_date)=${sqlYesterdayInAppTimezone}`
    );
    return { revenue: res.rows[0].revenue };
  } finally { client.release(); }
};

export const getSalesByDateRange = async (start, end) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT s.*, COUNT(si.id)::int AS item_count
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE DATE(s.sale_date) BETWEEN $1 AND $2
       GROUP BY s.id
       ORDER BY s.sale_date DESC, s.id DESC`,
      [start, end]
    );
    return res.rows;
  } finally { client.release(); }
};

export const getLowStockProducts = async () => {
  const client = await pool.connect();
  try { const res = await client.query('SELECT * FROM products WHERE stock <= min_stock ORDER BY stock ASC'); return res.rows; } finally { client.release(); }
};

export const getTopSellingProducts = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT si.product_id, p.name, SUM(si.quantity)::int AS total_qty, SUM(si.subtotal) AS total_revenue
       FROM sale_items si
       JOIN products p ON p.id=si.product_id
       GROUP BY si.product_id,p.name
       ORDER BY total_qty DESC, total_revenue DESC
       LIMIT 10`
    );
    return res.rows;
  } finally { client.release(); }
};

export const getTopSellingProductsByDateRange = async (start, end) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT si.product_id, p.name, SUM(si.quantity)::int AS total_qty, SUM(si.subtotal) AS total_revenue
       FROM sale_items si
       JOIN products p ON p.id = si.product_id
       JOIN sales s ON s.id = si.sale_id
       WHERE DATE(s.sale_date) BETWEEN $1 AND $2
       GROUP BY si.product_id, p.name
       ORDER BY total_qty DESC, total_revenue DESC
       LIMIT 10`,
      [start, end]
    );
    return res.rows;
  } finally {
    client.release();
  }
};

export const getTodayTopSellingProducts = async () => {
  const today = getDateInAppTimezone(0);
  return getTopSellingProductsByDateRange(today, today);
};

export const getYesterdayTopSellingProducts = async () => {
  const date = getDateInAppTimezone(-1);
  return getTopSellingProductsByDateRange(date, date);
};

export const getTodayStockIn = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT COALESCE(SUM(quantity),0)::int AS total_quantity, COUNT(*)::int AS movement_count
       FROM stock_movements
       WHERE type='in' AND DATE(created_at)=${sqlTodayInAppTimezone}`
    );
    return {
      total_quantity: Number(res.rows[0].total_quantity || 0),
      movement_count: Number(res.rows[0].movement_count || 0),
    };
  } finally {
    client.release();
  }
};

export const getYesterdayStockIn = async () => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT COALESCE(SUM(quantity),0)::int AS total_quantity, COUNT(*)::int AS movement_count
       FROM stock_movements
       WHERE type='in' AND DATE(created_at)=${sqlYesterdayInAppTimezone}`
    );
    return {
      total_quantity: Number(res.rows[0].total_quantity || 0),
      movement_count: Number(res.rows[0].movement_count || 0),
    };
  } finally {
    client.release();
  }
};

export const getReportSummary = async (start, end) => {
  const client = await pool.connect();
  try {
    const effectiveStart = start || getDateInAppTimezone(0);
    const effectiveEnd = end || effectiveStart;

    const [todayRevenueRes, todayTransactionsRes, rangeSalesRes, lowStockRes, topSellingRes] = await Promise.all([
      client.query(
        `SELECT COALESCE(SUM(total_amount),0) AS revenue FROM sales WHERE DATE(sale_date)=${sqlTodayInAppTimezone}`
      ),
      client.query(
        `SELECT COUNT(*)::int AS count FROM sales WHERE DATE(sale_date)=${sqlTodayInAppTimezone}`
      ),
      client.query(
        `SELECT COUNT(*)::int AS count, COALESCE(SUM(total_amount),0) AS revenue
         FROM sales
         WHERE DATE(sale_date) BETWEEN $1 AND $2`,
        [effectiveStart, effectiveEnd]
      ),
      client.query('SELECT COUNT(*)::int AS count FROM products WHERE stock <= min_stock'),
      client.query(
        `SELECT p.name, SUM(si.quantity)::int AS total_qty
         FROM sale_items si
         JOIN products p ON p.id=si.product_id
         JOIN sales s ON s.id=si.sale_id
         WHERE DATE(s.sale_date) BETWEEN $1 AND $2
         GROUP BY p.name
         ORDER BY total_qty DESC
         LIMIT 1`,
        [effectiveStart, effectiveEnd]
      ),
    ]);

    return {
      todayRevenue: Number(todayRevenueRes.rows[0].revenue || 0),
      todayTransactions: Number(todayTransactionsRes.rows[0].count || 0),
      rangeRevenue: Number(rangeSalesRes.rows[0].revenue || 0),
      rangeTransactions: Number(rangeSalesRes.rows[0].count || 0),
      lowStockCount: Number(lowStockRes.rows[0].count || 0),
      topProduct: topSellingRes.rows[0] || null,
      start: effectiveStart,
      end: effectiveEnd,
    };
  } finally {
    client.release();
  }
};

export const exportSalesReport = async (date) => {
  const client = await pool.connect();
  try {
    const res = date ? await client.query('SELECT * FROM sales WHERE DATE(sale_date)=$1 ORDER BY sale_date', [date]) : await client.query('SELECT * FROM sales ORDER BY sale_date');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Sales');
    sheet.addRow(['Invoice','Total','Paid','Change','Payment Method','Sale Date']);
    res.rows.forEach(r => sheet.addRow([r.invoice_number, r.total_amount, r.paid_amount, r.change_amount, r.payment_method, r.sale_date]));
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } finally { client.release(); }
};
