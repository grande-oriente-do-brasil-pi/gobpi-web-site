exports.up = (pgm) => {
  pgm.createTable("ex_great_masters", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: { type: "varchar(255)", notNull: true },
    start_year: { type: "integer", notNull: true },
    end_year: { type: "integer", notNull: true },
    photo_url: { type: "varchar(255)" },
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

  pgm.addConstraint(
    "ex_great_masters",
    "ex_great_masters_name_start_end_unique",
    "UNIQUE (name, start_year, end_year)",
  );
};

exports.down = (pgm) => {
  pgm.dropTable("ex_great_masters");
};
