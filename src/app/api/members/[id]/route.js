import { NextResponse } from "next/server";
import { membersRepository } from "infra/repository";

const SECRET = process.env.NEXTAUTH_SECRET;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const member = await membersRepository.findById(id);
  if (!member)
    return NextResponse.json(
      { error: "Membro não encontrado" },
      { status: 404 },
    );

  return NextResponse.json(member);
}

export async function PUT(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    name,
    degree,
    status,
    telephone_number,
    email,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    title,
    obs,
  } = body;
  if (!name || !degree)
    return NextResponse.json(
      { error: "name e degree são obrigatórios" },
      { status: 400 },
    );

  try {
    await membersRepository.update(id, {
      name,
      degree,
      status,
      telephone_number,
      email,
      initiation_date,
      elevation_date,
      exaltation_date,
      installation_date,
      title,
      obs,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
