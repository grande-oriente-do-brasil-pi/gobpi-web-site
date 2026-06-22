import { hashPassword } from "../../src/lib/password.js";
import database from "../database.js";
import lodges from "./lodges.json" with { type: "json" };
import members from "./members.json" with { type: "json" };
import membersLodges from "./member-lodges.json" with { type: "json" };
import positions from "./gob-positions.json" with { type: "json" };
import entities from "./entities.json" with { type: "json" };
import news from "./news.json" with { type: "json" };
import exGreatMasters from "./ex-great-masters.json" with { type: "json" };
import {
  newsRepository,
  lodgesRepository,
  eventsRepository,
  membersRepository,
  paramasonicRepository,
  memberLodgesRepository,
  gobPositionsRepository,
  exGreatMastersRepository,
  semiannualWordsRepository,
} from "../repository/index.js";

const words = [
  { word: "liberdade", semester: "2025-1" },
  { word: "fraternidade", semester: "2025-2" },
  { word: "igualdade", semester: "2026-1" },
];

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
    type: "visita",
  },
];

function normalizeFirst(name) {
  return name
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
}

async function seedLodges() {
  console.log("🏛️  Populando lojas...");
  let inserted = 0;
  let skipped = 0;

  for (const lodge of lodges) {
    console.log(`   Inserindo loja ${lodge.id} - ${lodge.name}...`);
    try {
      await lodgesRepository.create(lodge);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Loja ${lodge.id} (${lodge.name}) ignorada — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} lojas inseridas, ${skipped} ignoradas por conflito`,
  );
}

async function seedSemiannualWords() {
  console.log("🔑  Populando palavras semestrais...");
  let inserted = 0;
  let skipped = 0;

  for (const { word, semester } of words) {
    console.log(
      `   Inserindo palavra "${word}" para o semestre ${semester}...`,
    );
    try {
      await semiannualWordsRepository.create({
        word_hash: await hashPassword(word),
        semester,
      });
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Palavra "${semester}" ignorada — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} palavras inseridas, ${skipped} ignoradas por conflito`,
  );
}

async function seedMembers() {
  console.log("👤  Populando membros de teste...");
  let inserted = 0;
  let skipped = 0;

  for (const member of members) {
    member.password = await hashPassword(
      `${normalizeFirst(member.name)}${member.id}`.toLowerCase(),
    );

    console.log(`   Inserindo membro ${member.id} - ${member.name}...`);

    try {
      await membersRepository.create(member);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Membro ${member.id} (${member.name}) ignorado — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} membros inseridos, ${skipped} ignorados por conflito`,
  );
  console.log("   ℹ️  Membro de teste: CIM 297994, senha: senha123");
}

async function seedMemberLodges() {
  console.log("👤  Populando membros de loja de teste...");
  let inserted = 0;
  let skipped = 0;

  for (const member of membersLodges) {
    console.log(
      `   Inserindo vínculo membro ${member.member_id} - loja ${member.lodge_id}...`,
    );
    try {
      await memberLodgesRepository.create(member);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Membro-loja ${member.member_id}/${member.lodge_id} ignorado — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} vínculos inseridos, ${skipped} ignorados por conflito`,
  );
}

async function seedGobPositions() {
  console.log("👤  Populando posições do GOB...");
  let inserted = 0;
  let skipped = 0;

  for (const position of positions) {
    console.log(
      `   Inserindo cargo "${position.position}" para membro CIM ${position.member_id}...`,
    );
    try {
      await gobPositionsRepository.create(
        position.member_id,
        position.position,
        position.photo_url,
      );
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Cargo "${position.position}" (CIM ${position.member_id}) ignorado — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} cargos inseridos, ${skipped} ignorados por conflito`,
  );
}

async function seedAgenda() {
  console.log("📅  Populando agenda de teste...");
  let inserted = 0;
  let skipped = 0;

  for (const ev of events) {
    try {
      await eventsRepository.create(ev);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Evento "${ev.id}" ignorado — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} eventos inseridos, ${skipped} ignorados por conflito`,
  );
}

async function seedExGreatMasters() {
  console.log("🔨  Populando ex-mestres...");
  let inserted = 0;
  let skipped = 0;

  for (const exGreatMaster of exGreatMasters) {
    exGreatMaster.photo_url = `${process.env.R2_SITE_IMAGES_URL}/ex-grao-mestres/${exGreatMaster.name.toLowerCase().replace(/\s+/g, "_")}.png`;
    try {
      await exGreatMastersRepository.create(exGreatMaster);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Ex-mestre "${exGreatMaster.name}" ignorado — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} ex-mestres inseridos, ${skipped} ignorados por conflito`,
  );
}

async function seedParamasonicEntities() {
  console.log("🔨  Populando entidades paramônicas...");
  let inserted = 0;
  let skipped = 0;

  for (const entity of entities) {
    try {
      await paramasonicRepository.create(entity);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Entidade "${entity.name}" ignorada — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} entidades inseridas, ${skipped} ignoradas por conflito`,
  );
}

async function seedNews() {
  console.log("📰  Populando notícias de teste...");
  let inserted = 0;
  let skipped = 0;

  for (const noticia of news) {
    try {
      await newsRepository.create(noticia);
      inserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Notícia "${noticia.id}" ignorada — conflito em: ${reason}`,
        );
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${inserted} notícias inseridas, ${skipped} ignoradas por conflito`,
  );
}

async function main() {
  console.log("\n🌱 Iniciando seed do banco de dados (ambiente local)...\n");

  try {
    await seedLodges();
    await seedSemiannualWords();
    await seedMembers();
    await seedMemberLodges();
    await seedGobPositions();
    await seedAgenda();
    await seedExGreatMasters();
    await seedParamasonicEntities();
    await seedNews();
    console.log("\n✅ Seed concluído com sucesso!\n");
    console.log("Atualizado em: 22/06/2026");
  } catch (err) {
    console.error("\n❌ Erro durante o seed:", err.message);
    process.exit(1);
  }
}

main();
