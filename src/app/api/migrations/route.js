import { NextResponse } from "next/server";
import { runner } from "node-pg-migrate";
import { join } from "node:path";
import database from "infra/database.js";

const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET;

function isAuthorized(request) {
  if (!NEXTAUTH_SECRET) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${NEXTAUTH_SECRET}`;
}

const migrationOptions = {
  dir: join(process.cwd(), "infra", "migrations"),
  direction: "up",
  verbose: true,
  migrationsTable: "pgmigrations",
};

export async function GET(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbClient = await database.getNewClient();
  try {
    const pendingMigrations = await runner({
      ...migrationOptions,
      dbClient,
      dryRun: true,
    });
    return NextResponse.json(pendingMigrations);
  } finally {
    await dbClient.end();
  }
}

export async function POST(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbClient = await database.getNewClient();
  try {
    const appliedMigrations = await runner({
      ...migrationOptions,
      dbClient,
      dryRun: false,
    });
    return NextResponse.json(appliedMigrations);
  } finally {
    await dbClient.end();
  }
}
