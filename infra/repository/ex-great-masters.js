import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, start_year, end_year, photo_url
    FROM ex_great_masters
    ORDER BY end_year DESC
  `);
  return result.rows;
}

async function create({ id, name, start_year, end_year, photo_url }) {
  const result = await database.query({
    text: `
      INSERT INTO ex_great_masters (id, name, start_year, end_year, photo_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    values: [id, name, start_year, end_year, photo_url],
  });
  return result.rows[0];
}

export default { getAll, create };
