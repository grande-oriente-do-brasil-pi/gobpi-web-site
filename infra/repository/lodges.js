import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, rite, slug, status, founding_date, region, state, city,email, phone,
           meeting_day, meeting_frequency, about, address
    FROM lodges
    ORDER BY name ASC
  `);
  return result.rows;
}

async function findBySlug(slug) {
  const result = await database.query({
    text: `
      SELECT id, name, rite, slug, status, founding_date, region, state, city, email, phone,
             meeting_day, meeting_frequency, about, address
      FROM lodges
      WHERE slug = $1
    `,
    values: [slug],
  });
  return result.rows[0] ?? null;
}

async function findById(id) {
  const result = await database.query({
    text: `
      SELECT id, name, cnpj, rite, slug, status, founding_date::text, region, state, city,
             email, phone, meeting_day, meeting_frequency, about, address
      FROM lodges
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function insert({
  id, name, cnpj, rite, slug, status, founding_date, region, state, city,
  email, phone, meeting_day, meeting_frequency, about, address,
}) {
  await database.query({
    text: `
      INSERT INTO lodges (id, name, cnpj, rite, slug, status, founding_date, region, state, city,
                          email, phone, meeting_day, meeting_frequency, about, address)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
    `,
    values: [
      id, name, cnpj, rite, slug, status ?? "active",
      founding_date ?? null, region ?? null, state ?? null, city ?? null,
      email ?? null, phone ?? null, meeting_day ?? null, meeting_frequency ?? null,
      about ?? null,
      address ?? { zip_code: null, street_name: null, street_number: null, neighborhood: null },
    ],
  });
}

async function update(
  id,
  { name, cnpj, rite, slug, status, founding_date, region, state, city,
    email, phone, meeting_day, meeting_frequency, about, address },
) {
  await database.query({
    text: `
      UPDATE lodges
      SET name=$2, cnpj=$3, rite=$4, slug=$5, status=$6, founding_date=$7,
          region=$8, state=$9, city=$10, email=$11, phone=$12,
          meeting_day=$13, meeting_frequency=$14, about=$15, address=$16,
          updated_at=current_timestamp
      WHERE id=$1
    `,
    values: [
      id, name, cnpj, rite, slug, status,
      founding_date ?? null, region ?? null, state ?? null, city ?? null,
      email ?? null, phone ?? null, meeting_day ?? null, meeting_frequency ?? null,
      about ?? null,
      address ?? { zip_code: null, street_name: null, street_number: null, neighborhood: null },
    ],
  });
}

async function countActive() {
  const result = await database.query(
    `SELECT COUNT(*) FROM lodges WHERE status = 'active'`,
  );
  return parseInt(result.rows[0].count, 10);
}

async function countDistinctCities() {
  const result = await database.query(
    `SELECT COUNT(DISTINCT city) FROM lodges WHERE status = 'active'`,
  );
  return parseInt(result.rows[0].count, 10);
}

export default { getAll, findBySlug, findById, insert, update, countActive, countDistinctCities };
