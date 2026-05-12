exports.up = (pgm) => {
  pgm.createTable("agenda", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    title: { type: "varchar(255)", notNull: true },
    description: { type: "text" },
    lodge: {
      type: "varchar(255)",
      references: "lodges(id)",
      onDelete: "SET NULL",
    },
    event_date: { type: "date", notNull: true },
    event_time: { type: "time" },
    location: { type: "varchar(255)" },
    type: {
      type: "varchar(50)",
      notNull: true,
      default: "'institutional'",
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "'upcoming'",
    },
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

  pgm.createIndex("agenda", "event_date");
  pgm.createIndex("agenda", "status");
};

exports.down = (pgm) => {
  pgm.dropTable("agenda");
};
