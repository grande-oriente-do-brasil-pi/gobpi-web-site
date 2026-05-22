import { NextResponse } from "next/server";
import eventsService from "src/services/events";
import { updateEventsSchema } from "src/lib/schemas/events.js";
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
  const event = await eventsService.getEvent(id);
  if (!event)
    return NextResponse.json(
      { error: "Evento não encontrado" },
      { status: 404 },
    );

  return NextResponse.json(event);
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

  const parsed = updateEventsSchema.safeParse(body);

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
    const result = await eventsService.updateEvent(id, parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    if (err.message === "Evento não encontrado") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAuthorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    await eventsService.deleteEvent(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    if (err.message === "Evento não encontrado") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
