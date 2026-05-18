import { gobPositionsRepository } from "infra/repository";
import { truncateDatabase, createLodge, createMember } from "test/utils";

describe("Gob Positions Repository", () => {
  let lodge;
  let member;

  beforeAll(async () => {
    await truncateDatabase("gob_positions, members, lodges");
    lodge = await createLodge({ id: 1234 });
    member = await createMember({ id: 1234, lodge_id: lodge.id });
  });

  it("should return null for gob position if member does not hold any position", async () => {
    const gobPosition = await gobPositionsRepository.getGobPosition(member.id);
    expect(gobPosition).toBeNull();
  });

  it("should return gob position if member holds a position", async () => {
    await gobPositionsRepository.create(member.id, "Grão-Mestre");

    const gobPosition = await gobPositionsRepository.getGobPosition(member.id);
    expect(gobPosition).toBe("Grão-Mestre");
  });

  it("should delete gob position if member holds a position", async () => {
    await gobPositionsRepository.deletePosition(member.id);

    const gobPosition = await gobPositionsRepository.getGobPosition(member.id);
    expect(gobPosition).toBe(null);
  });
});
