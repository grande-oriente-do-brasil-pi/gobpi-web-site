import { truncateTables } from "../utils.js";

beforeAll(async () => {
  await truncateTables("ex_great_masters");
});

describe("Ex Great Masters route", () => {
  const exGreatMastersURL = `${process.env.LOCALHOST_URL}/api/ex-great-masters`;

  beforeAll(async () => {
    await fetch(exGreatMastersURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.API_KEY}`,
      },
      body: JSON.stringify({
        name: "Test Ex Great Master",
        start_year: 2000,
        end_year: 2020,
        condition: "Eleito",
      }),
    });
  });

  describe("GET /api/ex-great-masters", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(exGreatMastersURL);
      expect(response.status).toBe(401);
    });

    it("should return list of ex great masters if authorized", async () => {
      const response = await fetch(exGreatMastersURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });
  });

  describe("POST /api/ex-great-masters", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(exGreatMastersURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Ex Great Master" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 if JSON is invalid", async () => {
      const response = await fetch(exGreatMastersURL, {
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
      const response = await fetch(exGreatMastersURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "",
          start_year: 1800,
          end_year: 3000,
          condition: "Invalid Condition",
        }),
      });
      expect(response.status).toBe(400);
    });

    it("should create a new ex great master if data is valid", async () => {
      const response = await fetch(exGreatMastersURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "Test Ex Great Master 2",
          start_year: 2000,
          end_year: 2020,
          condition: "Eleito",
        }),
      });
      expect(response.status).toBe(201);
    });

    it("should return error if ex great master data is duplicated", async () => {
      const response = await fetch(exGreatMastersURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "Test Ex Great Master 2",
          start_year: 2000,
          end_year: 2020,
          condition: "Eleito",
        }),
      });
      expect(response.status).toBe(409);
      const data = await response.json();
      expect(data).toHaveProperty("error", "Ex-Grão Mestre já cadastrado");
    });
  });

  describe("PUT /api/ex-great-masters/:id", () => {
    let exGreatMasterId;

    beforeAll(async () => {
      const response = await fetch(exGreatMastersURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      const data = await response.json();
      exGreatMasterId = data[0].id;
    });

    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${exGreatMastersURL}/${exGreatMasterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Updated Name" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 if JSON is invalid", async () => {
      const response = await fetch(`${exGreatMastersURL}/${exGreatMasterId}`, {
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
      const response = await fetch(`${exGreatMastersURL}/${exGreatMasterId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "",
          start_year: 1800,
          end_year: 3000,
          condition: "Invalid Condition",
        }),
      });
      expect(response.status).toBe(400);
    });

    it("should update the ex great master if data is valid", async () => {
      const response = await fetch(`${exGreatMastersURL}/${exGreatMasterId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          name: "Updated Ex Great Master",
          start_year: 2000,
          end_year: 2020,
          condition: "Eleito",
        }),
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toHaveProperty("success", true);
    });
  });
});
