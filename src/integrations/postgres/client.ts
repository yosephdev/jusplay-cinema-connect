import { Pool } from 'pg';

// This client is intended for server-side use only (Node). Don't import into client bundle.
const connectionString = process.env.RAILWAY_DATABASE_URL;

if (!connectionString) {
  throw new Error('RAILWAY_DATABASE_URL is not set in environment');
}

export const pool = new Pool({
  connectionString,
  // Optional: you can tune max connections here for Railway
  max: 5,
});

export async function query<T = unknown>(text: string, params?: unknown[]) {
  const res = await pool.query<T>(text, params);
  return res;
}
