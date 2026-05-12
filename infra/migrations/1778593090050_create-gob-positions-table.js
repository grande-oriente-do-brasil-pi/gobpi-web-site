exports.up = (pgm) => {
  pgm.createTable("gob_positions", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    member_id: {
      type: "varchar(255)",
      notNull: true,
      references: "members(id)",
      onDelete: "CASCADE",
    },
    position: { type: "varchar(255)" },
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
    "gob_positions",
    "gob_positions_member_id_position_unique",
    "UNIQUE (member_id, position)",
  );
};

exports.down = (pgm) => {
  pgm.dropTable("gob_positions");
};
