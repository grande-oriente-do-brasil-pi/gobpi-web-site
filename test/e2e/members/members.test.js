describe("Members Route", () => {
  describe("GET /api/members", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`);
      expect(response.status).toBe(401);
    });

    it("should return a list of members if authorized", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        headers: { Authorization: `Bearer ${process.env.API_KEY}` },
      });
      expect(response.status).toBe(200);
      const members = await response.json();
      expect(Array.isArray(members)).toBe(true);
    });
  });

  describe("POST /api/members", () => {
    let newMember;
    it("should return 401 if not authorized", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: "123", name: "Test Member", degree: "1" }),
      });
      expect(response.status).toBe(401);
    });

    it("should return 400 if JSON is invalid", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: "invalid json",
      });
      expect(response.status).toBe(400);
    });

    it("should return 400 if required fields are missing or bad format", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          email: "test",
          initiation_date: "invalid-date",
          elevation_date: "invalid-date",
          exaltation_date: "invalid-date",
          installation_date: "invalid-date",
          password: "123",
        }),
      });

      const jsonResponse = await response.json();

      expect(response.status).toBe(400);
      expect(jsonResponse.errors.length).toBe(9);
      expect(jsonResponse).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({ key: "id", message: "CIM é obrigatório" }),
          expect.objectContaining({
            key: "name",
            message: "Nome é obrigatório",
          }),
          expect.objectContaining({
            key: "degree",
            message:
              "Grau é obrigatório. Use: Aprendiz Maçom, Companheiro Maçom, Mestre Maçom ou Mestre Instalado",
          }),
          expect.objectContaining({
            key: "email",
            message: "E-mail inválido",
          }),
          expect.objectContaining({
            key: "initiation_date",
            message: "Data de iniciação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "elevation_date",
            message: "Data de elevação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "exaltation_date",
            message: "Data de exaltação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "installation_date",
            message: "Data de instalação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "password",
            message: "Senha deve ter no mínimo 6 caracteres",
          }),
        ]),
      });
    });

    it("should create a new member if authorized and all fields are valid", async () => {
      newMember = {
        id: `test-${Date.now()}`,
        name: "Test Member",
        degree: "Aprendiz Maçom",
      };
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify(newMember),
      });
      expect(response.status).toBe(201);
      const result = await response.json();
      expect(result.success).toBe(true);
    });

    it("should return 409 if CIM already exists", async () => {
      const response = await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify(newMember),
      });
      const jsonResponse = await response.json();
      expect(response.status).toBe(409);
      expect(jsonResponse).toEqual({ error: "CIM já cadastrado" });
    });
  });

  describe("GET /api/members/[id]", () => {
    it("should return 401 if not authorized", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/test-id`,
      );
      expect(response.status).toBe(401);
    });

    it("should return 404 if member not found", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/nonexistent-id`,
        {
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );
      expect(response.status).toBe(404);
    });

    it("should return member data if authorized and member exists", async () => {
      const memberId = `test-id-${Date.now()}`;
      await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          id: memberId,
          name: "Test Member",
          degree: "Aprendiz Maçom",
        }),
      });
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/${memberId}`,
        {
          headers: { Authorization: `Bearer ${process.env.API_KEY}` },
        },
      );
      expect(response.status).toBe(200);
      const member = await response.json();
      expect(member).toHaveProperty("id", memberId);
    });
  });

  describe("PUT /api/members/[id]", () => {
    const memberId = `test-id-${Date.now()}`;
    beforeAll(async () => {
      await fetch(`${process.env.LOCALHOST_URL}/api/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          id: memberId,
          name: "Test Member",
          degree: "Aprendiz Maçom",
        }),
      });
    });

    it("should return 401 if not authorized", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/${memberId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Updated Name",
            degree: "Mestre Maçom",
          }),
        },
      );
      expect(response.status).toBe(401);
    });

    it("should return 400 if json is invalid", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/${memberId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_KEY}`,
          },
          body: "invalid json",
        },
      );
      expect(response.status).toBe(400);
    });

    it("should return 400 if any fields have bad format", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/${memberId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_KEY}`,
          },
          body: JSON.stringify({
            email: "test",
            initiation_date: "invalid-date",
            elevation_date: "invalid-date",
            exaltation_date: "invalid-date",
            installation_date: "invalid-date",
            password: "123",
          }),
        },
      );

      const jsonResponse = await response.json();

      expect(response.status).toBe(400);
      expect(jsonResponse.errors.length).toBe(6);
      expect(jsonResponse).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({
            key: "email",
            message: "E-mail inválido",
          }),
          expect.objectContaining({
            key: "initiation_date",
            message: "Data de iniciação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "elevation_date",
            message: "Data de elevação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "exaltation_date",
            message: "Data de exaltação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "installation_date",
            message: "Data de instalação inválida. Use o formato AAAA-MM-DD",
          }),
          expect.objectContaining({
            key: "password",
            message: "Senha deve ter no mínimo 6 caracteres",
          }),
        ]),
      });
    });

    it("should update member data if authorized and all fields are valid", async () => {
      const response = await fetch(
        `${process.env.LOCALHOST_URL}/api/members/${memberId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_KEY}`,
          },
          body: JSON.stringify({
            name: "Updated Name",
            degree: "Mestre Maçom",
          }),
        },
      );
      expect(response.status).toBe(200);
      const updatedMember = await response.json();
      expect(updatedMember).toHaveProperty("success", true);
    });
  });
});
