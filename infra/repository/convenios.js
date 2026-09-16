import database from "../database.js";

const UPDATABLE_FIELDS = [
  "name",
  "discount",
  "phone",
  "category",
  "logo_url",
  "website_url",
  "is_active",
];

async function getAll({ onlyActive = false } = {}) {
  const result = await database.query({
    text: `
      SELECT id, name, discount, phone, category, logo_url, website_url,
             is_active, created_at, updated_at
      FROM convenios
      ${onlyActive ? "WHERE is_active" : ""}
      ORDER BY category, name
    `,
  });
  return result.rows;
}

async function attachAddresses(convenios) {
  if (convenios.length === 0) return convenios;

  const result = await database.query({
    text: `
      SELECT id, convenio_id, label, address, city, phone, is_primary
      FROM convenio_addresses
      WHERE convenio_id = ANY($1)
      ORDER BY is_primary DESC, address
    `,
    values: [convenios.map((c) => c.id)],
  });

  const addressesByConvenio = new Map();
  for (const address of result.rows) {
    const list = addressesByConvenio.get(address.convenio_id) ?? [];
    list.push(address);
    addressesByConvenio.set(address.convenio_id, list);
  }

  return convenios.map((c) => ({
    ...c,
    addresses: addressesByConvenio.get(c.id) ?? [],
  }));
}

async function getAllWithAddresses({ onlyActive = false } = {}) {
  const convenios = await getAll({ onlyActive });
  return attachAddresses(convenios);
}

async function findById(id) {
  const result = await database.query({
    text: `
      SELECT id, name, discount, phone, category, logo_url, website_url,
             is_active, created_at, updated_at
      FROM convenios
      WHERE id = $1
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

async function findByIdWithAddresses(id) {
  const convenio = await findById(id);
  if (!convenio) return null;
  const [withAddresses] = await attachAddresses([convenio]);
  return withAddresses;
}

async function create({
  name,
  discount,
  phone = null,
  category,
  logo_url = null,
  website_url = null,
  is_active = true,
}) {
  const result = await database.query({
    text: `
      INSERT INTO convenios
        (name, discount, phone, category, logo_url, website_url, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    values: [
      name,
      discount,
      phone,
      category,
      logo_url,
      website_url,
      is_active,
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
      UPDATE convenios
      SET ${setClauses}, updated_at=current_timestamp
      WHERE id=$1
      RETURNING *
    `,
    values,
  });
  return result.rows[0] ?? null;
}

async function deleteConvenio(id) {
  const result = await database.query({
    text: `
      DELETE FROM convenios
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });
  return result.rows[0] ?? null;
}

// Substitui todos os endereços/filiais de um convênio de forma atômica
// (delete + insert em lote dentro de uma transação).
async function replaceAddresses(convenioId, addresses) {
  await database.transaction(async (client) => {
    await client.query({
      text: `DELETE FROM convenio_addresses WHERE convenio_id = $1`,
      values: [convenioId],
    });

    for (const [i, addr] of addresses.entries()) {
      await client.query({
        text: `
          INSERT INTO convenio_addresses
            (convenio_id, label, address, city, phone, is_primary)
          VALUES ($1, $2, $3, $4, $5, $6)
        `,
        values: [
          convenioId,
          addr.label || null,
          addr.address,
          addr.city || null,
          addr.phone || null,
          addr.is_primary ?? i === 0,
        ],
      });
    }
  });
}

export default {
  getAll,
  getAllWithAddresses,
  findById,
  findByIdWithAddresses,
  create,
  update,
  deleteConvenio,
  replaceAddresses,
};
