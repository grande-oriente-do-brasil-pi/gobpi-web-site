import database from "../database.js";

const BASE_SELECT = `
  SELECT
    n.id, n.title, n.slug, n.summary, n.cover_url, n.category,
    n.keywords, n.status, n.published_at,
    l.id   AS lodge_id,   l.name AS lodge_name,   l.slug AS lodge_slug,
    m.id   AS author_id,  m.name AS author_name
  FROM news n
  LEFT JOIN lodges  l ON l.id = n.lodge_id
  LEFT JOIN members m ON m.id = n.author_id
`;

async function getPublished({ limit = 12, offset = 0, categoria = null } = {}) {
  const conditions = ["n.status = 'published'"];
  const values = [];

  if (categoria) {
    values.push(categoria);
    conditions.push(`n.category = $${values.length}`);
  }

  values.push(limit, offset);

  const result = await database.query({
    text: `
      ${BASE_SELECT}
      WHERE ${conditions.join(" AND ")}
      ORDER BY n.published_at DESC
      LIMIT $${values.length - 1} OFFSET $${values.length}
    `,
    values,
  });
  return result.rows;
}

async function findBySlug(slug) {
  const result = await database.query({
    text: `
      SELECT
        n.id, n.title, n.slug, n.summary, n.content, n.cover_url,
        n.category, n.keywords, n.status, n.published_at,
        l.id AS lodge_id, l.name AS lodge_name, l.slug AS lodge_slug,
        m.id AS author_id, m.name AS author_name
      FROM news n
      LEFT JOIN lodges  l ON l.id = n.lodge_id
      LEFT JOIN members m ON m.id = n.author_id
      WHERE n.slug = $1
    `,
    values: [slug],
  });
  return result.rows[0] ?? null;
}

async function search(query, { limit = 12, offset = 0 } = {}) {
  const result = await database.query({
    text: `
      ${BASE_SELECT}
      WHERE n.status = 'published'
        AND n.search_vector @@ plainto_tsquery('portuguese', $1)
      ORDER BY ts_rank(n.search_vector, plainto_tsquery('portuguese', $1)) DESC
      LIMIT $2 OFFSET $3
    `,
    values: [query, limit, offset],
  });
  return result.rows;
}

async function getByLodge(lodgeId, { limit = 10 } = {}) {
  const result = await database.query({
    text: `
      ${BASE_SELECT}
      WHERE n.status = 'published' AND n.lodge_id = $1
      ORDER BY n.published_at DESC
      LIMIT $2
    `,
    values: [lodgeId, limit],
  });
  return result.rows;
}

async function countPublished(categoria = null) {
  const values = [];
  let where = "WHERE status = 'published'";
  if (categoria) {
    values.push(categoria);
    where += ` AND category = $1`;
  }
  const result = await database.query({ text: `SELECT COUNT(*) FROM news ${where}`, values });
  return parseInt(result.rows[0].count, 10);
}

export default { getPublished, findBySlug, search, getByLodge, countPublished };
