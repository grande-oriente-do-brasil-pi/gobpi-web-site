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
        n.instagram_publish, n.instagram_photo_keys, n.instagram_caption,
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
        AND n.search_vector @@ plainto_tsquery('portuguese', unaccent($1))
      ORDER BY ts_rank(n.search_vector, plainto_tsquery('portuguese', unaccent($1))) DESC
      LIMIT $2 OFFSET $3
    `,
    values: [query, limit, offset],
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

async function create({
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
  instagram_publish = false,
  instagram_photo_keys = [],
  instagram_caption = null,
}) {
  const result = await database.query({
    text: `
      INSERT INTO news
        (id, title, summary, content, cover_url, category, keywords,
         status, lodge_id, author_id, published_at,
         instagram_publish, instagram_photo_keys, instagram_caption)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *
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
      instagram_publish,
      instagram_photo_keys,
      instagram_caption,
    ],
  });

  return result.rows[0];
}

const UPDATABLE_FIELDS = [
  "title",
  "summary",
  "content",
  "category",
  "keywords",
  "instagram_publish",
  "instagram_photo_keys",
  "instagram_caption",
];

async function update(id, fields) {
  const entries = UPDATABLE_FIELDS.filter((f) => f in fields);
  if (entries.length === 0) return findById(id, "draft");

  const setClauses = entries.map((f, i) => `${f}=$${i + 2}`).join(", ");
  const values = [id, ...entries.map((f) => fields[f])];

  const result = await database.query({
    text: `
      UPDATE news
      SET ${setClauses}, updated_at = current_timestamp
      WHERE id = $1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function incrementViews(id) {
  await database.query({
    text: `
      UPDATE news
      SET views_count = views_count + 1
      WHERE id = $1 AND status = 'published'
    `,
    values: [id],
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
  const updatedNews = await database.query({
    text: `UPDATE news SET status = $1, result = $3, updated_at = current_timestamp WHERE id = $2 RETURNING *`,
    values: [status, id, result],
  });
  return updatedNews.rows[0] ?? null;
}

// Reserva a notícia para publicar no Instagram. Só um pedido consegue a
// reserva (evita post duplicado em clique duplo); uma tentativa que travou
// há mais de 10 minutos pode ser retomada.
async function claimInstagramPublish(id) {
  const result = await database.query({
    text: `
      UPDATE news
      SET instagram_status = 'publishing',
          instagram_error = NULL,
          instagram_claimed_at = now()
      WHERE id = $1
        AND status = 'published'
        AND instagram_publish
        AND instagram_media_id IS NULL
        AND (
          instagram_status IS NULL
          OR instagram_status = 'error'
          OR (instagram_status = 'publishing'
              AND instagram_claimed_at < now() - interval '10 minutes')
        )
      RETURNING id, title, summary, lodge_id, instagram_photo_keys,
                instagram_caption
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function finishInstagramPublish(id, { mediaId, permalink }) {
  await database.query({
    text: `
      UPDATE news
      SET instagram_status = 'published',
          instagram_media_id = $2,
          instagram_permalink = $3,
          instagram_error = NULL
      WHERE id = $1
    `,
    values: [id, mediaId, permalink ?? null],
  });
}

async function failInstagramPublish(id, error) {
  await database.query({
    text: `
      UPDATE news
      SET instagram_status = 'error', instagram_error = $2
      WHERE id = $1 AND instagram_media_id IS NULL
    `,
    values: [id, String(error).slice(0, 2000)],
  });
}

export default {
  getPublished,
  findById,
  search,
  countPublished,
  getLodgesWithNews,
  create,
  incrementViews,
  getDrafts,
  update,
  updateStatus,
  claimInstagramPublish,
  finishInstagramPublish,
  failInstagramPublish,
};
