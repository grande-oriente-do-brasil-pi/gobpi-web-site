import database from "../database.js";

const UPDATABLE_FIELDS = ["is_primary", "position", "joined_at", "left_at"];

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

async function findMembers({
  limit = 20,
  offset = 0,
  member_id = null,
  lodge_id = null,
  position = null,
  is_primary = null,
  left_at = null,
} = {}) {
  const conditions = [];
  const values = [];

  if (member_id) {
    values.push(member_id);
    conditions.push(`member_id = $${values.length}`);
  }
  if (lodge_id) {
    values.push(lodge_id);
    conditions.push(`lodge_id = $${values.length}`);
  }
  if (position) {
    values.push(position);
    conditions.push(`position = $${values.length}`);
  }
  if (is_primary !== null) {
    values.push(is_primary);
    conditions.push(`is_primary = $${values.length}`);
  }
  if (left_at !== null) {
    values.push(left_at);
    conditions.push(`left_at = $${values.length}`);
  }

  values.push(limit, offset);

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await database.query({
    text: `
      SELECT id, member_id, lodge_id, position, is_primary, joined_at, left_at
      FROM member_lodges
      ${where}
      LIMIT $${values.length - 1} OFFSET $${values.length}
    `,
    values,
  });
  return result.rows;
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

async function update(member_id, lodge_id, fields) {
  const entries = UPDATABLE_FIELDS.filter((f) => f in fields);
  if (entries.length === 0) return getById(member_id, lodge_id);

  const setClauses = entries.map((f, i) => `${f}=$${i + 3}`).join(", ");
  const values = [member_id, lodge_id, ...entries.map((f) => fields[f])];

  const result = await database.query({
    text: `
      UPDATE member_lodges
      SET ${setClauses}, updated_at=current_timestamp
      WHERE member_id=$1 AND lodge_id=$2
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function deleteMemberLodge(memberId, lodgeId) {
  const result = await database.query({
    text: `
      DELETE FROM member_lodges
      WHERE member_id = $1 AND lodge_id = $2
      RETURNING *
    `,
    values: [memberId, lodgeId],
  });
  return result.rows[0];
}

async function getAllHistory() {
  const result = await database.query(`
    SELECT member_id, lodge_id, to_char(created_at, 'YYYY-MM-DD') AS created_at, left_at::text
    FROM member_lodges
    ORDER BY created_at ASC
  `);
  return result.rows;
}

async function getById(memberId, lodgeId) {
  const result = await database.query({
    text: `
      SELECT id, member_id, lodge_id, position, is_primary, joined_at, left_at
      FROM member_lodges
      WHERE member_id = $1 AND lodge_id = $2
    `,
    values: [memberId, lodgeId],
  });
  return result.rows[0] ?? null;
}

export default {
  update,
  create,
  getById,
  findMembers,
  findLodgeMembers,
  findLodgeDirectory,
  deleteMemberLodge,
  findAllEstadualDeputies,
  getAllHistory,
};
