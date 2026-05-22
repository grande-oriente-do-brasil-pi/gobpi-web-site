import { NextResponse } from "next/server";
import eventsService from "src/services/events";
import { createEventsSchema } from "src/lib/schemas/events.js";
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
  const events = await eventsService.getEvents({
    status: searchParams.get("status"),
    type: searchParams.get("type"),
    event_date: searchParams.get("event_date"),
    limit: searchParams.get("limit")
      ? Number(searchParams.get("limit"))
      : undefined,
    offset: searchParams.get("offset")
      ? Number(searchParams.get("offset"))
      : undefined,
  });
  return NextResponse.json(events);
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

  const parsed = createEventsSchema.safeParse(body);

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
    const result = await eventsService.createEvent(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err.code === "23505")
      return NextResponse.json(
        { error: "Evento já cadastrado" },
        { status: 409 },
      );
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
