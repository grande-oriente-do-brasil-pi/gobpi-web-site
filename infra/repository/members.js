import database from "../database.js";

const UPDATABLE_FIELDS = [
  "name",
  "degree",
  "status",
  "telephone_number",
  "email",
  "initiation_date",
  "elevation_date",
  "exaltation_date",
  "installation_date",
  "title",
  "obs",
];

async function findById(id) {
  const result = await database.query({
    text: `SELECT id, name, degree, status, password, must_change_password FROM members WHERE id = $1 AND status = 'active'`,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function findByIdFull(id) {
  const result = await database.query({
    text: `
      SELECT id, name, degree, status, telephone_number, email,
             initiation_date::text, elevation_date::text,
             exaltation_date::text, installation_date::text,
             title, obs
      FROM members WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function getMemberLodges(id) {
  const result = await database.query({
    text: `
      SELECT l.id, l.name, ml.position, ml.is_primary, ml.joined_at, ml.left_at
      FROM lodges l
      JOIN member_lodges ml ON ml.lodge_id = l.id
      WHERE ml.member_id = $1 AND ml.left_at IS NULL
      ORDER BY ml.is_primary DESC, l.name ASC
    `,
    values: [id],
  });
  return result.rows;
}

async function countActive() {
  const result = await database.query(
    `SELECT COUNT(*) FROM members WHERE status = 'active'`,
  );
  return parseInt(result.rows[0].count, 10);
}

async function getAll() {
  const result = await database.query(`
    SELECT
      m.id, m.name, m.degree, m.status, m.telephone_number, m.email, m.created_at,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object(
          'id', l.id, 'name', l.name,
          'position', ml.position, 'is_primary', ml.is_primary
        )) FILTER (WHERE l.id IS NOT NULL), '[]'
      ) AS lodges,
      STRING_AGG(DISTINCT gp.position, ', ' ORDER BY gp.position) AS gob_position
    FROM members m
    LEFT JOIN member_lodges ml ON ml.member_id = m.id and left_at IS NULL
    LEFT JOIN lodges l ON l.id = ml.lodge_id
    LEFT JOIN gob_positions gp ON gp.member_id = m.id
    GROUP BY m.id, m.name, m.degree, m.status, m.telephone_number, m.email, m.created_at
    ORDER BY m.name ASC
  `);
  return result.rows;
}

async function create({
  id,
  name,
  degree,
  status,
  telephone_number,
  email,
  password,
  must_change_password,
  initiation_date,
  elevation_date,
  exaltation_date,
  installation_date,
  title,
  obs,
}) {
  const result = await database.query({
    text: `
      INSERT INTO members (id, name, degree, status, telephone_number, email, password,
        must_change_password, initiation_date, elevation_date, exaltation_date, installation_date, title, obs)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *
    `,
    values: [
      id,
      name,
      degree,
      status ?? "active",
      telephone_number ?? null,
      email ?? null,
      password ?? null,
      must_change_password ?? true,
      initiation_date ?? null,
      elevation_date ?? null,
      exaltation_date ?? null,
      installation_date ?? null,
      title ?? null,
      obs ?? null,
    ],
  });
  return result.rows[0];
}

async function update(id, fields) {
  const entries = UPDATABLE_FIELDS.filter((f) => f in fields);
  if (entries.length === 0) return findById(id);

  const setClauses = entries.map((f, i) => `${f}=$${i + 2}`).join(", ");
  const values = [id, ...entries.map((f) => fields[f])];

  const result = await database.query({
    text: `
      UPDATE members
      SET ${setClauses}, updated_at=current_timestamp
      WHERE id=$1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function updatePassword(id, hash, mustChangePassword) {
  await database.query({
    text: `UPDATE members SET password = $2, must_change_password = $3, updated_at = current_timestamp WHERE id = $1`,
    values: [id, hash, mustChangePassword],
  });
}

async function setMemberLodges(memberId, lodges) {
  // lodges: [{ lodge_id, is_primary, position }] — lojas que devem permanecer ativas

  // Busca lojas atualmente ativas
  const current = await database.query({
    text: `SELECT lodge_id FROM member_lodges WHERE member_id = $1 AND left_at IS NULL`,
    values: [memberId],
  });
  const currentIds = current.rows.map((r) => r.lodge_id);
  const newIds = lodges.map((l) => Number(l.lodge_id));

  // Marca saída nas lojas removidas
  const removed = currentIds.filter((id) => !newIds.includes(id));
  for (const lodge_id of removed) {
    await database.query({
      text: `UPDATE member_lodges SET left_at = current_timestamp WHERE member_id = $1 AND lodge_id = $2 AND left_at IS NULL`,
      values: [memberId, lodge_id],
    });
  }

  // Upsert nas lojas mantidas/adicionadas
  for (const { lodge_id: rawLodgeId, is_primary, position } of lodges) {
    const lodge_id = Number(rawLodgeId);
    const exists = currentIds.includes(lodge_id);
    if (exists) {
      await database.query({
        text: `UPDATE member_lodges SET is_primary = $3, position = $4 WHERE member_id = $1 AND lodge_id = $2 AND left_at IS NULL`,
        values: [memberId, lodge_id, !!is_primary, position || null],
      });
    } else {
      await database.query({
        text: `INSERT INTO member_lodges (member_id, lodge_id, is_primary, position, joined_at) VALUES ($1, $2, $3, $4, current_timestamp)`,
        values: [memberId, lodge_id, !!is_primary, position || null],
      });
    }
  }
}

export default {
  findById,
  findByIdFull,
  getMemberLodges,
  countActive,
  getAll,
  create,
  update,
  setMemberLodges,
  updatePassword,
};
