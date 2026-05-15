import database from "../database.js";

async function findByCim(cim) {
  const result = await database.query({
    text: `
      SELECT m.id, m.name, m.degree, m.status, m.password
        FROM members m
      WHERE m.id = $1
      AND m.status = 'active'
    `,
    values: [cim],
  });
  return result.rows[0] ?? null;
}

async function getMemberLodges(cim) {
  const result = await database.query({
    text: `
      SELECT l.id, l.name, ml.position, ml.is_primary, ml.joined_at, ml.left_at
      FROM lodges l
      JOIN member_lodges ml ON ml.lodge_id = l.id
      WHERE ml.member_id = $1
      ORDER BY ml.is_primary DESC, l.name ASC
    `,
    values: [cim],
  });
  return result.rows;
}

async function getGobPosition(cim) {
  const result = await database.query({
    text: `
      SELECT position
      FROM gob_positions
      WHERE member_id = $1
    `,
    values: [cim],
  });
  return result.rows[0]?.position ?? null;
}

async function countActive() {
  const result = await database.query(
    `SELECT COUNT(*) FROM members WHERE status = 'active'`,
  );
  return parseInt(result.rows[0].count, 10);
}

export default { findByCim, getMemberLodges, getGobPosition, countActive };
