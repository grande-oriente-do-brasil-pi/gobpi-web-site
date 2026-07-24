exports.up = (pgm) => {
  pgm.createTable("notices", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    title: { type: "varchar(255)", notNull: true },
    body: { type: "text", notNull: true },
    starts_at: { type: "date", notNull: true },
    ends_at: { type: "date", notNull: true },
    is_active: { type: "boolean", notNull: true, default: true },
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

  pgm.createIndex("notices", ["is_active", "starts_at", "ends_at"]);
};

exports.down = (pgm) => {
  pgm.dropTable("notices");
};
