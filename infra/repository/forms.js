import database from "../database.js";

async function findActive() {
  const result = await database.query({
    text: `
      SELECT id, name, description, questions, created_at
      FROM forms
      WHERE is_active
      LIMIT 1
    `,
  });
  return result.rows[0] ?? null;
}

async function findById(id) {
  const result = await database.query({
    text: `
      SELECT id, name, description, questions, is_active, created_at
      FROM forms
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function getAllWithResponseCount() {
  const result = await database.query({
    text: `
      SELECT f.id, f.name, f.is_active, f.created_at,
             COUNT(r.id)::int AS response_count
      FROM forms f
      LEFT JOIN form_responses r ON r.form_id = f.id
      GROUP BY f.id
      ORDER BY f.is_active DESC, f.created_at DESC
    `,
  });
  return result.rows;
}

async function getResponses(formId) {
  const result = await database.query({
    text: `
      SELECT id, name, cim, answers, created_at
      FROM form_responses
      WHERE form_id = $1
      ORDER BY created_at DESC
    `,
    values: [formId],
  });
  return result.rows;
}

async function createResponse({ form_id, name, cim, answers }) {
  const result = await database.query({
    text: `
      INSERT INTO form_responses (form_id, name, cim, answers)
      VALUES ($1, $2, $3, $4)
      RETURNING id, created_at
    `,
    values: [form_id, name, cim, JSON.stringify(answers)],
  });
  return result.rows[0];
}

export default {
  findActive,
  findById,
  getAllWithResponseCount,
  getResponses,
  createResponse,
};
