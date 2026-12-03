import { NextResponse } from "next/server";
import gobPositionsService from "src/services/gob-positions";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const positions = await gobPositionsService.getGobPositions(id);
  return NextResponse.json(positions);
}

export async function DELETE(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  // ?position=<cargo> remove só esse cargo; sem ele, remove todos do membro.
  const position = new URL(request.url).searchParams.get("position");

  try {
    await gobPositionsService.deleteGobPosition(id, position);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
