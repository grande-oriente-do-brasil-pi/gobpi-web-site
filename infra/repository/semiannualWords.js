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

async function createWord({ word_hash, semester }) {
  const result = await database.query({
    text: `
      INSERT INTO semiannual_words (word_hash, semester)
      VALUES ($1, $2)
      ON CONFLICT (semester) DO UPDATE SET word_hash = EXCLUDED.word_hash
      RETURNING *
    `,
    values: [word_hash, semester],
  });
  return result.rows[0];
}

export default { getTwoMostRecent, createWord };
