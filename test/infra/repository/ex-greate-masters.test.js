import { truncateDatabase } from "../../utils";
import { exGreatMastersRepository } from "infra/repository";

describe("Ex Great Masters Repository", () => {
  beforeAll(async () => {
    await truncateDatabase("ex_great_masters");
  });

  it("should create and retrieve ex great masters", async () => {
    const exGreatMasterData = {
      id: "test-egm-1",
      name: "Test Ex Great Master",
      start_year: 2020,
      end_year: 2024,
      photo_url: "https://example.com/photo.jpg",
    };

    const createdEGM = await exGreatMastersRepository.create(exGreatMasterData);
    expect(createdEGM).toMatchObject(exGreatMasterData);
  });

  it("should retrieve all ex great masters", async () => {
    const retrievedEGMs = await exGreatMastersRepository.getAll();
    expect(Array.isArray(retrievedEGMs)).toBe(true);
    expect(retrievedEGMs.length).toBe(1);
    expect(retrievedEGMs[0]).toHaveProperty("id", "test-egm-1");
    expect(retrievedEGMs[0]).toHaveProperty("name", "Test Ex Great Master");
    expect(retrievedEGMs[0].start_year).toEqual(2020);
    expect(retrievedEGMs[0].end_year).toEqual(2024);
  });
});
