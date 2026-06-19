import { pool } from './index.js';

const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    barcode VARCHAR(100) NOT NULL DEFAULT '',
    category_id INTEGER NOT NULL,
    purchase_price NUMERIC NOT NULL DEFAULT 0,
    selling_price NUMERIC NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER NOT NULL DEFAULT 0,
    unit VARCHAR(50) NOT NULL DEFAULT 'pcs',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT products_category_fk
      FOREIGN KEY (category_id) REFERENCES categories(id)
  )`,
  `CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL,
    type VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL,
    note TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT stock_movements_product_fk
      FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT stock_movements_user_fk
      FOREIGN KEY (created_by) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(100) NOT NULL,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    change_amount NUMERIC NOT NULL DEFAULT 0,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'cash',
    sale_date TIMESTAMP DEFAULT NOW(),
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT sales_user_fk
      FOREIGN KEY (created_by) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS sale_items (
    id SERIAL PRIMARY KEY,
    sale_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,                             
    quantity INTEGER NOT NULL,
    price NUMERIC NOT NULL,
    subtotal NUMERIC NOT NULL,
    CONSTRAINT sale_items_sale_fk
      FOREIGN KEY (sale_id) REFERENCES sales(id),
    CONSTRAINT sale_items_product_fk
      FOREIGN KEY (product_id) REFERENCES products(id)
  )`,
];

const migrate = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const statement of statements) {
      await client.query(statement);
    }

    await client.query('COMMIT');
    console.log('Database migration completed');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Migration failed', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end().catch(() => {});
  }
};

migrate();
