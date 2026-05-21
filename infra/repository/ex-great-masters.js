import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, start_year, condition, end_year, photo_url
    FROM ex_great_masters
    ORDER BY end_year DESC
  `);
  return result.rows;
}

async function create({ name, start_year, condition, end_year, photo_url }) {
  const result = await database.query({
    text: `
      INSERT INTO ex_great_masters (name, start_year, condition, end_year, photo_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    values: [name, start_year, condition, end_year, photo_url],
  });
  return result.rows[0];
}

async function update(
  id,
  { name, start_year, condition, end_year, photo_url },
) {
  const result = await database.query({
    text: `
      UPDATE ex_great_masters
      SET name = $1, start_year = $2, condition = $3, end_year = $4, photo_url = $5
      WHERE id = $6
      RETURNING *
    `,
    values: [name, start_year, condition, end_year, photo_url, id],
  });
  return result.rows[0];
}

export default { getAll, create, update };
