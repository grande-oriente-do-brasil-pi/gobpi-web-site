import database from "infra/database";
import { randomBytes, scrypt } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function create({ name, email, password, cpf }) {
  const id = randomBytes(16).toString("hex");
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  const passwordHash = `scrypt:${salt}:${hash.toString("hex")}`;

  return database.query({
    text: `
        INSERT INTO customers (id, name, email, password_hash, document_number, document_type)
        VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, document_number
      `,
    values: [id, name, email, passwordHash, cpf, "CPF"],
  });
}

function findByEmail(email) {
  return database.query({
    text: "SELECT * FROM customers WHERE email = $1",
    values: [email],
  });
}

function findByDocumentNumber(document_number) {
  return database.query({
    text: "SELECT * FROM customers WHERE document_number = $1",
    values: [document_number],
  });
}

export default {
  create,
  findByEmail,
  findByDocumentNumber,
};
