import { gobPositionsRepository } from "infra/repository";
import { truncateTables, createLodge, createMember } from "test/utils";

describe("Gob Positions Repository", () => {
  let lodge;
  let member;

  beforeAll(async () => {
    await truncateTables("gob_positions, members, lodges");
    lodge = await createLodge({ id: 1234 });
    member = await createMember({ id: 1234, lodge_id: lodge.id });
  });

  it("should return an empty list if member does not hold any position", async () => {
    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toEqual([]);
  });

  it("should return gob position if member holds a position", async () => {
    await gobPositionsRepository.create(member.id, "Grão-Mestre");

    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toEqual(["Grão-Mestre"]);
  });

  it("should allow a member to hold more than one position", async () => {
    await gobPositionsRepository.create(member.id, "Secretário - Finanças");

    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toHaveLength(2);
    expect(positions).toEqual(
      expect.arrayContaining(["Grão-Mestre", "Secretário - Finanças"]),
    );
  });

  it("should replace the member's positions with setPositions", async () => {
    await gobPositionsRepository.setPositions(member.id, [
      "Secretário - Finanças",
      "Secretário - Planejamento",
    ]);

    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toHaveLength(2);
    expect(positions).toEqual(
      expect.arrayContaining([
        "Secretário - Finanças",
        "Secretário - Planejamento",
      ]),
    );
  });

  it("should delete a single position when given", async () => {
    await gobPositionsRepository.deletePosition(
      member.id,
      "Secretário - Planejamento",
    );

    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toEqual(["Secretário - Finanças"]);
  });

  it("should delete all positions of the member", async () => {
    await gobPositionsRepository.deletePosition(member.id);

    const positions = await gobPositionsRepository.getGobPositions(member.id);
    expect(positions).toEqual([]);
  });
});
