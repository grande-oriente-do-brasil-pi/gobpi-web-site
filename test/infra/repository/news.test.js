import database from "infra/database";
import { newsRepository } from "infra/repository";
import news from "infra/repository/news";
import { createMember, createLodge } from "test/utils";

describe("News Repository", () => {
  let member;
  let lodge;
  let newsData;

  beforeAll(async () => {
    lodge = await createLodge();
    member = await createMember({ lodge_id: lodge.id });
    newsData = {
      id: "news-1234",
      title: "Test News",
      summary: "This is a test news item.",
      content: "Detailed content of the test news item.",
      cover_url: "http://example.com/cover.jpg",
      category: "general",
      keywords: ["test", "news"],
      status: "draft",
      lodge_id: lodge.id,
      author_id: member.id,
      published_at: null,
    };
  });

  it("should create a news item", async () => {
    const createdNews = await newsRepository.create(newsData);

    expect(createdNews).toMatchObject({
      id: newsData.id,
      title: newsData.title,
      summary: newsData.summary,
      content: newsData.content,
      cover_url: newsData.cover_url,
      category: newsData.category,
      keywords: newsData.keywords,
      status: newsData.status,
      lodge_id: newsData.lodge_id,
      author_id: newsData.author_id,
      published_at: newsData.published_at,
    });
  });

  it("should retrieve draft news items", async () => {
    const drafts = await newsRepository.getDrafts();
    expect(drafts.length).toBeGreaterThan(0);
    expect(drafts[0].status).toBe("draft");
  });

  it("should update news status", async () => {
    const updatedNews = await newsRepository.updateStatus(
      newsData.id,
      "published",
    );
    expect(updatedNews.status).toBe("published");
  });

  it("should return null when updating non-existent news", async () => {
    const result = await newsRepository.updateStatus(
      "non-existent-id",
      "published",
    );
    expect(result).toBeNull();
  });

  it("should return lodges with news", async () => {
    const result = await newsRepository.getLodgesWithNews();
    expect(result).toBeInstanceOf(Array);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should count published news items", async () => {
    await newsRepository.create({
      ...newsData,
      id: "news-5678",
      status: "published",
      published_at: new Date(),
    });
    const count = await newsRepository.countPublished();
    expect(count).toBeGreaterThan(1);
  });

  it("should search news items", async () => {
    const results = await newsRepository.search("test");
    expect(results).toBeInstanceOf(Array);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toContain("Test");
  });

  it("should return empty array when searching with no matches", async () => {
    const results = await newsRepository.search("no-match");
    expect(results).toBeInstanceOf(Array);
    expect(results.length).toBe(0);
  });

  it("should find news by ID", async () => {
    const foundNews = await newsRepository.findById(newsData.id);
    expect(foundNews).toMatchObject({
      id: newsData.id,
      title: newsData.title,
      summary: newsData.summary,
      content: newsData.content,
      cover_url: newsData.cover_url,
      category: newsData.category,
      keywords: newsData.keywords,
      status: "published",
      lodge_id: newsData.lodge_id,
      author_id: newsData.author_id,
    });
  });

  it("should return null for non-existent news ID", async () => {
    const result = await newsRepository.findById("non-existent-id");
    expect(result).toBeNull();
  });

  it("should retrieve published news items", async () => {
    const publishedNews = await newsRepository.getPublished();
    expect(publishedNews).toBeInstanceOf(Array);
    expect(publishedNews.length).toBeGreaterThan(0);
    expect(publishedNews[0].status).toBe("published");
  });
});
