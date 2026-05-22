import { truncateTables } from "../../utils";
import { eventsRepository } from "infra/repository";

beforeAll(async () => {
  await truncateTables("agenda");
});

describe("Events Repository", () => {
  let createdEventId;
  it("should create an event", async () => {
    const newEvent = {
      title: "Test Event",
      description: "This is a test event.",
      event_date: new Date("2024-12-31T03:00:00.000Z"),
      event_time: "18:00:00",
      location: "Test Location",
      type: "general",
      lodge: null,
    };

    const createdEvent = await eventsRepository.create(newEvent);
    createdEventId = createdEvent.id;
    expect(createdEvent).toMatchObject(newEvent);
  });

  it("should retrieve upcoming events", async () => {
    const eventInFuture = {
      title: "Test Event 2",
      description: "This is a test event 2.",
      event_date: new Date(new Date().getTime() + 24 * 60 * 60 * 1000),
      event_time: "18:00:00",
      location: "Test Location 2",
      type: "general",
      lodge: null,
    };

    await eventsRepository.create(eventInFuture);

    const events = await eventsRepository.getUpcoming();
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBe(1);
    expect(events[0]).toHaveProperty("id");
    expect(events[0]).toHaveProperty("title", "Test Event 2");
  });

  it("should retrieve all events", async () => {
    const events = await eventsRepository.getAll();
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBe(2);
  });

  it("should retrieve event by ID", async () => {
    const event = await eventsRepository.getById(createdEventId);
    expect(event).toHaveProperty("id", createdEventId);
    expect(event).toHaveProperty("title", "Test Event");
  });

  it("should return null for non-existent event ID", async () => {
    const event = await eventsRepository.getById("non-existent-id");
    expect(event).toBeNull();
  });

  it("should update an event", async () => {
    const updatedData = {
      status: "done",
    };

    const updatedEvent = await eventsRepository.update(
      createdEventId,
      updatedData,
    );
    expect(updatedEvent).toHaveProperty("id", createdEventId);
    expect(updatedEvent).toHaveProperty("status", "done");
  });

  it("should return null when updating non-existent event", async () => {
    const updatedData = {
      status: "done",
    };

    const updatedEvent = await eventsRepository.update(
      "non-existent-id",
      updatedData,
    );
    expect(updatedEvent).toBeNull();
  });

  it("should return event with filtered fields", async () => {
    const events = await eventsRepository.getAll({ status: "done" });
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBe(1);
    expect(events[0]).toHaveProperty("id", createdEventId);
    expect(events[0]).toHaveProperty("status", "done");
  });

  it("should delete an event", async () => {
    const deletedEvent = await eventsRepository.deleteEvent(createdEventId);
    expect(deletedEvent).toHaveProperty("id", createdEventId);

    const event = await eventsRepository.getById(createdEventId);
    expect(event).toBeNull();
  });
});
