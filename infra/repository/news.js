import database from "../database.js";

const BASE_SELECT = `
  SELECT
    n.id, n.title, n.summary, n.cover_url, n.category,
    n.keywords, n.status, n.published_at,
    l.id   AS lodge_id,   l.name AS lodge_name,   l.slug AS lodge_slug,
    m.id   AS author_id,  m.name AS author_name
  FROM news n
  LEFT JOIN lodges  l ON l.id = n.lodge_id
  LEFT JOIN members m ON m.id = n.author_id
`;

async function getPublished({
  limit = 12,
  offset = 0,
  categoria = null,
  lodgeId = null,
} = {}) {
  const conditions = ["n.status = 'published'"];
  const values = [];

  if (categoria) {
    values.push(categoria);
    conditions.push(`n.category = $${values.length}`);
  }
  if (lodgeId) {
    values.push(lodgeId);
    conditions.push(`n.lodge_id = $${values.length}`);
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

async function findById(id, status = "published") {
  const result = await database.query({
    text: `
      SELECT
        n.id, n.title, n.summary, n.content, n.cover_url,
        n.category, n.keywords, n.status, n.published_at,
        l.id AS lodge_id, l.name AS lodge_name, l.slug AS lodge_slug,
        m.id AS author_id, m.name AS author_name
      FROM news n
      LEFT JOIN lodges  l ON l.id = n.lodge_id
      LEFT JOIN members m ON m.id = n.author_id
      WHERE n.id = $1 AND n.status = $2
    `,
    values: [id, status],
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

async function countPublished({ categoria = null, lodgeId = null } = {}) {
  const conditions = ["status = 'published'"];
  const values = [];

  if (categoria) {
    values.push(categoria);
    conditions.push(`category = $${values.length}`);
  }
  if (lodgeId) {
    values.push(lodgeId);
    conditions.push(`lodge_id = $${values.length}`);
  }

  const result = await database.query({
    text: `SELECT COUNT(*) FROM news WHERE ${conditions.join(" AND ")}`,
    values,
  });
  return parseInt(result.rows[0].count, 10);
}

async function getLodgesWithNews() {
  const result = await database.query(`
    SELECT DISTINCT l.id, l.name
    FROM news n
    JOIN lodges l ON l.id = n.lodge_id
    WHERE n.status = 'published'
    ORDER BY l.name ASC
  `);
  return result.rows;
}

async function insert({
  id,
  title,
  summary,
  content,
  cover_url,
  category,
  keywords,
  status,
  lodge_id,
  author_id,
  published_at,
}) {
  await database.query({
    text: `
      INSERT INTO news
        (id, title, summary, content, cover_url, category, keywords,
         status, lodge_id, author_id, published_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    `,
    values: [
      id,
      title,
      summary ?? null,
      content ?? null,
      cover_url ?? null,
      category ?? null,
      keywords,
      status,
      lodge_id ?? null,
      author_id,
      published_at ?? null,
    ],
  });
}

async function getDrafts() {
  const result = await database.query({
    text: `
      ${BASE_SELECT}
      WHERE n.status = 'draft'
      ORDER BY n.published_at DESC
    `,
  });
  return result.rows;
}

async function updateStatus(id, status, result = null) {
  await database.query({
    text: `UPDATE news SET status = $1, result = $3, updated_at = current_timestamp WHERE id = $2`,
    values: [status, id, result],
  });
}

export default {
  getPublished,
  findById,
  search,
  getByLodge,
  countPublished,
  getLodgesWithNews,
  insert,
  getDrafts,
  updateStatus,
};
