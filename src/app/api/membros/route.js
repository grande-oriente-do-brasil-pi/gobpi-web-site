import { NextResponse } from "next/server";
import { membersRepository } from "infra/repository";
import { hashPassword } from "@/lib/password";

const SECRET = process.env.NEXTAUTH_SECRET;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const members = await membersRepository.getAll();
  return NextResponse.json(members);
}

export async function POST(request) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    id,
    name,
    degree,
    status,
    telephone_number,
    email,
    password,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    title,
    obs,
  } = body;
  if (!id || !name || !degree)
    return NextResponse.json(
      { error: "id, name e degree são obrigatórios" },
      { status: 400 },
    );

  const hashedPassword = password ? await hashPassword(password) : null;

  try {
    await membersRepository.create({
      id,
      name,
      degree,
      status,
      telephone_number,
      email,
      password: hashedPassword,
      initiation_date,
      elevation_date,
      exaltation_date,
      installation_date,
      title,
      obs,
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    if (err.code === "23505")
      return NextResponse.json({ error: "CIM já cadastrado" }, { status: 409 });
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
