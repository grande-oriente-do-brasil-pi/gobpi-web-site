import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, rite, slug, status, founding_date, region, email, phone,
           meeting_day, meeting_frequency, about, address
    FROM lodges
    ORDER BY name ASC
  `);
  return result.rows;
}

async function findBySlug(slug) {
  const result = await database.query({
    text: `
      SELECT id, name, rite, slug, status, founding_date, region, email, phone,
             meeting_day, meeting_frequency, about, address
      FROM lodges
      WHERE slug = $1
    `,
    values: [slug],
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

export default { getAll, findBySlug, countActive, countDistinctCities };
