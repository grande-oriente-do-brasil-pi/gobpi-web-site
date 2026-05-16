import database from "../database.js";

async function findLodgeMembers(lodgeId) {
  const result = await database.query({
    text: `SELECT m.name, ml.position
      FROM member_lodges ml
      INNER JOIN members m
      on ml.member_id = m.id
      WHERE lodge_id = $1
      and left_at is null`,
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

async function findEstadualDeputies() {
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

export default {
  findLodgeMembers,
  findLodgeDirectory,
  findEstadualDeputies,
};
