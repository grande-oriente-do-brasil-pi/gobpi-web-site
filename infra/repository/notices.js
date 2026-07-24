import database from "../database.js";

const UPDATABLE_FIELDS = [
  "title",
  "body",
  "starts_at",
  "ends_at",
  "is_active",
];

async function getActive() {
  const result = await database.query({
    text: `
      SELECT id, title, body, starts_at, ends_at, is_active
      FROM notices
      WHERE is_active
        AND starts_at <= CURRENT_DATE
        AND ends_at >= CURRENT_DATE
      ORDER BY starts_at ASC
    `,
  });
  return result.rows;
}

async function getAll({ limit = 20, offset = 0 } = {}) {
  const result = await database.query({
    text: `
      SELECT id, title, body, starts_at, ends_at, is_active
      FROM notices
      ORDER BY starts_at DESC
      LIMIT $1 OFFSET $2
    `,
    values: [limit, offset],
  });
  return result.rows;
}

async function getById(id) {
  const result = await database.query({
    text: `
      SELECT id, title, body, starts_at, ends_at, is_active
      FROM notices
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function create({
  title,
  body,
  starts_at,
  ends_at,
  is_active = true,
}) {
  const result = await database.query({
    text: `
      INSERT INTO notices (title, body, starts_at, ends_at, is_active)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    values: [title, body, starts_at, ends_at, is_active],
  });
  return result.rows[0];
}

async function update(id, fields) {
  const entries = UPDATABLE_FIELDS.filter((f) => f in fields);
  if (entries.length === 0) return getById(id);

  const setClauses = entries.map((f, i) => `${f}=$${i + 2}`).join(", ");
  const values = [id, ...entries.map((f) => fields[f])];

  const result = await database.query({
    text: `
      UPDATE notices
      SET ${setClauses}, updated_at=current_timestamp
      WHERE id=$1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function deleteNotice(id) {
  const result = await database.query({
    text: `
      DELETE FROM notices
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

export default { getActive, getAll, getById, create, update, deleteNotice };
