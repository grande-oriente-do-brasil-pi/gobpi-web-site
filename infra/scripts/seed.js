const { Client } = require("pg");
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");

function pepperPassword(password) {
  const pepper = process.env.PASSWORD_PEPPER;
  if (!pepper) throw new Error("PASSWORD_PEPPER não configurado no .env");
  return crypto.createHmac("sha256", pepper).update(password).digest("hex");
}

function normalizeFirst(name) {
  return name
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
}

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
  const lodges = require("./lodges.json");
  console.log("🏛️  Populando lojas...");
  let inserted = 0;

  let skipped = 0;

  for (const lodge of lodges) {
    try {
      await client.query({
        text: `
          INSERT INTO lodges (id, name, cnpj, rite, slug, status, founding_date, region, state, city, email, meeting_day, meeting_frequency, address)
          VALUES ($1, $2, $3, $4, $5, 'active', $6, $7, $8, $9, $10, $11, $12, $13::jsonb)
        `,
        values: [
          lodge.id,
          lodge.name,
          lodge.cnpj,
          lodge.rite,
          lodge.slug,
          lodge.founding_date,
          lodge.region,
          lodge.state,
          lodge.city,
          lodge.email,
          lodge.meeting_day,
          lodge.meeting_frequency,
          lodge.address,
        ],
      });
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

  const words = [
    { word: "liberdade", semester: "2025-1" },
    { word: "fraternidade", semester: "2025-2" },
    { word: "igualdade", semester: "2026-1" },
  ];

  for (const { word, semester } of words) {
    try {
      await client.query({
        text: `
          INSERT INTO semiannual_words (word_hash, semester)
          VALUES ($1, $2)
        `,
        values: [hashWord(word), semester],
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
  const members = require("./members.json");
  let inserted = 0;
  let skipped = 0;

  for (const member of members) {
    const passwordHash = await bcrypt.hash(
      `${normalizeFirst(member.name)}${member.id}`.toLowerCase(),
      12,
    );

    try {
      await client.query({
        text: `
          INSERT INTO members (id, name, status, degree, password, telephone_number, email, initiation_date, elevation_date, exaltation_date, installation_date, title, obs)
          VALUES ($1, $2, 'active', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `,
        values: [
          member.id,
          member.name,
          member.degree,
          passwordHash,
          member.telephone_number,
          member.email,
          member.initiation_date,
          member.elevation_date,
          member.exaltation_date,
          member.installation_date,
          member.title,
          member.obs,
        ],
      });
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
  const members = require("./member-lodges.json");

  let inserted = 0;
  let skipped = 0;

  for (const member of members) {
    try {
      await client.query({
        text: `
          INSERT INTO member_lodges (member_id, lodge_id, is_primary, position)
          VALUES ($1, $2, $3, $4)
        `,
        values: [
          member.member_id,
          member.lodge_id,
          member.is_primary,
          member.position,
        ],
      });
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
  console.log(
    "   ℹ️  CIM 297994 → loja 1306 (Cruzeiro do Sul V) e loja 3069 (Hiram Abib)",
  );
}

async function seedGobPositions() {
  console.log("👤  Populando posições do GOB...");

  const positions = [
    {
      member_id: "297994",
      position: "Secretário - Comunicação e Informática",
    },
  ];

  let inserted = 0;
  let skipped = 0;

  for (const position of positions) {
    try {
      await client.query({
        text: `
          INSERT INTO gob_positions (member_id, position)
          VALUES ($1, $2)
        `,
        values: Object.values(position),
      });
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

  let inserted = 0;
  let skipped = 0;

  for (const ev of events) {
    try {
      await client.query({
        text: `
          INSERT INTO agenda (id, title, event_date, event_time, location, type, status)
          VALUES ($1, $2, $3, $4, $5, $6, 'upcoming')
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

  let inserted = 0;
  let skipped = 0;

  for (const exGreatMaster of exGreatMasters) {
    const photo_url = `${process.env.R2_SITE_IMAGES_URL}/ex-grao-mestres/${exGreatMaster.name.toLowerCase().replace(/\s+/g, "_")}.png`;
    try {
      await client.query({
        text: `
          INSERT INTO ex_great_masters (id, name, start_year, end_year, photo_url)
          VALUES ($1, $2, $3, $4, $5)
        `,
        values: [
          exGreatMaster.id,
          exGreatMaster.name,
          exGreatMaster.start_year,
          exGreatMaster.end_year,
          photo_url,
        ],
      });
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

  let inserted = 0;
  let skipped = 0;

  for (const entity of entities) {
    try {
      await client.query({
        text: `
          INSERT INTO paramasonic_entities (id, number, name, type, city)
          VALUES ($1, $2, $3, $4, $5)
        `,
        values: [
          entity.id,
          entity.number,
          entity.name,
          entity.type,
          entity.city,
        ],
      });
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

  const news = [
    {
      id: "noticia-abertura-ano-maconico-2025",
      title:
        "Abertura do Ano Maçônico 2025 reúne mais de 800 irmãos em Teresina",
      summary:
        "A solenidade de abertura do ano maçônico reuniu representantes de lojas de todo o Piauí, celebrando a fraternidade e os objetivos da Ordem para o novo ciclo.",
      content:
        "<p>O Grande Oriente do Brasil – Piauí realizou a abertura oficial do Ano Maçônico 2025 em grande estilo. Mais de 800 irmãos representando dezenas de lojas jurisdicionadas compareceram à solenidade realizada no Eldorado Country Clube, em Teresina.</p><p>O Grão-Mestre Estadual Francisco Valdeci de Sousa Cavalcante presidiu a cerimônia e destacou os objetivos da gestão para o novo ciclo, com ênfase na expansão das lojas no interior do estado e no fortalecimento das ações sociais da Maçonaria Piauiense.</p><p>A solenidade contou com a presença de representantes do Grande Oriente do Brasil nacional, autoridades civis e militares, além de membros das organizações paramaçônicas filiadas ao GOB-PI.</p>",
      category: "Institucional",
      keywords: ["abertura", "ano maçônico", "2025", "solenidade"],
      lodge_id: "1306",
      author_id: "297994",
      published_at: "2025-03-15T10:00:00Z",
    },
    {
      id: "noticia-campanha-doacao-sangue",
      title: "GOB-PI realiza campanha de doação de sangue em Teresina",
      summary:
        "Em parceria com o Hemopi, o Grande Oriente do Brasil – Piauí promoveu uma campanha de doação de sangue com grande participação da comunidade maçônica.",
      content:
        "<p>Em mais uma demonstração do compromisso da Maçonaria Piauiense com o bem-estar da sociedade, o GOB-PI realizou uma campanha de doação de sangue em parceria com o Hemocentro do Piauí (Hemopi).</p><p>A ação, coordenada pela Secretaria de Entidades Paramaçônicas, contou com a adesão de irmãos de diversas lojas de Teresina e municípios do interior. Ao todo, foram coletadas mais de 120 bolsas de sangue, contribuindo significativamente para o estoque do Hemopi.</p><p>O secretário responsável pela ação ressaltou que iniciativas como essa reforçam os valores de solidariedade e caridade que norteiam a Maçonaria.</p>",
      category: "Ação Social",
      keywords: ["doação de sangue", "hemopi", "ação social", "solidariedade"],
      lodge_id: "3069",
      author_id: "297994",
      published_at: "2025-03-08T09:00:00Z",
    },
    {
      id: "noticia-fundacao-loja-euripedes",
      title: "Fundação da Loja Eurípedes Barbosa Nunes no Oriente de Picos",
      summary:
        "Mais uma loja é fundada sob a jurisdição do GOB-PI, fortalecendo a presença maçônica no interior do Piauí.",
      content:
        "<p>O GOB-PI celebrou a fundação da Loja Eurípedes Barbosa Nunes, no Oriente da cidade de Picos, interior do Piauí. A cerimônia contou com a presença do Grão-Mestre Estadual e representantes de lojas da região.</p><p>A nova loja, que recebeu o número 4634, homenageia o irmão Eurípedes Barbosa Nunes, figura histórica da Maçonaria piauiense que dedicou décadas ao aperfeiçoamento moral e intelectual de seus companheiros.</p><p>Com esta nova instalação, o GOB-PI amplia sua presença para mais um município do estado, reforçando seu compromisso com a expansão e o fortalecimento da fraternidade maçônica em todo o Piauí.</p>",
      category: "Lojas",
      keywords: ["fundação", "loja", "Picos", "Eurípedes Barbosa", "interior"],
      lodge_id: "1616",
      author_id: "297994",
      published_at: "2025-02-22T14:00:00Z",
    },
    {
      id: "noticia-semana-educacao-maconica",
      title: "Semana de Educação Maçônica reforça valores da Ordem",
      summary:
        "O GOB-PI promoveu uma série de palestras e atividades para os membros de suas lojas filiadas, com foco no desenvolvimento moral e intelectual dos irmãos.",
      content:
        "<p>A Semana de Educação Maçônica 2025, promovida pelo GOB-PI, reuniu irmãos de diversas lojas em torno de um programa intensivo de palestras, oficinas e debates sobre temas filosóficos, morais e históricos da Maçonaria.</p><p>Entre os temas abordados estiveram a simbologia maçônica, a história do Grande Oriente do Brasil, ética e cidadania, e a importância da educação continuada no percurso do aprendiz ao mestre.</p><p>As atividades ocorreram ao longo de uma semana, com encontros presenciais no Templo do GOB-PI em Teresina e transmissões online para os irmãos do interior do estado.</p>",
      category: "Educação",
      keywords: ["educação", "palestra", "filosofia", "maçonaria", "formação"],
      lodge_id: "1306",
      author_id: "297994",
      published_at: "2025-02-10T08:00:00Z",
    },
    {
      id: "noticia-55-anos-gob-pi",
      title: "GOB-PI celebra 55 anos de tradição e fraternidade no Piauí",
      summary:
        "Fundado em 25 de julho de 1970, o Grande Oriente do Brasil – Piauí comemora mais um aniversário reafirmando seu compromisso com a sociedade piauiense.",
      content:
        "<p>O Grande Oriente do Brasil – Piauí (GOB-PI) completou 55 anos de existência no dia 25 de julho de 2025. Fundada em 1970, a potência maçônica piauiense é a principal referência da Maçonaria no estado, congregando dezenas de lojas simbólicas espalhadas por todo o Piauí.</p><p>Ao longo de mais de cinco décadas, o GOB-PI tem atuado de forma ativa no desenvolvimento social, moral e intelectual da sociedade piauiense. Em seus 55 anos, a instituição já iniciou milhares de maçons, fundou dezenas de lojas no interior do estado e realizou inúmeras ações de beneficência e educação.</p><p>As comemorações do aniversário contaram com sessões solenes em diversas lojas jurisdicionadas, culminando em uma grande celebração em Teresina com a presença de irmãos de todo o estado.</p>",
      category: "Institucional",
      keywords: ["aniversário", "55 anos", "história", "GOB-PI", "fundação"],
      lodge_id: null,
      author_id: "297994",
      published_at: "2025-07-25T10:00:00Z",
    },
    {
      id: "noticia-entrega-da-Comenda-d-pedro-i-na-loja-cruzeiro-do-sul-v",
      title: "Entrega da Comenda D. Pedro I na Loja Cruzeiro do SUL V",
      summary:
        "O irmão Waldir Macedo recebeu a Comenda D. Pedro I, a maior honraria concedida a um Maçom Ativo pelo Grande Oriente do Brasil, durante uma sessão solene na Loja Cruzeiro do Sul V.",
      content:
        "<p>No dia onze de Junho de 2024, o Grande Oriente do Brasil Piauí ficou em júbilo pelo conquista alcançada pelo irmão Waldir Macedo, que recebeu a maior honraria dada a um Maçom Ativo pelo Grande Oriente do Brasil, a Comenda D. Pedro I. Esta honraria é destinada pelo Grande Oriente do Brasil aos Irmãos de grande relevância e dedicação a ordem maçônica Brasileira com no mínimo 45 anos de vida maçônica ativa ininterrupta.</p> <p>A entrega foi realizada durante uma sessão presidida pelo Venerável Mestre da Loja o irmão Walterwilson, ladeado pelo Eminentes Irmãos Valdeci Cavalcante, Grão Mestre Estadual do Grande Oriente do Brasil e Dalton Sampaio, Presidente da Poderosa Assembleia Estadual Maçônica Legislativa do Piauí.</p>",
      category: "Institucional",
      keywords: ["comenda", "D. Pedro I", "história", "Cruzeiro do Sul V"],
      cover_url: `${process.env.R2_NEWS_IMAGES_PUBLIC_URL}/1306/noticia-entrega-da-Comenda-d-pedro-i-na-loja-cruzeiro-do-sul-v/cover.jpeg`,
      lodge_id: "1306",
      author_id: "297994",
      published_at: "2025-07-25T10:00:00Z",
    },
  ];

  let inserted = 0;
  let skipped = 0;

  for (const noticia of news) {
    try {
      await client.query({
        text: `
          INSERT INTO news
            (id, title, summary, content, category, keywords,
             lodge_id, author_id, status, published_at, cover_url)
          VALUES ($1, $2, $3, $4, $5, $6::text[], $7, $8, 'published', $9, $10)
        `,
        values: [
          noticia.id,
          noticia.title,
          noticia.summary,
          noticia.content,
          noticia.category,
          noticia.keywords,
          noticia.lodge_id,
          noticia.author_id,
          noticia.published_at,
          noticia.cover_url || null,
        ],
      });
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

  const drafts = [
    {
      id: "visita-loja-esperanca",
      title: "Visita do Grão-Mestre à Loja Esperança do Oriente",
      summary:
        "O Grão-Mestre Estadual realizou visita oficial à Loja Esperança do Oriente, em Parnaíba, reforçando os laços entre o GOB-PI e as lojas do interior.",
      content:
        "<p>Na última sexta-feira, o Grão-Mestre Estadual Francisco Valdeci de Sousa Cavalcante realizou visita oficial à Loja Esperança do Oriente, localizada no Oriente de Parnaíba.</p><p>Durante a visita, foram discutidos projetos de expansão da Maçonaria no litoral piauiense e a realização de ações sociais conjuntas para o segundo semestre de 2025.</p><p>A cerimônia contou com a presença de irmãos de diversas lojas da região norte do estado.</p>",
      category: "Institucional",
      keywords: ["visita", "grão-mestre", "Parnaíba", "interior"],
      lodge_id: "1306",
      author_id: "297994",
      published_at: new Date().toISOString(),
    },
    {
      id: "acao-social-escola-publica",
      title:
        "Maçons do GOB-PI doam materiais escolares para escola pública de Teresina",
      summary:
        "Em ação coordenada por lojas jurisdicionadas ao GOB-PI, foram entregues kits de materiais escolares a alunos de escola pública no bairro Primavera.",
      content:
        "<p>Irmãos de três lojas jurisdicionadas ao Grande Oriente do Brasil – Piauí se uniram para realizar uma doação de materiais escolares a estudantes da Escola Municipal Primavera, no bairro homônimo em Teresina.</p><p>Foram entregues mais de 200 kits contendo cadernos, lápis, borrachas, réguas e mochilas, beneficiando alunos do ensino fundamental.</p><p>A ação faz parte do programa anual de responsabilidade social do GOB-PI, que visa fortalecer a educação como pilar do desenvolvimento humano.</p>",
      category: "Ação Social",
      keywords: ["doação", "escola", "educação", "ação social", "Teresina"],
      lodge_id: "3069",
      author_id: "297994",
      published_at: new Date().toISOString(),
    },
    {
      id: "novo-quadro-de-oficiais",
      title:
        "Loja Raul Serrano empossa novo quadro de oficiais para o biênio 2025-2026",
      summary:
        "A cerimônia de posse do novo quadro de oficiais da Loja Raul Serrano foi marcada pela presença de representantes de diversas lojas irmãs.",
      content:
        "<p>A Loja Raul Serrano, sediada em Teresina, realizou na última semana a cerimônia de posse de seu novo quadro de oficiais para o biênio 2025-2026.</p><p>O ato foi presidido pelo novo Venerável Mestre, empossado em sessão solene com a presença de representantes de lojas irmãs e do Grande Oriente do Brasil – Piauí.</p><p>Em seu discurso de posse, o Venerável destacou a importância da união e da dedicação de cada oficial para o crescimento e fortalecimento da loja no período.</p>",
      category: "Lojas",
      keywords: ["posse", "oficiais", "Raul Serrano", "biênio", "Teresina"],
      lodge_id: "1616",
      author_id: "297994",
      published_at: new Date().toISOString(),
    },
  ];

  let draftInserted = 0;
  let draftSkipped = 0;

  for (const draft of drafts) {
    try {
      await client.query({
        text: `
          INSERT INTO news
            (id, title, summary, content, category, keywords,
             lodge_id, author_id, status, published_at)
          VALUES ($1, $2, $3, $4, $5, $6::text[], $7, $8, 'draft', $9)
        `,
        values: [
          draft.id,
          draft.title,
          draft.summary,
          draft.content,
          draft.category,
          draft.keywords,
          draft.lodge_id,
          draft.author_id,
          draft.published_at,
        ],
      });
      draftInserted++;
    } catch (err) {
      if (err.code === "23505") {
        const reason = err.constraint ?? "unique constraint";
        console.warn(
          `   ⚠️  Rascunho "${draft.id}" ignorado — conflito em: ${reason}`,
        );
        draftSkipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(
    `   ✅ ${draftInserted} rascunhos inseridos, ${draftSkipped} ignorados por conflito`,
  );
}

async function main() {
  await client.connect();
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
  } catch (err) {
    console.error("\n❌ Erro durante o seed:", err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

main();
