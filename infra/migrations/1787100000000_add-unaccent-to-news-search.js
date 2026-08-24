exports.up = (pgm) => {
  pgm.sql(`CREATE EXTENSION IF NOT EXISTS unaccent;`);

  pgm.sql(`
    CREATE OR REPLACE FUNCTION news_search_vector_update()
    RETURNS trigger AS $$
    BEGIN
      NEW.search_vector :=
        setweight(to_tsvector('portuguese', unaccent(coalesce(NEW.title, ''))), 'A') ||
        setweight(to_tsvector('portuguese', unaccent(coalesce(NEW.summary, ''))), 'B') ||
        setweight(to_tsvector('portuguese', unaccent(coalesce(NEW.content, ''))), 'C');
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  // Backfill existing rows so old news are searchable without accents too
  pgm.sql(`
    UPDATE news SET search_vector =
      setweight(to_tsvector('portuguese', unaccent(coalesce(title, ''))), 'A') ||
      setweight(to_tsvector('portuguese', unaccent(coalesce(summary, ''))), 'B') ||
      setweight(to_tsvector('portuguese', unaccent(coalesce(content, ''))), 'C');
  `);
};

exports.down = (pgm) => {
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
  `);

  pgm.sql(`
    UPDATE news SET search_vector =
      setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') ||
      setweight(to_tsvector('portuguese', coalesce(summary, '')), 'B') ||
      setweight(to_tsvector('portuguese', coalesce(content, '')), 'C');
  `);
};
