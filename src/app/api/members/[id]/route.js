import { NextResponse } from "next/server";
import memberService from "src/services/members";
import { updateMemberSchema } from "src/lib/schemas/members.js";
import { z } from "zod";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const member = await memberService.getMemberById(id);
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

  const parsed = updateMemberSchema.safeParse(body);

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
    await memberService.updateMember(id, parsed.data);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err.message === "Membro não encontrado") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
