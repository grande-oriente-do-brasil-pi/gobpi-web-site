import { truncateTables, createMember, createLodge } from "test/utils";
import { memberLodgesRepository } from "infra/repository";

beforeAll(async () => {
  await truncateTables("member_lodges, members, lodges");
});

describe("Member Lodges Repository", () => {
  it("should create a member lodge association", async () => {
    const member = await createMember();
    const lodge = await createLodge();

    const memberLodge = await memberLodgesRepository.create({
      member_id: member.id,
      lodge_id: lodge.id,
      is_primary: true,
      position: "Venerável Mestre",
      joined_at: "2024-01-01",
      left_at: null,
    });

    expect(memberLodge).toMatchObject({
      member_id: member.id,
      lodge_id: lodge.id,
      is_primary: true,
      position: "Venerável Mestre",
      joined_at: new Date("2024-01-01T03:00:00.000Z"),
      left_at: null,
    });
  });

  it("should find lodge members", async () => {
    const lodge = await createLodge();

    for (let i = 0; i < 3; i++) {
      const member = await createMember({
        id: 1000 + i,
        name: `Member ${i}`,
      });
      await memberLodgesRepository.create({
        member_id: member.id,
        lodge_id: lodge.id,
        is_primary: true,
        position: null,
        joined_at: "2024-01-01",
        left_at: null,
      });
    }

    const members = await memberLodgesRepository.findLodgeMembers(lodge.id);
    expect(members.length).toEqual(3);
    expect(members).toMatchObject([
      {
        name: "Member 0",
      },
      {
        name: "Member 1",
      },
      {
        name: "Member 2",
      },
    ]);
  });

  it("should find members with filter", async () => {
    const lodge = await createLodge();

    for (let i = 0; i < 3; i++) {
      const member = await createMember({
        id: 2000 + i,
        name: `Member ${i}`,
      });
      await memberLodgesRepository.create({
        member_id: member.id,
        lodge_id: lodge.id,
        is_primary: i % 2 === 0 ? true : false,
        position: null,
        joined_at: "2024-01-01",
        left_at: null,
      });
    }

    const members = await memberLodgesRepository.findMembers({
      lodge_id: lodge.id,
      is_primary: true,
    });
    expect(members.length).toEqual(2);
    expect(members).toMatchObject([
      {
        member_id: "2000",
        lodge_id: lodge.id,
        is_primary: true,
      },
      {
        member_id: "2002",
        lodge_id: lodge.id,
        is_primary: true,
      },
    ]);
  });

  it("should find directory members", async () => {
    const lodge = await createLodge();

    for (let i = 0; i < 3; i++) {
      const member = await createMember({
        name: `Member ${i}`,
      });
      await memberLodgesRepository.create({
        member_id: member.id,
        lodge_id: lodge.id,
        is_primary: true,
        position: `Venerável Mestre ${i}`,
        joined_at: "2024-01-01",
        left_at: null,
      });
    }

    const members = await memberLodgesRepository.findLodgeMembers(lodge.id);
    expect(members.length).toEqual(3);
    expect(members).toMatchObject([
      {
        name: "Member 0",
        position: "Venerável Mestre 0",
      },
      {
        name: "Member 1",
        position: "Venerável Mestre 1",
      },
      {
        name: "Member 2",
        position: "Venerável Mestre 2",
      },
    ]);
  });

  it("should find estadual deputies", async () => {
    for (let i = 0; i < 3; i++) {
      const lodge = await createLodge({
        name: `Lodge ${i}`,
      });
      const member = await createMember({
        name: `Member ${i}`,
      });
      await memberLodgesRepository.create({
        member_id: member.id,
        lodge_id: lodge.id,
        is_primary: true,
        position: "Deputado Estadual",
        joined_at: "2024-01-01",
        left_at: null,
      });
    }

    const members = await memberLodgesRepository.findAllEstadualDeputies();
    expect(members.length).toEqual(3);
    expect(members).toMatchObject([
      {
        name: "Member 0",
        position: "Deputado Estadual",
        lodge_name: "Lodge 0",
        lodge_id: expect.any(Number),
      },
      {
        name: "Member 1",
        position: "Deputado Estadual",
        lodge_name: "Lodge 1",
        lodge_id: expect.any(Number),
      },
      {
        name: "Member 2",
        position: "Deputado Estadual",
        lodge_name: "Lodge 2",
        lodge_id: expect.any(Number),
      },
    ]);
  });

  it("should update a member lodge association", async () => {
    const member = await createMember();
    const lodge = await createLodge();

    await memberLodgesRepository.create({
      member_id: member.id,
      lodge_id: lodge.id,
      is_primary: true,
      position: "Venerável Mestre",
      joined_at: "2024-01-01",
      left_at: null,
    });

    const updatedMemberLodge = await memberLodgesRepository.update(
      member.id,
      lodge.id,
      {
        position: "Tesoureiro",
      },
    );

    expect(updatedMemberLodge).toMatchObject({
      member_id: member.id,
      lodge_id: lodge.id,
      is_primary: true,
      position: "Tesoureiro",
      joined_at: new Date("2024-01-01T03:00:00.000Z"),
      left_at: null,
    });
  });

  it("should delete a member lodge association", async () => {
    const member = await createMember();
    const lodge = await createLodge();

    await memberLodgesRepository.create({
      member_id: member.id,
      lodge_id: lodge.id,
      is_primary: true,
      position: "Tesoureiro",
      joined_at: "2024-01-01",
      left_at: null,
    });

    await memberLodgesRepository.deleteMemberLodge(member.id, lodge.id);

    const members = await memberLodgesRepository.findLodgeMembers(lodge.id);
    expect(members.length).toEqual(0);
  });
});
