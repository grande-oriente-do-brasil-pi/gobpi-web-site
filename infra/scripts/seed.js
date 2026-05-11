const { Client } = require("pg");
const crypto = require("node:crypto");

const client = new Client({
  host: process.env.POSTGRES_HOST || "localhost",
  port: process.env.POSTGRES_PORT || 5432,
  user: process.env.POSTGRES_USER || "local_user",
  database: process.env.POSTGRES_DB || "local_db",
  password: process.env.POSTGRES_PASSWORD || "local",
});

function toSlug(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function hashWord(word) {
  return crypto
    .createHash("sha256")
    .update(word.trim().toLowerCase())
    .digest("hex");
}

async function seedLodges() {
  const lodges = [
    {
      id: "1306",
      name: "Cruzeiro do Sul V",
      number: "1306",
      rite: "REAA",
      city: "Teresina",
      cnpj: "05811674000190",
      founding_date: "1949-07-21",
    },
    {
      id: "3069",
      name: "Hiram Abib",
      number: "3069",
      rite: "Brasileiro",
      city: "Teresina",
      cnpj: "02842118000192",
      founding_date: "1997-08-11",
    },
    {
      id: "1616",
      name: "Raul Serrano",
      number: "1616",
      rite: "REAA",
      city: "Teresina",
      cnpj: "05230867000157",
      founding_date: "1978-12-10",
    },
  ];
  console.log("🏛️  Populando lojas...");
  let inserted = 0;

  for (const lodge of lodges) {
    const slug = toSlug(`${lodge.name}-${lodge.number}`);
    const address = JSON.stringify({
      zip_code: null,
      city: lodge.city,
      state: "PI",
      street_name: null,
      street_number: null,
      neighborhood: null,
    });

    await client.query({
      text: `
        INSERT INTO lodges (id, name, number, cnpj, rite, slug, status, founding_date, region, address)
        VALUES ($1, $2, $3, $4, $5, $6, 'active', $7, 'PI', $8::jsonb)
        ON CONFLICT (id) DO NOTHING
      `,
      values: [
        lodge.id,
        lodge.name,
        lodge.number,
        lodge.cnpj,
        lodge.rite,
        slug,
        lodge.founding_date,
        address,
      ],
    });
    inserted++;
  }

  console.log(`   ✅ ${inserted} lojas inseridas (conflitos ignorados)`);
}

async function seedSemiannualWords() {
  console.log("🔑  Populando palavras semestrais...");

  const words = [
    { word: "liberdade", semester: "2025-1" },
    { word: "fraternidade", semester: "2025-2" },
    { word: "igualdade", semester: "2026-1" },
  ];

  for (const { word, semester } of words) {
    await client.query({
      text: `
        INSERT INTO semiannual_words (word_hash, semester)
        VALUES ($1, $2)
        ON CONFLICT (semester) DO NOTHING
      `,
      values: [hashWord(word), semester],
    });
  }

  console.log(
    `   ✅ Palavras: "liberdade" (2025-1), "fraternidade" (2025-2) e "igualdade" (2026-1)`,
  );
}

async function seedMembers() {
  console.log("👤  Populando membros de teste...");

  const members = [
    {
      id: "99999",
      name: "Dannilo Neiva",
      cim: "297994",
      lodge_id: "1306",
      degree: "Mestre",
    },
    {
      id: "99998",
      name: "Dannilo Neiva",
      cim: "297994",
      lodge_id: "3069",
      degree: "Mestre",
    },
  ];

  for (const member of members) {
    await client.query({
      text: `
        INSERT INTO members (id, name, cim, lodge_id, status, degree)
        VALUES ($1, $2, $3, $4, 'active', $5)
        ON CONFLICT (id) DO NOTHING
      `,
      values: Object.values(member),
    });
  }
  console.log(
    "   ✅ Membros de teste: CIM 297994, loja 1306 (Cruzeiro do Sul V) e CIM 297994, loja 3069 (Hiram Abib)",
  );
}

async function seedAgenda() {
  console.log("📅  Populando agenda de teste...");

  const events = [
    {
      id: "sessao-1306-2025-07-10",
      title: "Sessão Ordinária - Cruzeiro do Sul V",
      event_date: "2026-07-10",
      event_time: "20:00",
      location: "Templo do GOB-PI, Teresina",
      type: "session",
    },
    {
      id: "abertura-2025-08-15",
      title: "Abertura do Ano Maçônico 2025",
      event_date: "2026-08-15",
      event_time: "19:00",
      location: "Eldorado Country Clube, Teresina",
      type: "institutional",
    },
    {
      id: "visita-grao-mestre-2025-09-05",
      title: "Visita do Grão-Mestre - Parnaíba",
      event_date: "2026-09-05",
      event_time: "20:00",
      location: "Templo Maçônico, Parnaíba",
      type: "visit",
    },
  ];

  for (const ev of events) {
    await client.query({
      text: `
        INSERT INTO agenda (id, title, event_date, event_time, location, type, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'upcoming')
        ON CONFLICT DO NOTHING
      `,
      values: [
        ev.id,
        ev.title,
        ev.event_date,
        ev.event_time,
        ev.location,
        ev.type,
      ],
    });
  }

  console.log(`   ✅ ${events.length} eventos inseridos`);
}

async function seedExGreatMasters() {
  console.log("🔨  Populando ex-mestres...");

  const exGreatMasters = [
    {
      id: "1",
      name: "Antônio Dias",
      start_year: 2015,
      end_year: 2019,
    },
    {
      id: "2",
      name: "Noé",
      start_year: 2019,
      end_year: 2023,
    },
    {
      id: "3",
      name: "Francisco Valdeci de Sousa Cavalcante",
      start_year: 2023,
      end_year: 2027,
    },
  ];

  for (const exGreatMaster of exGreatMasters) {
    const photo_url = `https://pub-1d92ab34722344d1b9e00c0b5076b953.r2.dev/ex-grao-mestres/${exGreatMaster.name.toLowerCase().replace(/\s+/g, "_")}.png`;
    await client.query({
      text: `
        INSERT INTO ex_great_masters (id, name, start_year, end_year, photo_url)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (id) DO NOTHING
      `,
      values: [
        exGreatMaster.id,
        exGreatMaster.name,
        exGreatMaster.start_year,
        exGreatMaster.end_year,
        photo_url,
      ],
    });
  }

  console.log(`   ✅ ${exGreatMasters.length} ex-mestres inseridos`);
}

async function seedParamasonicEntities() {
  console.log("🔨  Populando entidades paramônicas...");

  const entities = [
    {
      id: "1",
      name: "Capítulo Guardiões do Piauí",
      number: "370",
      type: "demolay",
      city: "Teresina",
    },
    {
      id: "2",
      name: "Capítulo Luis Ribeiro Gonçalves Neto",
      number: "371",
      type: "demolay",
      city: "Teresina",
    },
    {
      id: "3",
      name: "Pioneiras do Amor",
      number: "#01",
      type: "filhas-de-jo",
      city: "Simões",
    },
    {
      id: "4",
      name: "Estrelas do Oriente",
      number: "#02",
      type: "filhas-de-jo",
      city: "Picos",
    },
    {
      id: "5",
      name: "Filhas de Antares",
      number: "#03",
      type: "filhas-de-jo",
      city: "Teresina",
    },
    {
      id: "6",
      name: "Lírios do Delta",
      number: "#04",
      type: "filhas-de-jo",
      city: "Parnaíba",
    },
    {
      id: "7",
      name: "Flávia Nara",
      number: "#07",
      type: "filhas-de-jo",
      city: "Bom Jesus",
    },
  ];

  for (const entity of entities) {
    await client.query({
      text: `
        INSERT INTO paramasonic_entities (id, number, name, type, city)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (id) DO NOTHING
      `,
      values: [entity.id, entity.number, entity.name, entity.type, entity.city],
    });
  }

  console.log(`   ✅ ${entities.length} entidades inseridas`);
}

async function main() {
  await client.connect();
  console.log("\n🌱 Iniciando seed do banco de dados (ambiente local)...\n");

  try {
    await seedLodges();
    await seedSemiannualWords();
    await seedMembers();
    await seedAgenda();
    await seedExGreatMasters();
    await seedParamasonicEntities();
    console.log("\n✅ Seed concluído com sucesso!\n");
  } catch (err) {
    console.error("\n❌ Erro durante o seed:", err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

main();
