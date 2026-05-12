import database from "../database.js";

async function findByCim(cim) {
  const result = await database.query({
    text: `
      SELECT m.id, m.name, m.degree, m.status, m.position, m.gob_position, m.lodge_id,
             l.name AS lodge_name
      FROM members m
      LEFT JOIN lodges l ON l.id = m.lodge_id
      WHERE m.id = $1
      AND m.status = 'active'
    `,
    values: [cim],
  });
  return result.rows[0] ?? null;
}

export default { findByCim };
