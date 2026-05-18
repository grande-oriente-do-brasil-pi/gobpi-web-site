import database from "../database.js";

async function findById(cim) {
  const result = await database.query({
    text: `SELECT id, name, degree, status, password FROM members WHERE id = $1 AND status = 'active'`,
    values: [cim],
  });
  return result.rows[0] ?? null;
}

async function findByIdFull(id) {
  const result = await database.query({
    text: `
      SELECT id, name, degree, status, telephone_number, email,
             initiation_date::text, elevation_date::text,
             exaltation_date::text, installation_date::text
      FROM members WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function getMemberLodges(cim) {
  const result = await database.query({
    text: `
      SELECT l.id, l.name, ml.position, ml.is_primary, ml.joined_at, ml.left_at
      FROM lodges l
      JOIN member_lodges ml ON ml.lodge_id = l.id
      WHERE ml.member_id = $1 AND ml.left_at IS NULL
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
      MAX(gp.position) AS gob_position
    FROM members m
    LEFT JOIN member_lodges ml ON ml.member_id = m.id and left_at IS NULL
    LEFT JOIN lodges l ON l.id = ml.lodge_id
    LEFT JOIN gob_positions gp ON gp.member_id = m.id
    GROUP BY m.id, m.name, m.degree, m.status, m.telephone_number, m.email, m.created_at
    ORDER BY m.name ASC
  `);
  return result.rows;
}

async function insert({
  id,
  name,
  degree,
  status,
  telephone_number,
  email,
  password,
  initiation_date,
  elevation_date,
  exaltation_date,
  installation_date,
  title,
  obs,
}) {
  await database.query({
    text: `
      INSERT INTO members (id, name, degree, status, telephone_number, email, password,
        initiation_date, elevation_date, exaltation_date, installation_date, title, obs)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    `,
    values: [
      id,
      name,
      degree,
      status ?? "active",
      telephone_number ?? null,
      email ?? null,
      password ?? null,
      initiation_date ?? null,
      elevation_date ?? null,
      exaltation_date ?? null,
      installation_date ?? null,
      title ?? null,
      obs ?? null,
    ],
  });
}

async function update(
  id,
  {
    name,
    degree,
    status,
    telephone_number,
    email,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    title,
    obs,
  },
) {
  await database.query({
    text: `
      UPDATE members
      SET name=$2, degree=$3, status=$4, telephone_number=$5, email=$6, title=$11, obs=$12,
          initiation_date=$7, elevation_date=$8, exaltation_date=$9, installation_date=$10,
          updated_at=current_timestamp
      WHERE id=$1
    `,
    values: [
      id,
      name,
      degree,
      status,
      telephone_number ?? null,
      email ?? null,
      initiation_date ?? null,
      elevation_date ?? null,
      exaltation_date ?? null,
      installation_date ?? null,
      title ?? null,
      obs ?? null,
    ],
  });
}

async function updatePassword(id, hash) {
  await database.query({
    text: `UPDATE members SET password = $2, updated_at = current_timestamp WHERE id = $1`,
    values: [id, hash],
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
  const newIds = lodges.map((l) => l.lodge_id);

  // Marca saída nas lojas removidas
  const removed = currentIds.filter((id) => !newIds.includes(id));
  for (const lodge_id of removed) {
    await database.query({
      text: `UPDATE member_lodges SET left_at = current_timestamp WHERE member_id = $1 AND lodge_id = $2 AND left_at IS NULL`,
      values: [memberId, lodge_id],
    });
  }

  // Upsert nas lojas mantidas/adicionadas
  for (const { lodge_id, is_primary, position } of lodges) {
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

async function setGobPosition(memberId, position) {
  await database.query({
    text: `DELETE FROM gob_positions WHERE member_id = $1`,
    values: [memberId],
  });
  if (position) {
    await database.query({
      text: `INSERT INTO gob_positions (member_id, position) VALUES ($1, $2)`,
      values: [memberId, position],
    });
  }
}

export default {
  findById,
  findByIdFull,
  getMemberLodges,
  getGobPosition,
  countActive,
  getAll,
  insert,
  update,
  setMemberLodges,
  setGobPosition,
  updatePassword,
};
