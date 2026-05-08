import database from "../database.js";

async function getAll() {
  const result = await database.query(`
    SELECT id, name, number, rite, slug, status, founding_date, region, email, phone,
           meeting_day, meeting_frequency, about, address
    FROM lodges
    ORDER BY name ASC
  `);
  return result.rows;
}

async function findBySlug(slug) {
  const result = await database.query({
    text: `
      SELECT id, name, number, rite, slug, status, founding_date, region, email, phone,
             meeting_day, meeting_frequency, about, address
      FROM lodges
      WHERE slug = $1
    `,
    values: [slug],
  });
  return result.rows[0] ?? null;
}

export default { getAll, findBySlug };
