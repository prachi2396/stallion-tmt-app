import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

const connectionString = process.env.DATABASE_URL || process.env.CONNECTION_STRING || 'postgres://stallion:stallionpass@localhost:5432/stalliondb';

export const pool = new Pool({ connectionString });

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

export async function ensureDbReady() {
  // Try a simple query
  await pool.query('SELECT 1');
}
