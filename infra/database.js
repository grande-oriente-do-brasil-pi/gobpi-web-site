import { Client, Pool } from "pg";

function getDatabaseConfig() {
  if (
    process.env.DATABASE_URL &&
    (process.env.NODE_ENV === "production" ||
      process.env.NODE_ENV === "preview")
  ) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    };
  }
  return {
    connectionString: process.env.DATABASE_URL,
    host: process.env.POSTGRES_HOST || "localhost",
    port: process.env.POSTGRES_PORT || 5432,
    user: process.env.POSTGRES_USER || "local_user",
    database: process.env.POSTGRES_DB || "local_db",
    password: process.env.POSTGRES_PASSWORD || "local",
    ssl: false,
  };
}

let _pool;
function getPool() {
  if (!_pool) {
    _pool = new Pool({
      ...getDatabaseConfig(),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return _pool;
}

async function query(sql) {
  try {
    return await getPool().query(sql);
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  }
}

// Usado apenas pelo node-pg-migrate (precisa de client dedicado)
async function getNewClient() {
  const client = new Client(getDatabaseConfig());
  await client.connect();
  return client;
}

// Executa `callback` com um client dedicado dentro de uma transação,
// fazendo rollback automático se `callback` lançar.
async function transaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback({
      query: (sql) => client.query(sql),
    });
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function getDatabaseStatus() {
  const databaseName = process.env.POSTGRES_DB || "local_db";
  const [version, maxConn, usedConn] = await Promise.all([
    query("SHOW server_version;"),
    query("SHOW max_connections;"),
    query({
      text: `SELECT COUNT(*) FROM pg_stat_activity WHERE datname = $1;`,
      values: [databaseName],
    }),
  ]);

  return {
    version: version.rows[0].server_version,
    max_connections: parseInt(maxConn.rows[0].max_connections),
    used_connections: parseInt(usedConn.rows[0].count),
  };
}

export default { query, getDatabaseStatus, getNewClient, transaction };
