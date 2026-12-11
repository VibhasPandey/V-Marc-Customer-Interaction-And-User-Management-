import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type sql from 'mssql';
import { getConnectionPool } from './connection';

let initialization: Promise<sql.ConnectionPool> | undefined;

export function initializeDatabase(): Promise<sql.ConnectionPool> {
  initialization ??= getConnectionPool().then(async (pool) => {
    const schema = await readFile(resolve(process.cwd(), 'api', 'db', 'schema.sql'), 'utf8');
    await pool.request().batch(schema);
    return pool;
  }).catch((error) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}
