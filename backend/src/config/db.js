import pg from 'pg';
import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });
dotenv.config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });
const { Pool } = pg;
pg.types.setTypeParser(1082, value => value);
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export async function initializeDatabase() {
  const schemaUrl = new URL('../db/schema.sql', import.meta.url);
  await pool.query(await readFile(fileURLToPath(schemaUrl), 'utf8'));
}
