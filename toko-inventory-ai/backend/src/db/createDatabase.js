import dotenv from 'dotenv';
import pkg from 'pg';

dotenv.config();

const { Client } = pkg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const targetUrl = new URL(databaseUrl);
const databaseName = targetUrl.pathname.replace(/^\//, '');

if (!databaseName) {
  console.error('Database name is missing in DATABASE_URL');
  process.exit(1);
}

const adminUrl = new URL(databaseUrl);
adminUrl.pathname = '/postgres';

const createDatabase = async () => {
  const client = new Client({
    connectionString: adminUrl.toString(),
  });

  try {
    await client.connect();

    const res = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName]
    );

    if (res.rowCount > 0) {
      console.log(`Database "${databaseName}" already exists`);
      return;
    }

    // Quote the identifier to preserve the exact database name.
    await client.query(`CREATE DATABASE "${databaseName}"`);
    console.log(`Database "${databaseName}" created`);
  } catch (err) {
    console.error('Failed to create database', err);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
};

createDatabase();
