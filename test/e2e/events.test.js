import { truncateTables, createEventAPI } from "../utils.js";

describe("Events Route", () => {
  const eventsURL = `${process.env.LOCALHOST_URL}/api/events`;

  beforeAll(async () => {
    await truncateTables("agenda");
  });

  describe("POST /api/events", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(eventsURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Test Event",
          description: "This is a test event.",
          event_date: "2024-12-31T18:00:00.000Z",
          event_time: "18:00:00",
          location: "Test Location",
          type: "general",
          status: "upcoming",
        }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid JSON", async () => {
      const response = await fetch(eventsURL, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        body: "invalid json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 for missing required fields", async () => {
      const response = await fetch(eventsURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: "This is a test event without a title.",
          event_date: "2024-12-31T18:00:00.000Z",
          event_time: "18:00:00",
          location: "Test Location",
          type: "general",
          status: "anything",
        }),
      });
      const jsonResponse = await response.json();
      expect(jsonResponse.errors.length).toBe(4);
      expect(jsonResponse).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({
            key: "title",
            message: "Título é obrigatório",
          }),
          expect.objectContaining({
            key: "event_date",
            message: "Data do evento inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "type",
            message: "Tipo é obrigatório. Use: visit ou institutional",
          }),
          expect.objectContaining({
            key: "status",
            message: "Status é obrigatório. Use: upcoming ou done",
          }),
        ]),
      });
      expect(response.status).toBe(400);
    });

    it("should create an event with valid data", async () => {
      const response = await fetch(eventsURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Test Event",
          description: "This is a test event.",
          event_date: new Date(new Date().getTime() + 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10),
          event_time: "18:00:00",
          location: "Test Location",
          type: "institutional",
          status: "upcoming",
        }),
      });
      expect(response.status).toBe(201);
    });
  });

  describe("GET /api/events", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(eventsURL);
      expect(response.status).toBe(401);
    });

    it("should return events if authorized", async () => {
      const response = await fetch(eventsURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });

    it("should return events with filters", async () => {
      const response = await fetch(`${eventsURL}?status=upcoming`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("PUT /api/events/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${eventsURL}/1`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated Title" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 404 for non-existent event", async () => {
      const response = await fetch(`${eventsURL}/non-existent-id`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "Updated Title" }),
      });
      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid JSON", async () => {
      const response = await fetch(`${eventsURL}/1`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: "invalid json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 for invalid fields", async () => {
      const response = await fetch(`${eventsURL}/1`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ event_date: "invalid date" }),
      });
      const jsonResponse = await response.json();
      expect(jsonResponse.errors.length).toBe(1);
      expect(jsonResponse).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({
            key: "event_date",
            message: "Data do evento inválida. Use o formato AAAA-MM-DD",
          }),
        ]),
      });
      expect(response.status).toBe(400);
    });

    it("should update an event with valid data", async () => {
      const createdEvent = await createEventAPI({});
      const updateResponse = await fetch(`${eventsURL}/${createdEvent.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_time: "19:00:00",
          status: "done",
        }),
      });
      const updatedEvent = await updateResponse.json();
      expect(updateResponse.status).toBe(200);
      expect(updatedEvent).toHaveProperty("id", createdEvent.id);
      expect(updatedEvent).toHaveProperty("event_time", "19:00:00");
      expect(updatedEvent).toHaveProperty("status", "done");
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${eventsURL}/1`, {
        method: "DELETE",
      });
      expect(response.status).toBe(401);
    });

    it("should return 404 for non-existent event", async () => {
      const response = await fetch(`${eventsURL}/non-existent-id`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(404);
    });

    it("should delete an existing event", async () => {
      const createdEvent = await createEventAPI();
      const deleteResponse = await fetch(`${eventsURL}/${createdEvent.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(deleteResponse.status).toBe(200);

      const getResponse = await fetch(`${eventsURL}/${createdEvent.id}`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(getResponse.status).toBe(404);
    });
  });
});
