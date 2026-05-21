import { NextResponse } from "next/server";
import lodgeService from "src/services/lodges";
import { createLodgeSchema } from "src/lib/schemas/lodges.js";
import { z } from "zod";

const SECRET = process.env.API_KEY;

function isAuthorized(request) {
  if (!SECRET) return false;
  return request.headers.get("authorization") === `Bearer ${SECRET}`;
}

export async function GET(request) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lodges = await lodgeService.getAllLodges();
  return NextResponse.json(lodges);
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

  body.slug = `${body.name.toLowerCase().replace(/\s+/g, "-")}-${body.id}`;

  const parsed = createLodgeSchema.safeParse(body);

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
    await lodgeService.createLodge(parsed.data);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    if (err.code === "23505")
      return NextResponse.json(
        { error: "Lodge já cadastrado" },
        { status: 409 },
      );
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
