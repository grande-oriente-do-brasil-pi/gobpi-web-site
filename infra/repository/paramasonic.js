import database from "../database.js";

async function getByType(type) {
  const result = await database.query({
    text: `SELECT id, number, name, type, city
           FROM paramasonic_entities
           WHERE type = $1
           ORDER BY id ASC`,
    values: [type],
  });
  return result.rows;
}

async function create({ number, name, type, city }) {
  const result = await database.query({
    text: `
      INSERT INTO paramasonic_entities
        (number, name, type, city)
      VALUES ($1,$2,$3,$4)
      RETURNING *
    `,
    values: [number, name, type, city ?? null],
  });

  return result.rows[0];
}

async function update(id, { number, name, type, city }) {
  const result = await database.query({
    text: `
      UPDATE paramasonic_entities
      SET number = $2, name = $3, type = $4, city = $5, updated_at = current_timestamp
      WHERE id = $1
      RETURNING *
    `,
    values: [id, number, name, type, city ?? null],
  });

  return result.rows[0] ?? null;
}

export default { getByType, create, update };
