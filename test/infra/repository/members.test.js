import { membersRepository } from "infra/repository";
import {
  truncateTables,
  createLodge,
  createMemberLodge,
  createMember,
} from "test/utils";

describe("Members Repository", () => {
  beforeAll(async () => {
    await truncateTables("members");
  });

  const memberData = {
    id: "1234",
    name: "Test Member",
    degree: "Aprendiz Maçom",
    status: "active",
    telephone_number: "any_phone_number",
    email: "test.member@example.com",
    password: "hashed_password",
    initiation_date: "2024-01-01 03:00:00",
    elevation_date: "2024-01-01 03:00:00",
    exaltation_date: "2024-01-01 03:00:00",
    installation_date: "2024-01-01 03:00:00",
    title: null,
    obs: null,
  };

  it("should create a member", async () => {
    const createdMember = await membersRepository.create(memberData);
    expect(createdMember).toMatchObject(memberData);
  });

  it("should find a member by id if it exists", async () => {
    const retrievedMember = await membersRepository.findById("1234");
    expect(retrievedMember.id).toBe(memberData.id);
    expect(retrievedMember.name).toBe(memberData.name);
    expect(retrievedMember.degree).toBe(memberData.degree);
    expect(retrievedMember.status).toBe(memberData.status);
    expect(retrievedMember.password).toBe(memberData.password);
  });

  it("should return all member fields except password", async () => {
    const retrievedMember = await membersRepository.findByIdFull("1234");
    const { password, ...memberDataWithoutPassword } = memberData;
    expect(retrievedMember).toMatchObject(memberDataWithoutPassword);
    expect(retrievedMember).not.toHaveProperty("password");
  });

  it("should return null if a member by id does not exist", async () => {
    const retrievedMember = await membersRepository.findById("9999");
    expect(retrievedMember).toBeNull();
  });

  it("should return null if a member by id does not exist when fetching full data", async () => {
    const retrievedMember = await membersRepository.findByIdFull("9999");
    expect(retrievedMember).toBeNull();
  });

  it("should return lodges of a member", async () => {
    const lodgeOne = await createLodge();
    const lodgeTwo = await createLodge();
    await createMemberLodge({
      member_id: "1234",
      lodge_id: lodgeOne.id,
      is_primary: true,
      position: "Venerável Mestre",
      joined_at: "2024-01-01 03:00:00",
      left_at: null,
    });
    await createMemberLodge({
      member_id: "1234",
      lodge_id: lodgeTwo.id,
      is_primary: false,
      position: null,
      joined_at: "2024-01-01 03:00:00",
      left_at: null,
    });
    const memberLodges = await membersRepository.getMemberLodges("1234");
    expect(Array.isArray(memberLodges)).toBe(true);
    expect(memberLodges.length).toBeGreaterThan(0);
  });

  it("should return count of active members", async () => {
    const count = await membersRepository.countActive();
    expect(typeof count).toBe("number");
    expect(count).toBeGreaterThanOrEqual(1);
  });

  it("should return all members with their lodges and gob position", async () => {
    const members = await membersRepository.getAll();
    expect(Array.isArray(members)).toBe(true);
    expect(members.length).toBeGreaterThanOrEqual(1);
    const member = members.find((m) => m.id === "1234");
    expect(member).toBeDefined();
    expect(member).toHaveProperty("lodges");
    expect(Array.isArray(member.lodges)).toBe(true);
    expect(member).toHaveProperty("gob_position");
  });

  it("should update a member", async () => {
    const updatedData = {
      name: "Updated Name",
      degree: "Companheiro Maçom",
      telephone_number: "updated_phone_number",
      email: "updated.member@example.com",
      initiation_date: "2024-02-01 03:00:00",
      elevation_date: "2024-02-01 03:00:00",
      exaltation_date: "2024-02-01 03:00:00",
      installation_date: "2024-02-01 03:00:00",
      title: "Updated Title",
      obs: "Updated Obs",
    };
    const updatedMember = await membersRepository.update("1234", updatedData);
    expect(updatedMember).toMatchObject({ id: "1234", ...updatedData });
  });

  it("should update a member's password", async () => {
    const newPasswordHash = "new_hashed_password";
    await membersRepository.updatePassword("1234", newPasswordHash, false);
    const retrievedMember = await membersRepository.findById("1234");
    expect(retrievedMember.password).toBe(newPasswordHash);
    expect(retrievedMember.must_change_password).toBe(false);
  });

  it("should set member's lodges", async () => {
    const lodgeOne = await createLodge();
    const lodgeTwo = await createLodge();
    const member = await createMember();
    const memberLodges = [
      { lodge_id: lodgeOne.id, is_primary: true, position: "Venerável Mestre" },
      { lodge_id: lodgeTwo.id, is_primary: false, position: null },
    ];
    await membersRepository.setMemberLodges(member.id, memberLodges);
    const retrievedLodges = await membersRepository.getMemberLodges(member.id);

    expect(retrievedLodges.length).toBe(2);
    expect(retrievedLodges[0].id).toBe(lodgeOne.id);
    expect(retrievedLodges[0].is_primary).toBe(true);
    expect(retrievedLodges[0].position).toBe("Venerável Mestre");
    expect(retrievedLodges[1].id).toBe(lodgeTwo.id);
    expect(retrievedLodges[1].is_primary).toBe(false);
    expect(retrievedLodges[1].position).toBeNull();
  });
});
