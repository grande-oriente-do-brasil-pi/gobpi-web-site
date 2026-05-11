exports.up = (pgm) => {
  pgm.createTable("news", {
    id: { type: "varchar(255)", primaryKey: true, notNull: true },
    title: { type: "varchar(255)", notNull: true },
    slug: { type: "varchar(255)", notNull: true, unique: true },
    summary: { type: "text" },
    content: { type: "text" },
    cover_url: { type: "varchar(500)" },
    category: { type: "varchar(100)" },
    keywords: { type: "text[]", default: pgm.func("'{}'") },
    status: { type: "varchar(20)", notNull: true, default: "'draft'" },
    lodge_id: {
      type: "varchar(255)",
      references: '"lodges"',
      onDelete: "SET NULL",
    },
    author_id: {
      type: "varchar(255)",
      references: '"members"',
      onDelete: "SET NULL",
    },
    search_vector: { type: "tsvector" },
    published_at: { type: "timestamp" },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  // GIN index for fast full-text search
  pgm.createIndex("news", "search_vector", { method: "gin" });
  pgm.createIndex("news", "status");
  pgm.createIndex("news", "category");
  pgm.createIndex("news", "lodge_id");
  pgm.createIndex("news", "author_id");

  // Trigger function: weighted tsvector (title A > summary B > content C)
  pgm.sql(`
    CREATE OR REPLACE FUNCTION news_search_vector_update()
    RETURNS trigger AS $$
    BEGIN
      NEW.search_vector :=
        setweight(to_tsvector('portuguese', coalesce(NEW.title, '')), 'A') ||
        setweight(to_tsvector('portuguese', coalesce(NEW.summary, '')), 'B') ||
        setweight(to_tsvector('portuguese', coalesce(NEW.content, '')), 'C');
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER news_search_vector_trigger
    BEFORE INSERT OR UPDATE ON news
    FOR EACH ROW EXECUTE FUNCTION news_search_vector_update();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TRIGGER IF EXISTS news_search_vector_trigger ON news;
    DROP FUNCTION IF EXISTS news_search_vector_update();
  `);
  pgm.dropTable("news");
};
