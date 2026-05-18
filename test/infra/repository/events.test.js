import { truncateDatabase } from "../../utils";
import { eventsRepository } from "infra/repository";

beforeAll(async () => {
  await truncateDatabase("agenda");
});

describe("Events Repository", () => {
  it("should create an event", async () => {
    const newEvent = {
      id: "test-event-1",
      title: "Test Event",
      description: "This is a test event.",
      event_date: new Date("2024-12-31T03:00:00.000Z"),
      event_time: "18:00:00",
      location: "Test Location",
      type: "general",
      lodge: null,
    };

    const createdEvent = await eventsRepository.create(newEvent);
    expect(createdEvent).toMatchObject(newEvent);
  });

  it("should retrieve upcoming events", async () => {
    const eventInFuture = {
      id: "test-event-2",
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
    expect(events[0]).toHaveProperty("id", "test-event-2");
    expect(events[0]).toHaveProperty("title", "Test Event 2");
  });

  it("should retrieve all events", async () => {
    const events = await eventsRepository.getAll();
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBe(2);
  });
});
