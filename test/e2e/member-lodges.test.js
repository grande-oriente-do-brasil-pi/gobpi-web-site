import {
  truncateTables,
  createLodgeAPI,
  createMemberAPI,
  createMemberLodgeAPI,
} from "../utils.js";

describe("Member Lodges Route", () => {
  const memberLodgesURL = `${process.env.LOCALHOST_URL}/api/member-lodges`;

  beforeAll(async () => {
    await truncateTables("member_lodges");
  });

  describe("POST /api/member-lodges", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(memberLodgesURL, { method: "POST" });
      expect(response.status).toBe(401);
    });

    it("should return 400 if body is not valid JSON", async () => {
      const response = await fetch(memberLodgesURL, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        body: "invalid-json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 if body is missing required fields", async () => {
      const response = await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({}),
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 if member or lodge does not exist", async () => {
      const response = await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          member_id: "999999",
          lodge_id: 999999,
          is_primary: true,
          position: "Venerável Mestre",
          joined_at: "2024-01-01",
          left_at: null,
        }),
      });
      const jsonResponse = await response.json();
      expect(response.status).toBe(404);
      expect(jsonResponse).toEqual({
        error: "Membro não cadastrado previamente",
      });
    });

    it("should return 409 if member is already associated with the lodge", async () => {
      const memberId = Math.floor(Math.random() * 900000).toString();
      const lodgeId = Math.floor(Math.random() * 900000);
      const memberLodgeData = {
        member_id: memberId,
        lodge_id: lodgeId,
        is_primary: true,
        position: "Venerável Mestre",
        joined_at: "2024-01-01",
        left_at: null,
      };
      await createMemberAPI({ id: memberId });
      await createLodgeAPI({ id: lodgeId });

      await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify(memberLodgeData),
      });

      const response = await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify(memberLodgeData),
      });

      const jsonResponse = await response.json();

      expect(response.status).toBe(409);
      expect(jsonResponse).toEqual({
        error: "Membro já cadastrado",
      });
    });

    it("should create a member lodge association if authorized", async () => {
      const memberId = Math.floor(Math.random() * 900000).toString();
      const lodgeId = Math.floor(Math.random() * 900000);
      await createMemberAPI({ id: memberId });
      await createLodgeAPI({ id: lodgeId });

      const response = await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          member_id: memberId,
          lodge_id: lodgeId,
          is_primary: true,
          position: "Venerável Mestre",
          joined_at: "2024-01-01",
          left_at: null,
        }),
      });

      const jsonResponse = await response.json();

      expect(response.status).toBe(201);
      expect(jsonResponse).toMatchObject({
        member_id: memberId,
        lodge_id: lodgeId,
        is_primary: true,
        position: "Venerável Mestre",
        joined_at: "2024-01-01",
        left_at: null,
      });
    });
  });

  describe("GET /api/member-lodges", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(memberLodgesURL);
      expect(response.status).toBe(401);
    });

    it("should return member lodges with filters if authorized", async () => {
      const memberId = Math.floor(Math.random() * 900000).toString();
      const lodgeId = Math.floor(Math.random() * 900000);
      await createMemberAPI({ id: memberId });
      await createLodgeAPI({ id: lodgeId });

      await fetch(memberLodgesURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          member_id: memberId,
          lodge_id: lodgeId,
          is_primary: true,
          position: "Venerável Mestre",
          joined_at: "2024-01-01",
          left_at: null,
        }),
      });

      const response = await fetch(
        `${memberLodgesURL}?member_id=${memberId}&lodge_id=${lodgeId}`,
        {
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );

      const jsonResponse = await response.json();

      expect(response.status).toBe(200);
      expect(jsonResponse[0]).toHaveProperty("member_id", memberId);
      expect(jsonResponse[0]).toHaveProperty("lodge_id", lodgeId);
      expect(jsonResponse[0]).toHaveProperty("is_primary", true);
      expect(jsonResponse[0]).toHaveProperty("position", "Venerável Mestre");
      expect(jsonResponse[0]).toHaveProperty("joined_at", "2024-01-01");
      expect(jsonResponse[0]).toHaveProperty("left_at", null);
    });

    it("should return member lodges if authorized", async () => {
      const response = await fetch(memberLodgesURL, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("PUT /api/member-lodges/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${memberLodgesURL}/1`, { method: "PUT" });
      expect(response.status).toBe(401);
    });

    it("should return 404 if member lodge association does not exist", async () => {
      const response = await fetch(
        `${memberLodgesURL}/999999?lodge_id=999999`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_KEY}`,
          },
          body: JSON.stringify({
            is_primary: false,
            position: "Secretário",
            left_at: "2024-02-01",
          }),
        },
      );
      const jsonResponse = await response.json();
      expect(response.status).toBe(404);
      expect(jsonResponse).toEqual({
        error: "Membro da loja não encontrado",
      });
    });

    it("should update member lodge association if authorized", async () => {
      const memberId = Math.floor(Math.random() * 900000).toString();
      const lodgeId = Math.floor(Math.random() * 900000);
      await createMemberAPI({ id: memberId });
      await createLodgeAPI({ id: lodgeId });
      await createMemberLodgeAPI({
        member_id: memberId,
        lodge_id: lodgeId,
      });

      const response = await fetch(
        `${memberLodgesURL}/${memberId}?lodge_id=${lodgeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_KEY}`,
          },
          body: JSON.stringify({
            is_primary: true,
            position: "Secretário",
            left_at: "2024-02-01",
          }),
        },
      );

      const jsonResponse = await response.json();

      expect(response.status).toBe(200);
      expect(jsonResponse).toEqual({ success: true });

      const getResponse = await fetch(
        `${memberLodgesURL}?member_id=${memberId}&lodge_id=${lodgeId}`,
        {
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );

      const getData = await getResponse.json();

      expect(getResponse.status).toBe(200);
      expect(getData[0]).toHaveProperty("is_primary", true);
      expect(getData[0]).toHaveProperty("position", "Secretário");
      expect(getData[0]).toHaveProperty("left_at", "2024-02-01");
    });
  });

  describe("DELETE /api/member-lodges/:id", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${memberLodgesURL}/1?lodge_id=1`, {
        method: "DELETE",
      });
      expect(response.status).toBe(401);
    });

    it("should return 404 if member lodge association does not exist", async () => {
      const response = await fetch(
        `${memberLodgesURL}/999999?lodge_id=999999`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );
      const jsonResponse = await response.json();
      expect(response.status).toBe(404);
      expect(jsonResponse).toEqual({
        error: "Membro da loja não encontrado",
      });
    });

    it("should delete member lodge association if authorized", async () => {
      const memberId = Math.floor(Math.random() * 900000).toString();
      const lodgeId = Math.floor(Math.random() * 900000);
      await createMemberAPI({ id: memberId });
      await createLodgeAPI({ id: lodgeId });
      await createMemberLodgeAPI({
        member_id: memberId,
        lodge_id: lodgeId,
      });

      const response = await fetch(
        `${memberLodgesURL}/${memberId}?lodge_id=${lodgeId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );

      const jsonResponse = await response.json();

      expect(response.status).toBe(200);
      expect(jsonResponse).toEqual({ success: true });

      const getResponse = await fetch(
        `${memberLodgesURL}?member_id=${memberId}&lodge_id=${lodgeId}`,
        {
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );

      const getData = await getResponse.json();

      expect(getResponse.status).toBe(200);
      expect(getData.length).toBe(0);
    });
  });
});
