import { truncateTables } from "../../utils";
import { noticesRepository } from "infra/repository";

function isoDate(offsetDays) {
  return new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

beforeAll(async () => {
  await truncateTables("notices");
});

describe("Notices Repository", () => {
  let createdNoticeId;

  it("should create a notice", async () => {
    const newNotice = {
      title: "Test Notice",
      body: "<p>This is a test notice.</p>",
      starts_at: isoDate(-1),
      ends_at: isoDate(1),
    };

    const createdNotice = await noticesRepository.create(newNotice);
    createdNoticeId = createdNotice.id;
    expect(createdNotice).toHaveProperty("id");
    expect(createdNotice).toHaveProperty("title", "Test Notice");
    expect(createdNotice).toHaveProperty("is_active", true);
  });

  it("should retrieve the notice as active", async () => {
    const notices = await noticesRepository.getActive();
    expect(Array.isArray(notices)).toBe(true);
    expect(notices.length).toBe(1);
    expect(notices[0]).toHaveProperty("id", createdNoticeId);
  });

  it("should not retrieve a notice scheduled for the future", async () => {
    await noticesRepository.create({
      title: "Future Notice",
      body: "<p>Not yet.</p>",
      starts_at: isoDate(5),
      ends_at: isoDate(10),
    });

    const notices = await noticesRepository.getActive();
    expect(notices.map((n) => n.title)).not.toContain("Future Notice");
  });

  it("should not retrieve an expired notice", async () => {
    await noticesRepository.create({
      title: "Expired Notice",
      body: "<p>Already over.</p>",
      starts_at: isoDate(-10),
      ends_at: isoDate(-5),
    });

    const notices = await noticesRepository.getActive();
    expect(notices.map((n) => n.title)).not.toContain("Expired Notice");
  });

  it("should not retrieve a deactivated notice even within date range", async () => {
    await noticesRepository.create({
      title: "Deactivated Notice",
      body: "<p>Turned off.</p>",
      starts_at: isoDate(-1),
      ends_at: isoDate(1),
      is_active: false,
    });

    const notices = await noticesRepository.getActive();
    expect(notices.map((n) => n.title)).not.toContain("Deactivated Notice");
  });

  it("should retrieve all notices regardless of date", async () => {
    const notices = await noticesRepository.getAll({ limit: 100 });
    expect(Array.isArray(notices)).toBe(true);
    expect(notices.length).toBe(4);
  });

  it("should retrieve notice by ID", async () => {
    const notice = await noticesRepository.getById(createdNoticeId);
    expect(notice).toHaveProperty("id", createdNoticeId);
    expect(notice).toHaveProperty("title", "Test Notice");
  });

  it("should return null for non-existent notice ID", async () => {
    const notice = await noticesRepository.getById("non-existent-id");
    expect(notice).toBeNull();
  });

  it("should update a notice", async () => {
    const updatedNotice = await noticesRepository.update(createdNoticeId, {
      title: "Updated Notice",
    });
    expect(updatedNotice).toHaveProperty("id", createdNoticeId);
    expect(updatedNotice).toHaveProperty("title", "Updated Notice");
  });

  it("should return null when updating non-existent notice", async () => {
    const updatedNotice = await noticesRepository.update("non-existent-id", {
      title: "Nope",
    });
    expect(updatedNotice).toBeNull();
  });

  it("should delete a notice", async () => {
    const deletedNotice = await noticesRepository.deleteNotice(
      createdNoticeId,
    );
    expect(deletedNotice).toHaveProperty("id", createdNoticeId);

    const notice = await noticesRepository.getById(createdNoticeId);
    expect(notice).toBeNull();
  });
});
