exports.up = (pgm) => {
  pgm.createTable("agreements", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      notNull: true,
    },
    name: { type: "varchar(255)", notNull: true },
    telephones: { type: "varchar(255)", notNull: true },
    addresses: { type: "varchar(255)", notNull: true },
    discount: { type: "varchar(255)", notNull: true },
    site: { type: "varchar(255)" },
    branch: { type: "varchar(255)" },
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
    "agreements",
    "agreements_name_type_city_unique",
    "UNIQUE (name, type, city)",
  );
};

exports.down = (pgm) => {
  pgm.dropTable("agreements");
};
