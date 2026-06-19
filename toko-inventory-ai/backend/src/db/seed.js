import { pool } from './index.js';
import bcrypt from 'bcrypt';

const createAdmin = async () => {
  const email = 'admin@toko.com';
  const password = 'admin123';
  const name = 'Administrator';
  const hashed = await bcrypt.hash(password, 10);

  const client = await pool.connect();
  try {
    const res = await client.query('SELECT id FROM users WHERE email=$1', [email]);
    if (res.rows.length === 0) {
      await client.query(
        `INSERT INTO users (name,email,password,role,created_at,updated_at) VALUES ($1,$2,$3,$4,now(),now())`,
        [name, email, hashed, 'admin']
      );
      console.log('Admin user created:', email);
    } else {
      console.log('Admin already exists');
    }
  } catch (err) {
    console.error('Seed error', err);
  } finally {
    client.release();
    process.exit(0);
  }
};

createAdmin();
