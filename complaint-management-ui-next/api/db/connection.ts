import sql from 'mssql';

type SqlGlobal = typeof globalThis & { cismSqlPool?: Promise<sql.ConnectionPool> };

function getSqlConfig(): sql.config {
  const server = process.env.DB_SERVER;
  const database = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  if (!server || !database || !user || !password) {
    throw new Error('SQL Server is not configured. Set DB_SERVER, DB_NAME, DB_USER, and DB_PASSWORD.');
  }

  return {
    server,
    database,
    user,
    password,
    ...(process.env.DB_PORT ? { port: Number(process.env.DB_PORT) } : {}),
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
    },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30_000 },
  };
}

export function getConnectionPool(): Promise<sql.ConnectionPool> {
  const state = globalThis as SqlGlobal;
  state.cismSqlPool ??= new sql.ConnectionPool(getSqlConfig()).connect().catch((error) => {
    state.cismSqlPool = undefined;
    throw error;
  });
  return state.cismSqlPool;
}
