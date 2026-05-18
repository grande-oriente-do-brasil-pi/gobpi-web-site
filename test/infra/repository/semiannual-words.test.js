import { truncateDatabase } from "test/utils";
import { semiannualWordsRepository } from "infra/repository";

describe("Semiannual Words Repository", () => {
  beforeAll(async () => {
    await truncateDatabase("semiannual_words");
  });

  it("should create a new semiannual word", async () => {
    const wordData = {
      word_hash: "testhash123",
      semester: "2024-1",
    };
    const createdWord = await semiannualWordsRepository.createWord(wordData);

    expect(createdWord).toMatchObject({
      id: expect.any(Number),
      word_hash: wordData.word_hash,
      semester: wordData.semester,
    });
  });

  it("should retrieve the two most recent semiannual words", async () => {
    await semiannualWordsRepository.createWord({
      word_hash: "testhash456",
      semester: "2024-2",
    });
    const recentWords = await semiannualWordsRepository.getTwoMostRecent();
    expect(recentWords.length).toEqual(2);
    expect(recentWords[0].semester).toBe("2024-2");
    expect(recentWords[1].semester).toBe("2024-1");
  });
});
