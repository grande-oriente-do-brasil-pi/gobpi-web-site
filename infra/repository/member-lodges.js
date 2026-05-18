import database from "../database.js";

async function findLodgeMembers(lodgeId) {
  const result = await database.query({
    text: `SELECT m.name, ml.position
      FROM member_lodges ml
      INNER JOIN members m
      on ml.member_id = m.id
      WHERE lodge_id = $1
      and left_at is null
      order by name asc`,
    values: [lodgeId],
  });
  return result.rows ?? null;
}

async function findLodgeDirectory(lodgeId) {
  const result = await database.query({
    text: `SELECT m.name, ml.position
      FROM member_lodges ml
      INNER JOIN members m
      on ml.member_id = m.id
      WHERE lodge_id = $1
      and left_at is null
      and position is not null
      ORDER BY position`,
    values: [lodgeId],
  });
  return result.rows ?? null;
}

async function findAllEstadualDeputies() {
  const result = await database.query({
    text: `SELECT m.name, ml.position, l.name as lodge_name, l.id as lodge_id
      FROM member_lodges ml
      INNER JOIN members m
      on ml.member_id = m.id
      INNER JOIN lodges l
      on ml.lodge_id = l.id
      WHERE left_at is null
      and position = 'Deputado Estadual'
      ORDER BY l.name`,
    values: [],
  });
  return result.rows ?? null;
}

async function create({
  member_id,
  lodge_id,
  is_primary,
  position,
  joined_at,
  left_at,
}) {
  const result = await database.query({
    text: `
      INSERT INTO member_lodges (member_id, lodge_id, is_primary, position, joined_at, left_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    values: [member_id, lodge_id, is_primary, position, joined_at, left_at],
  });
  return result.rows[0];
}

export default {
  findLodgeMembers,
  findLodgeDirectory,
  findAllEstadualDeputies,
  create,
};
