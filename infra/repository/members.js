import database from "../database.js";

async function findByCim(cim) {
  const result = await database.query({
    text: `
      SELECT m.id, m.name, m.degree, m.status, l.name AS lodge_name
      FROM members m
      LEFT JOIN lodges l ON l.id = m.lodge_id
      WHERE m.cim = $1
      and m.status = 'active'
    `,
    values: [cim],
  });
  return result.rows[0] ?? null;
}

export default { findByCim };
