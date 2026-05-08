import database from "infra/database";
import { randomBytes } from "crypto";

async function create(customerId, maxAgeSeconds) {
  const sessionId = randomBytes(16).toString("hex");
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

  const session = await database.query({
    text: "INSERT INTO sessions (id, customer_id, token, expires_at) VALUES ($1, $2, $3, $4) RETURNING *",
    values: [sessionId, customerId, token, expiresAt],
  });
  return session;
}

function findValidSessionByToken(token) {
  return database.query({
    text: "SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()",
    values: [token],
  });
}

function deleteByToken(token) {
  return database.query({
    text: "DELETE FROM sessions WHERE token = $1",
    values: [token],
  });
}

export default {
  create,
  findValidSessionByToken,
  deleteByToken,
};
