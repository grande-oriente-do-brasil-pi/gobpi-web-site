import { Client } from "pg";

function getDatabaseConfig() {
  return {
    connectionString: process.env.DATABASE_PUBLIC_URL,
    host: process.env.POSTGRES_HOST || "localhost",
    port: process.env.POSTGRES_PORT || 5432,
    user: process.env.POSTGRES_USER || "local_user",
    database: process.env.POSTGRES_DB || "local_db",
    password: process.env.POSTGRES_PASSWORD || "local",
    ssl:
      process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : false,
  };
}

async function getNewClient() {
  const client = new Client(getDatabaseConfig());
  await client.connect();
  return client;
}

async function query(sql) {
  const client = await getNewClient();
  try {
    const result = await client.query(sql);
    return result;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  } finally {
    await client.end();
  }
}

async function getDatabaseStatus() {
  const databaseName = process.env.POSTGRES_DB || "local_db";
  const databaseVersion = await query("SHOW server_version;");
  const databaseMaxConnections = await query("SHOW max_connections;");
  const databaseUsedConnections = await query({
    text: `SELECT COUNT(*) FROM pg_stat_activity WHERE datname = $1;`,
    values: [databaseName],
  });

  return {
    version: databaseVersion.rows[0].server_version,
    max_connections: parseInt(databaseMaxConnections.rows[0].max_connections),
    used_connections: parseInt(databaseUsedConnections.rows[0].count),
  };
}

export default {
  query,
  getDatabaseStatus,
  getNewClient,
};
