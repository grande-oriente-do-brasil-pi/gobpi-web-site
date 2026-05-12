import { createHmac } from "node:crypto";
import bcrypt from "bcryptjs";

function applyPepper(password) {
  const pepper = process.env.PASSWORD_PEPPER;
  if (!pepper) throw new Error("PASSWORD_PEPPER não configurado.");
  return createHmac("sha256", pepper).update(password).digest("hex");
}

export async function hashPassword(password) {
  return bcrypt.hash(applyPepper(password), 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(applyPepper(password), hash);
}
