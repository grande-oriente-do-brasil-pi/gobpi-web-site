exports.up = (pgm) => {
  pgm.createTable("members", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      notNull: true,
    },
    name: { type: "varchar(255)", notNull: true },
    status: { type: "varchar(20)", notNull: true, default: "'active'" },
    password: { type: "varchar(255)" },
    degree: { type: "varchar(255)", notNull: true },
    telephone_number: { type: "varchar(20)" },
    email: { type: "varchar(255)" },
    initiation_date: { type: "date" },
    elevation_date: { type: "date" },
    exaltation_date: { type: "date" },
    installation_date: { type: "date" },
    title: { type: "varchar(255)" },
    obs: { type: "varchar(255)" },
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
};

exports.down = (pgm) => {
  pgm.dropTable("members");
};
