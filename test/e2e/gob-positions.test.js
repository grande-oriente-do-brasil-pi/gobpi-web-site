import { truncateTables, createMemberAPI } from "../utils.js";

describe("Gob Positions route", () => {
  const gobPositionsURL = `${process.env.LOCALHOST_URL}/api/gob-positions`;

  beforeAll(async () => {
    await truncateTables("gob_positions,members");
  });

  describe("POST /api/gob-positions", () => {
    const memberId = Math.floor(Math.random() * 900000).toString();

    beforeAll(async () => {
      await createMemberAPI({
        id: memberId,
      });
    });

    it("should return 401 if not authorized", async () => {
      const response = await fetch(gobPositionsURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: 1, position: "Test Position" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 if JSON is invalid", async () => {
      const response = await fetch(gobPositionsURL, {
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
      const response = await fetch(gobPositionsURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({ member_id: memberId, position: 123 }),
      });
      expect(response.status).toBe(400);
    });

    it("should create a new gob position if authorized", async () => {
      const response = await fetch(gobPositionsURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          member_id: memberId,
          position: "Grão-Mestre Estadual",
        }),
      });
      const data = await response.json();
      expect(response.status).toBe(201);
      expect(data).toHaveProperty("success", true);
    });
  });

  describe("GET /api/gob-positions/:id", () => {
    const memberId = Math.floor(Math.random() * 900000).toString();

    beforeAll(async () => {
      await createMemberAPI({
        id: memberId,
      });

      await fetch(gobPositionsURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          member_id: memberId,
          position: "Grão-Mestre Estadual Adjunto",
        }),
      });
    });

    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${gobPositionsURL}/${memberId}`);
      expect(response.status).toBe(401);
    });

    it("should return null if not found", async () => {
      const response = await fetch(`${gobPositionsURL}/any_id`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toBeNull();
    });

    it("should return the gob position if authorized and exists", async () => {
      const response = await fetch(`${gobPositionsURL}/${memberId}`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      console.log(data);
      expect(data).toBe("Grão-Mestre Estadual Adjunto");
    });
  });
});
