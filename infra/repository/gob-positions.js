import database from "../database.js";

async function getGobPosition(memberId) {
  const result = await database.query({
    text: `
      SELECT position, photo_url
      FROM gob_positions
      WHERE member_id = $1
    `,
    values: [memberId],
  });
  return result.rows[0]?.position ?? null;
}

async function create(memberId, position, photoUrl) {
  const result = await database.query({
    text: `
      INSERT INTO gob_positions (member_id, position, photo_url)
      VALUES ($1, $2, $3)
      ON CONFLICT (member_id) DO UPDATE
      SET position = EXCLUDED.position, photo_url = EXCLUDED.photo_url, updated_at = current_timestamp
      RETURNING *
    `,
    values: [memberId, position, photoUrl],
  });

  return result.rows[0];
}

async function deletePosition(memberId) {
  await database.query({
    text: `DELETE FROM gob_positions WHERE member_id = $1`,
    values: [memberId],
  });
}

async function findMembersByPositions(positions) {
  const result = await database.query({
    text: `
      SELECT m.name, m.email, gp.position, gp.photo_url
      FROM gob_positions gp
      INNER JOIN members m ON m.id = gp.member_id
      WHERE gp.position = ANY($1)
      ORDER BY m.name ASC
    `,
    values: [positions],
  });
  return result.rows;
}

export default {
  getGobPosition,
  create,
  deletePosition,
  findMembersByPositions,
};
