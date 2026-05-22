import { NextResponse } from "next/server";
import memberLodgesService from "src/services/member-lodges";
import { updateMemberLodgesSchema } from "src/lib/schemas/member-lodges.js";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function PUT(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const { searchParams } = new URL(request.url);

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateMemberLodgesSchema.safeParse(body);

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
    await memberLodgesService.updateMemberLodge(
      id,
      searchParams.get("lodge_id"),
      parsed.data,
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    if (
      ["Membro não cadastrado previamente", "Loja não encontrada"].includes(
        err.message,
      )
    )
      return NextResponse.json({ error: err.message }, { status: 404 });
    console.error(err);
    if (err.message === "Membro da loja não encontrado") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const { searchParams } = new URL(request.url);

  try {
    await memberLodgesService.deleteMemberLodge(
      id,
      searchParams.get("lodge_id"),
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    if (err.message === "Membro da loja não encontrado") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
