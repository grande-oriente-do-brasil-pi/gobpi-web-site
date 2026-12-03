import database from "../database.js";

// Um membro pode ocupar vários cargos; retorna a lista (vazia se nenhum).
async function getGobPositions(memberId) {
  const result = await database.query({
    text: `
      SELECT position
      FROM gob_positions
      WHERE member_id = $1 AND position IS NOT NULL
      ORDER BY created_at ASC, position ASC
    `,
    values: [memberId],
  });
  return result.rows.map((r) => r.position);
}

// Adiciona (ou atualiza a foto de) um cargo do membro, sem mexer nos demais.
async function create(memberId, position, photoUrl) {
  const result = await database.query({
    text: `
      INSERT INTO gob_positions (member_id, position, photo_url)
      VALUES ($1, $2, $3)
      ON CONFLICT (member_id, position) DO UPDATE
      SET photo_url = COALESCE(EXCLUDED.photo_url, gob_positions.photo_url),
          updated_at = current_timestamp
      RETURNING *
    `,
    values: [memberId, position, photoUrl ?? null],
  });

  return result.rows[0];
}

// Substitui o conjunto de cargos do membro por `positions`. Cargos que
// permanecem mantêm o registro (e a photo_url); os ausentes são removidos.
// Statement único, portanto atômico.
async function setPositions(memberId, positions) {
  await database.query({
    text: `
      WITH removed AS (
        DELETE FROM gob_positions
        WHERE member_id = $1
          AND (position IS NULL OR NOT (position = ANY($2::varchar[])))
      )
      INSERT INTO gob_positions (member_id, position)
      SELECT $1, p FROM unnest($2::varchar[]) AS p
      ON CONFLICT (member_id, position) DO NOTHING
    `,
    values: [memberId, positions],
  });
}

// Sem `position`, remove todos os cargos do membro.
async function deletePosition(memberId, position) {
  if (position) {
    await database.query({
      text: `DELETE FROM gob_positions WHERE member_id = $1 AND position = $2`,
      values: [memberId, position],
    });
    return;
  }
  await database.query({
    text: `DELETE FROM gob_positions WHERE member_id = $1`,
    values: [memberId],
  });
}

async function findMembersByPositions(positions) {
  const result = await database.query({
    text: `
      SELECT m.name, m.email, gp.position, gp.photo_url
      FROM gob_positions gp
      INNER JOIN members m ON m.id = gp.member_id
      WHERE gp.position = ANY($1)
      ORDER BY m.name ASC
    `,
    values: [positions],
  });
  return result.rows;
}

export default {
  getGobPositions,
  create,
  setPositions,
  deletePosition,
  findMembersByPositions,
};
