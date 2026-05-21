import { NextResponse } from "next/server";
import exGreatMasterService from "src/services/ex-great-masters";
import { createExGreatMasterSchema } from "src/lib/schemas/ex-great-masters.js";
import { z } from "zod";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const members = await exGreatMasterService.getAllExGreatMasters();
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

  const parsed = createExGreatMasterSchema.safeParse(body);

  if (!parsed.success) {
    const parsedError = z.treeifyError(parsed.error);
    const a = Object.keys(parsedError);
    console.log(a);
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
    await exGreatMasterService.createExGreatMaster(parsed.data);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    if (err.code === "23505")
      return NextResponse.json(
        { error: "Ex-Grão Mestre já cadastrado" },
        { status: 409 },
      );
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
