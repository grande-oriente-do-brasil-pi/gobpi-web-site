import database from "infra/database";

async function getGobPosition(memberId) {
  const result = await database.query({
    text: `
      SELECT position
      FROM gob_positions
      WHERE member_id = $1
    `,
    values: [memberId],
  });
  return result.rows[0]?.position ?? null;
}

async function create(memberId, position) {
  const result = await database.query({
    text: `INSERT INTO gob_positions (member_id, position) VALUES ($1, $2) RETURNING *`,
    values: [memberId, position],
  });

  return result.rows[0];
}

async function deletePosition(memberId) {
  await database.query({
    text: `DELETE FROM gob_positions WHERE member_id = $1`,
    values: [memberId],
  });
}

export default {
  getGobPosition,
  create,
  deletePosition,
};
