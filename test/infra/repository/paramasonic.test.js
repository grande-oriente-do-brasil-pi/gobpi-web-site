import { paramasonicRepository } from "infra/repository";
import { truncateDatabase } from "test/utils";

describe("Paramasonic Repository", () => {
  const paramasonicData = {
    name: "Test Paramasonic",
    number: "1234",
    type: "demolay",
    city: "Test City",
  };
  let createdEntity;

  beforeAll(async () => {
    await truncateDatabase("paramasonic_entities");
    createdEntity = await paramasonicRepository.create(paramasonicData);
  });

  it("should create a paramasonic", async () => {
    expect(createdEntity).toMatchObject({
      id: expect.any(String),
      name: paramasonicData.name,
      number: paramasonicData.number,
      type: paramasonicData.type,
      city: paramasonicData.city,
    });
  });

  it("should retrieve paramasonic entities by type when it exists", async () => {
    const entities = await paramasonicRepository.getByType(
      paramasonicData.type,
    );
    expect(entities.length).toBeGreaterThan(0);
    expect(entities[0].type).toBe(paramasonicData.type);
  });

  it("should retrieve an empty array when no paramasonic entities of the specified type exist", async () => {
    const entities = await paramasonicRepository.getByType("nonexistent_type");
    expect(entities).toEqual([]);
  });

  it("should update a paramasonic entity", async () => {
    const updatedData = {
      name: "Updated Paramasonic",
      number: "5678",
      type: "demolay",
      city: "Updated City",
    };
    const updatedEntity = await paramasonicRepository.update(
      createdEntity.id,
      updatedData,
    );

    expect(updatedEntity).toMatchObject({
      id: createdEntity.id,
      name: updatedData.name,
      number: updatedData.number,
      type: updatedData.type,
      city: updatedData.city,
    });
  });

  it("should return null when trying to update a non-existent paramasonic entity", async () => {
    const result = await paramasonicRepository.update("nonexistent_id", {
      name: "Name",
      number: "0000",
      type: "type",
      city: "City",
    });
    expect(result).toBeNull();
  });
});
