import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, start_year, end_year, photo_url
    FROM ex_great_masters
    ORDER BY end_year DESC
  `);
  return result.rows;
}

export default { getAll };
