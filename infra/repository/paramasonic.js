import database from "../database.js";

async function getByType(type) {
  const result = await database.query({
    text: `SELECT id, number, name, type, city
           FROM paramasonic_entities
           WHERE type = $1
           ORDER BY name ASC`,
    values: [type],
  });
  return result.rows;
}

export default { getByType };
