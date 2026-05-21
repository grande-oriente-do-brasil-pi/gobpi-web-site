import { truncateTables, createLodgeAPI } from "../utils.js";

describe.only("Lodges Route", () => {
  const lodgesURL = `${process.env.LOCALHOST_URL}/api/lodges`;

  beforeAll(async () => {
    await truncateTables("lodges");
  });

  describe("GET /api/lodges", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(lodgesURL);
      expect(response.status).toBe(401);
    });

    it("should return an empty list of lodges if authorized and there is no lodge", async () => {
      const response = await fetch(lodgesURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });

    it("should return list of lodges if authorized", async () => {
      await createLodgeAPI({
        name: "Lodge Test",
      });

      const response = await fetch(lodgesURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(1);
      expect(data[0].name).toBe("Lodge Test");
    });
  });

  describe("POST /api/lodges", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(lodgesURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Lodge Test" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 if JSON is invalid", async () => {
      const response = await fetch(lodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: "invalid json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 if data is invalid", async () => {
      const response = await fetch(lodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          id: "invalid",
          name: "",
          rite: "invalid",
          email: "invalid",
          status: "invalid",
          founding_date: "invalid",
          region: "invalid",
          state: "invalid",
          meeting_day: "invalid",
          meeting_frequency: "invalid",
        }),
      });
      const jsonResponse = await response.json();
      expect(response.status).toBe(400);
      expect(jsonResponse.errors.length).toBe(11);
      expect(jsonResponse).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({
            key: "id",
            message: "ID é obrigatório e numérico",
          }),
          expect.objectContaining({
            key: "name",
            message: "Nome é obrigatório",
          }),
          expect.objectContaining({
            key: "cnpj",
            message: "CNPJ é obrigatório",
          }),
          expect.objectContaining({
            key: "email",
            message: "E-mail inválido",
          }),
          expect.objectContaining({
            key: "rite",
            message:
              "Rito é obrigatório. Use: Rito de York, Rito Moderno, Rito Brasileiro, Rito Escocês Antigo e Aceito, Rito Escocês Retificado, Rito Adonhiramita ou Rito Schröder",
          }),
          expect.objectContaining({
            key: "status",
            message: "Status inválido. Use: active, inactive ou suspended",
          }),
          expect.objectContaining({
            key: "founding_date",
            message: "Data de fundação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "region",
            message: "Região inválida. Use: capital, sul ou norte",
          }),
          expect.objectContaining({
            key: "state",
            message: "Estado deve ter no máximo 2 caracteres",
          }),
          expect.objectContaining({
            key: "meeting_day",
            message:
              "Dia da reunião inválido. Use: segunda-feira, terça-feira, quarta-feira, quinta-feira, sexta-feira ou sábado",
          }),
          expect.objectContaining({
            key: "meeting_frequency",
            message:
              "Frequência da reunião inválido. Use: semanal, quinzenal ou mensal",
          }),
        ]),
      });
    });

    it("should create a lodge if data is valid", async () => {
      const response = await fetch(lodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          id: Math.floor(Math.random() * (1000 - 1) + 1),
          name: "Lodge Test",
          cnpj: "12.345.678/0001-90",
          rite: "Rito de York",
          email: "lodge@test.com",
        }),
      });
      expect(response.status).toBe(201);
    });
  });

  describe("GET /api/lodges/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${lodgesURL}/1`);
      expect(response.status).toBe(401);
    });

    it("should return 404 if lodge not found", async () => {
      const response = await fetch(`${lodgesURL}/9999`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(404);
    });

    it("should return lodge data if authorized and lodge exists", async () => {
      const lodgeId = Math.floor(Math.random() * 900000);
      const createResponse = await createLodgeAPI({
        id: lodgeId,
      });

      const response = await fetch(`${lodgesURL}/${lodgeId}`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.id).toBe(lodgeId);
    });
  });

  describe("PUT /api/lodges/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${lodgesURL}/1`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Updated Lodge Name" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 404 if lodge not found", async () => {
      const response = await fetch(`${lodgesURL}/9999`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({ name: "Updated Lodge Name" }),
      });
      expect(response.status).toBe(404);
    });

    it("should return 400 if JSON is invalid", async () => {
      const lodgeId = Math.floor(Math.random() * 900000);
      await createLodgeAPI({ id: lodgeId });

      const response = await fetch(`${lodgesURL}/${lodgeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: "invalid json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 if data is invalid", async () => {
      const lodgeId = Math.floor(Math.random() * 900000);
      await createLodgeAPI({ id: lodgeId });

      const response = await fetch(`${lodgesURL}/${lodgeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "",
          email: "invalid",
          rite: "invalid",
          status: "invalid",
          founding_date: "invalid",
          region: "invalid",
          state: "invalid",
          meeting_day: "invalid",
          meeting_frequency: "invalid",
        }),
      });
      const jsonResponse = await response.json();
      expect(response.status).toBe(400);
      expect(jsonResponse.errors.length).toBe(9);
    });
  });
});
