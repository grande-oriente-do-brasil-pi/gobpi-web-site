import database from "../database.js";

async function getTwoMostRecent() {
  const result = await database.query(`
    SELECT id, word_hash, semester
    FROM semiannual_words
    ORDER BY semester DESC
    LIMIT 2
  `);
  return result.rows;
}

async function getAll() {
  const result = await database.query(`
    SELECT id, semester, word_prefix, word_suffix, created_at
    FROM semiannual_words
    ORDER BY semester DESC
  `);
  return result.rows;
}

async function create({ word_hash, semester, word_prefix, word_suffix }) {
  const result = await database.query({
    text: `
      INSERT INTO semiannual_words (word_hash, semester, word_prefix, word_suffix)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (semester) DO UPDATE SET
        word_hash = EXCLUDED.word_hash,
        word_prefix = EXCLUDED.word_prefix,
        word_suffix = EXCLUDED.word_suffix
      RETURNING *
    `,
    values: [word_hash, semester, word_prefix, word_suffix],
  });
  return result.rows[0];
}

async function deleteWord(id) {
  await database.query({
    text: `DELETE FROM semiannual_words WHERE id = $1`,
    values: [id],
  });
}

export default { getTwoMostRecent, getAll, create, deleteWord };
