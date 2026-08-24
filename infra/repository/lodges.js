import database from "../database.js";

const UPDATABLE_FIELDS = [
  "name",
  "cnpj",
  "rite",
  "slug",
  "status",
  "founding_date",
  "region",
  "state",
  "city",
  "email",
  "phone",
  "meeting_day",
  "meeting_frequency",
  "about",
  "address",
  "logo_url",
];

async function getAll() {
  const result = await database.query(`
    SELECT id, name, cnpj, rite, slug, status, founding_date::text, region, state, city, email, phone,
           meeting_day, meeting_frequency, about, address, logo_url
    FROM lodges
    ORDER BY id ASC
  `);
  return result.rows;
}

async function findBySlug(slug) {
  const result = await database.query({
    text: `
      SELECT id, name, cnpj, rite, slug, status, founding_date::text, region, state, city, email, phone,
             meeting_day, meeting_frequency, about, address, logo_url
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
             email, phone, meeting_day, meeting_frequency, about, address, logo_url
      FROM lodges
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function create({
  id,
  name,
  cnpj,
  rite,
  slug,
  status,
  founding_date,
  region,
  state,
  city,
  email,
  phone,
  meeting_day,
  meeting_frequency,
  about,
  address,
  logo_url,
}) {
  const result = await database.query({
    text: `
      INSERT INTO lodges (id, name, cnpj, rite, slug, status, founding_date, region, state, city,
                          email, phone, meeting_day, meeting_frequency, about, address, logo_url)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *
    `,
    values: [
      id,
      name,
      cnpj,
      rite,
      slug,
      status ?? "active",
      founding_date ?? null,
      region ?? null,
      state ?? null,
      city ?? null,
      email ?? null,
      phone ?? null,
      meeting_day ?? null,
      meeting_frequency ?? null,
      about ?? null,
      address ?? {
        zip_code: null,
        street_name: null,
        street_number: null,
        neighborhood: null,
      },
      logo_url ?? null,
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
      UPDATE lodges
      SET ${setClauses}, updated_at=current_timestamp
      WHERE id=$1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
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

export default {
  getAll,
  findBySlug,
  findById,
  create,
  update,
  countActive,
  countDistinctCities,
};
