import database from "../database.js";

const UPDATABLE_FIELDS = [
  "title",
  "description",
  "event_date",
  "event_time",
  "location",
  "type",
  "status",
];

async function getUpcoming({ limit = 5 } = {}) {
  const result = await database.query({
    text: `
      SELECT id, title, description, event_date, event_time, location, type, status
      FROM agenda
      WHERE status = 'upcoming'
        AND event_date >= CURRENT_DATE
      ORDER BY event_date ASC, event_time ASC
      LIMIT $1
    `,
    values: [limit],
  });
  return result.rows;
}

async function getAll({
  limit = 20,
  offset = 0,
  status = null,
  type = null,
  event_date = null,
} = {}) {
  const conditions = [];
  const values = [];

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }
  if (type) {
    values.push(type);
    conditions.push(`type = $${values.length}`);
  }
  if (event_date) {
    values.push(event_date);
    conditions.push(`event_date = $${values.length}`);
  }

  values.push(limit, offset);

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await database.query({
    text: `
      SELECT id, title, description, event_date, event_time, location, type, status
      FROM agenda
      ${where}
      ORDER BY event_date DESC
      LIMIT $${values.length - 1} OFFSET $${values.length}
    `,
    values,
  });
  return result.rows;
}

async function getById(id) {
  const result = await database.query({
    text: `
      SELECT id, title, description, event_date, event_time, location, type, status
      FROM agenda
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function create({
  title,
  description,
  event_date,
  event_time,
  location,
  type,
  lodge,
  status = "upcoming",
}) {
  const result = await database.query({
    text: `
      INSERT INTO agenda (title, description, event_date, event_time, location, type, lodge, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
    values: [
      title,
      description,
      event_date,
      event_time,
      location,
      type,
      lodge,
      status,
    ],
  });
  return result.rows[0];
}

async function update(id, fields) {
  const entries = UPDATABLE_FIELDS.filter((f) => f in fields);
  if (entries.length === 0) return findById(id);

  const setClauses = entries.map((f, i) => `${f}=$${i + 2}`).join(", ");
  const values = [id, ...entries.map((f) => fields[f])];

  const result = await database.query({
    text: `
      UPDATE agenda
      SET ${setClauses}, updated_at=current_timestamp
      WHERE id=$1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function deleteEvent(id) {
  const result = await database.query({
    text: `
      DELETE FROM agenda
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

export default { getUpcoming, getAll, getById, create, update, deleteEvent };
