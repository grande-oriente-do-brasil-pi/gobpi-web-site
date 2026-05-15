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

async function getAll() {
  const result = await database.query(`
    SELECT id, name, degree, status, telephone_number, email, created_at
    FROM members
    ORDER BY name ASC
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
}) {
  await database.query({
    text: `
      INSERT INTO members (id, name, degree, status, telephone_number, email, password,
        initiation_date, elevation_date, exaltation_date, installation_date)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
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
  },
) {
  await database.query({
    text: `
      UPDATE members
      SET name=$2, degree=$3, status=$4, telephone_number=$5, email=$6,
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
    ],
  });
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
};
