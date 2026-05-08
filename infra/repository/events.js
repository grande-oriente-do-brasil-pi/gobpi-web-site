import database from "../database.js";

async function getUpcomingEvents({ limit = 5 } = {}) {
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

async function getAllEvents({ limit = 20, offset = 0 } = {}) {
  const result = await database.query({
    text: `
      SELECT id, title, description, event_date, event_time, location, type, status
      FROM agenda
      ORDER BY event_date DESC
      LIMIT $1 OFFSET $2
    `,
    values: [limit, offset],
  });
  return result.rows;
}

async function createEvent({
  id,
  title,
  description,
  event_date,
  event_time,
  location,
  type,
  lodge,
}) {
  const result = await database.query({
    text: `
      INSERT INTO agenda (id, title, description, event_date, event_time, location, type, lodge)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
    values: [
      id,
      title,
      description,
      event_date,
      event_time,
      location,
      type,
      lodge,
    ],
  });
  return result.rows[0];
}

export default { getUpcomingEvents, getAllEvents, createEvent };
