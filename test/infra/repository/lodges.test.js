import { truncateDatabase } from "test/utils";
import { lodgesRepository } from "infra/repository";

describe("Lodges Repository", () => {
  beforeAll(async () => {
    await truncateDatabase("lodges");
  });

  const lodgeData = {
    id: 1234,
    name: "Test Lodge",
    cnpj: "12345678000190",
    rite: "Rite 1",
    slug: "test-lodge",
    status: "active",
    founding_date: "1999-12-31 00:00:00",
    region: "Test Region",
    state: "Test State",
    city: "Test City",
    email: "test@example.com",
    phone: "(11) 1234-5678",
    meeting_day: "Monday",
    meeting_frequency: "Weekly",
    about: "A test lodge for unit testing.",
    address: {
      street: "123 Test Street",
      street_number: "456",
      neighborhood: "Test Neighborhood",
      zip_code: "12345-678",
    },
  };

  it("should create a lodge", async () => {
    const createdLodge = await lodgesRepository.create(lodgeData);
    expect(createdLodge.id).toBe(lodgeData.id);
    expect(createdLodge.name).toBe(lodgeData.name);
    expect(createdLodge.cnpj).toBe(lodgeData.cnpj);
    expect(createdLodge.rite).toBe(lodgeData.rite);
    expect(createdLodge.slug).toBe(lodgeData.slug);
    expect(createdLodge.status).toBe(lodgeData.status);
    expect(createdLodge.region).toBe(lodgeData.region);
    expect(createdLodge.state).toBe(lodgeData.state);
    expect(createdLodge.city).toBe(lodgeData.city);
    expect(createdLodge.email).toBe(lodgeData.email);
    expect(createdLodge.phone).toBe(lodgeData.phone);
    expect(createdLodge.meeting_day).toBe(lodgeData.meeting_day);
    expect(createdLodge.meeting_frequency).toBe(lodgeData.meeting_frequency);
    expect(createdLodge.about).toBe(lodgeData.about);
    expect(createdLodge.address).toMatchObject(lodgeData.address);
  });

  it("should find a lodge by id if it exists", async () => {
    const retrievedLodge = await lodgesRepository.findById(1234);
    expect(retrievedLodge).toMatchObject(lodgeData);
  });

  it("should return null if a lodge by id does not exist", async () => {
    const retrievedLodge = await lodgesRepository.findById(9999);
    expect(retrievedLodge).toBeNull();
  });

  it("should find a lodge by slug if it exists", async () => {
    const retrievedLodge = await lodgesRepository.findBySlug("test-lodge");
    expect(retrievedLodge).toMatchObject(lodgeData);
  });

  it("should return null if a lodge by slug does not exist", async () => {
    const retrievedLodge =
      await lodgesRepository.findBySlug("non-existent-slug");
    expect(retrievedLodge).toBeNull();
  });

  it("should retrieve all lodges", async () => {
    const retrievedLodges = await lodgesRepository.getAll();
    expect(Array.isArray(retrievedLodges)).toBe(true);
    expect(retrievedLodges.length).toBe(1);
    expect(retrievedLodges[0]).toHaveProperty("id", lodgeData.id);
    expect(retrievedLodges[0]).toHaveProperty("name", lodgeData.name);
  });

  it("should update a lodge", async () => {
    const newLodge = {
      ...lodgeData,
      id: 5678,
      cnpj: "98765432000190",
      slug: "updated-test-lodge",
    };
    await lodgesRepository.create(newLodge);
    const updatedData = {
      name: "Updated Test Lodge",
      city: "Updated Test City",
      status: "inactive",
    };
    const updatedLodge = await lodgesRepository.update(5678, updatedData);
    expect(updatedLodge.name).toBe(updatedData.name);
    expect(updatedLodge.city).toBe(updatedData.city);
    expect(updatedLodge.status).toBe(updatedData.status);
  });

  it("should return the count of all active lodges", async () => {
    const count = await lodgesRepository.countActive();
    expect(count).toBe(1);
  });

  it("should return the count of distinct cities with active lodges", async () => {
    const count = await lodgesRepository.countDistinctCities();
    expect(count).toBe(1);
  });
});
