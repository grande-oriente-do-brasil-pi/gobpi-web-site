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
    initiation_date: { type: "varchar(255)" },
    elevation_date: { type: "varchar(255)" },
    exaltation_date: { type: "varchar(255)" },
    installation_date: { type: "varchar(255)" },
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
