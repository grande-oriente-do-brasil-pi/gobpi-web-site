exports.up = (pgm) => {
  pgm.createTable("paramasonic_entities", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: { type: "varchar(255)", notNull: true },
    number: { type: "varchar(255)", notNull: true, unique: true },
    type: { type: "varchar(255)", notNull: true },
    city: { type: "varchar(255)", notNull: true },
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
    "paramasonic_entities",
    "paramasonic_entities_name_type_city_unique",
    "UNIQUE (name, type, city)",
  );
};

exports.down = (pgm) => {
  pgm.dropTable("paramasonic_entities");
};
