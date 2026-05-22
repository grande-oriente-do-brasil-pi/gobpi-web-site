import { NextResponse } from "next/server";
import memberLodgesService from "src/services/member-lodges";
import { createMemberLodgesSchema } from "src/lib/schemas/member-lodges.js";
import { z } from "zod";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const members = await memberLodgesService.getMemberLodges({
    member_id: searchParams.get("member_id"),
    lodge_id: searchParams.get("lodge_id"),
    position: searchParams.get("position"),
    is_primary: searchParams.get("is_primary"),
    left_at: searchParams.get("left_at"),
    limit: searchParams.get("limit")
      ? Number(searchParams.get("limit"))
      : undefined,
    offset: searchParams.get("offset")
      ? Number(searchParams.get("offset"))
      : undefined,
  });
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

  const parsed = createMemberLodgesSchema.safeParse(body);

  if (!parsed.success) {
    const parsedError = z.treeifyError(parsed.error);

    return NextResponse.json(
      {
        errors: Object.keys(parsedError.properties).map((key) => ({
          key: key,
          message: parsedError.properties[key].errors[0],
        })),
      },
      { status: 400 },
    );
  }

  try {
    const result = await memberLodgesService.createMemberLodge(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err.code === "23505")
      return NextResponse.json(
        { error: "Membro já cadastrado" },
        { status: 409 },
      );
    if (
      ["Membro não cadastrado previamente", "Loja não encontrada"].includes(
        err.message,
      )
    )
      return NextResponse.json({ error: err.message }, { status: 404 });
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
