import { dropDatabase } from "../../utils.js";

beforeAll(async () => {
  await dropDatabase();
});

describe("Migrations route", () => {
  const migrationURL = `${process.env.LOCALHOST_URL}/api/migrations`;
  describe("GET /migrations", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(migrationURL);
      expect(response.status).toBe(401);
    });

    it("should return pending migrations if authorized", async () => {
      const response = await fetch(migrationURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("POST /migrations", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(migrationURL, { method: "POST" });
      expect(response.status).toBe(401);
    });

    it("should apply pending migrations if authorized", async () => {
      const response = await fetch(migrationURL, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });
});
