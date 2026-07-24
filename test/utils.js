import database from "infra/database";
import { hashPassword } from "src/lib/password";
import { membersRepository, lodgesRepository } from "infra/repository";

const LOCAL_DATABASE_NAME = process.env.POSTGRES_DB || "local_db";
const LOCAL_HOSTS = new Set([null, "127.0.0.1", "::1"]);

async function assertLocalDatabase() {
  const result = await database.query(
    "SELECT current_database() AS database, inet_server_addr() AS host",
  );
  const { database: currentDatabase, host } = result.rows[0];

  if (currentDatabase !== LOCAL_DATABASE_NAME || !LOCAL_HOSTS.has(host)) {
    throw new Error(
      `Operação destrutiva bloqueada: conectado a "${currentDatabase}" em "${host ?? "unix socket"}", que não parece ser o banco local ("${LOCAL_DATABASE_NAME}"). Verifique DATABASE_URL/POSTGRES_* antes de rodar os testes.`,
    );
  }
}

export async function truncateTables(tables) {
  await assertLocalDatabase();
  await database.query(`TRUNCATE TABLE ${tables} CASCADE`);
}

export async function dropDatabase() {
  await assertLocalDatabase();
  return database.query(`DROP SCHEMA public CASCADE; CREATE SCHEMA public;`);
}

export async function createMember(options = {}) {
  const defaultData = {
    id: Math.floor(Math.random() * 900000),
    name: "Any Name",
    degree: "Aprendiz Maçom",
    status: "active",
    telephone_number: "any_phone_number",
    email: "any_email@gmail.com",
    password: await hashPassword("password123"),
    initiation_date: "2024-01-01",
    elevation_date: "2024-01-01",
    exaltation_date: "2024-01-01",
    installation_date: "2024-01-01",
    title: null,
    obs: null,
  };
  if (options.password) {
    options.password = await hashPassword(options.password);
  }
  const memberData = { ...defaultData, ...options };
  const result = await membersRepository.create(memberData);
  return result;
}

export async function createLodge(options = {}) {
  const defaultData = {
    id: Math.floor(Math.random() * 900000),
    name: "Any Lodge Name",
    cnpj: String(Math.floor(Math.random() * 90000000000000) + 10000000000000),
    rite: "any_rite",
    status: "active",
    founding_date: "2024-01-01",
    region: "any_region",
    state: "any_state",
    city: "any_city",
    email: "any_email@gmail.com",
    phone: "any_phone_number",
    meeting_day: "any_meeting_day",
    meeting_frequency: "any_meeting_frequency",
    about: "any_about",
    address: {
      zip_code: "any_zip_code",
      street_name: "any_street_name",
      street_number: "any_street_number",
      neighborhood: "any_neighborhood",
    },
  };

  defaultData.slug = `any-lodge-name-${defaultData.id}`;
  const lodgeData = { ...defaultData, ...options };
  return lodgesRepository.create(lodgeData);
}

export async function createMemberLodge({
  member_id,
  lodge_id,
  is_primary = false,
  position = null,
  joined_at = new Date().toISOString(),
  left_at = null,
} = {}) {
  const result = await database.query({
    text: `
      INSERT INTO member_lodges (member_id, lodge_id, is_primary, position, joined_at, left_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    values: [member_id, lodge_id, is_primary, position, joined_at, left_at],
  });
  return result.rows[0];
}

export async function createMemberAPI(options = {}) {
  const defaultData = {
    id: Math.floor(Math.random() * 900000).toString(),
    name: "Any Name",
    degree: "Aprendiz Maçom",
    status: "active",
    telephone_number: "any_phone_number",
    email: "any_email@gmail.com",
    password: await hashPassword("password123"),
    initiation_date: "2024-01-01",
    elevation_date: "2024-01-01",
    exaltation_date: "2024-01-01",
    installation_date: "2024-01-01",
    title: null,
    obs: null,
  };
  if (options.password) {
    options.password = await hashPassword(options.password);
  }
  const memberData = { ...defaultData, ...options };
  const result = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.API_KEY}`,
    },
    body: JSON.stringify(memberData),
  });

  const data = await result.json();

  if (!result.ok) {
    throw new Error(
      `createMemberAPI failed ${result.status}: ${JSON.stringify(data)}`,
    );
  }

  return data;
}

export async function createLodgeAPI(options = {}) {
  const defaultData = {
    id: Math.floor(Math.random() * 900000),
    name: "Any Lodge Name",
    cnpj: String(Math.floor(Math.random() * 90000000000000) + 10000000000000),
    rite: "Rito de York",
    status: "active",
    founding_date: "2024-01-01",
    region: "capital",
    state: "PI",
    city: "any_city",
    email: "any_email@gmail.com",
    phone: "any_phone_number",
    meeting_day: "segunda-feira",
    meeting_frequency: "semanal",
    about: "any_about",
    address: {
      zip_code: "any_zip_code",
      street_name: "any_street_name",
      street_number: "any_street_number",
      neighborhood: "any_neighborhood",
    },
  };

  defaultData.slug = `any-lodge-name-${defaultData.id}`;
  const lodgeData = { ...defaultData, ...options };
  const result = await fetch(`${process.env.LOCALHOST_URL}/api/lodges`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.API_KEY}`,
    },
    body: JSON.stringify(lodgeData),
  });

  const data = await result.json();

  if (!result.ok) {
    throw new Error(
      `createLodgeAPI failed ${result.status}: ${JSON.stringify(data)}`,
    );
  }

  return data;
}

export async function createEventAPI(options = {}) {
  const defaultData = {
    id: Math.floor(Math.random() * 900000),
    title: "Event to Update",
    description: "This event will be updated.",
    event_date: new Date(new Date().getTime() + 48 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    event_time: "18:00:00",
    location: "Test Location",
    type: "institutional",
    status: "upcoming",
  };

  const eventData = { ...defaultData, ...options };
  const result = await fetch(`${process.env.LOCALHOST_URL}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.API_KEY}`,
    },
    body: JSON.stringify(eventData),
  });

  const data = await result.json();

  if (!result.ok) {
    throw new Error(
      `createEventAPI failed ${result.status}: ${JSON.stringify(data)}`,
    );
  }

  return data;
}

export async function createMemberLodgeAPI(options = {}) {
  const defaultData = {
    member_id: Math.floor(Math.random() * 900000).toString(),
    lodge_id: Math.floor(Math.random() * 900000),
    is_primary: false,
    position: null,
    joined_at: "2024-01-01",
    left_at: null,
  };

  const memberLodgeData = { ...defaultData, ...options };
  const result = await fetch(`${process.env.LOCALHOST_URL}/api/member-lodges`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.API_KEY}`,
    },
    body: JSON.stringify(memberLodgeData),
  });

  const data = await result.json();

  if (!result.ok) {
    throw new Error(
      `createMemberLodgeAPI failed ${result.status}: ${JSON.stringify(data)}`,
    );
  }

  return data;
}
