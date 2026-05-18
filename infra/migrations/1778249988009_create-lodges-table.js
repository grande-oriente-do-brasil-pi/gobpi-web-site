exports.up = (pgm) => {
  pgm.createTable("lodges", {
    id: {
      type: "integer",
      primaryKey: true,
      notNull: true,
    },
    name: { type: "varchar(255)", notNull: true },
    cnpj: { type: "varchar(255)", notNull: true, unique: true },
    rite: { type: "varchar(255)", notNull: true },
    slug: { type: "varchar(255)", notNull: true, unique: true },
    status: { type: "varchar(20)", notNull: true, default: "'active'" },
    founding_date: { type: "timestamp" },
    region: { type: "varchar(100)" },
    state: { type: "varchar(50)" },
    city: { type: "varchar(100)" },
    email: { type: "varchar(255)" },
    phone: { type: "varchar(20)" },
    meeting_day: { type: "varchar(100)" },
    meeting_frequency: { type: "varchar(255)" },
    about: { type: "text" },
    address: {
      type: "jsonb",
      notNull: false,
      default: pgm.func(
        `'{"zip_code": null, "street_name": null, "street_number": null, "neighborhood": null}'::jsonb`,
      ),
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
};

exports.down = (pgm) => {
  pgm.dropTable("lodges");
};
