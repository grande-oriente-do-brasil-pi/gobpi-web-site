exports.up = (pgm) => {
  pgm.createTable("member_lodges", {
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
    lodge_id: {
      type: "integer",
      notNull: true,
      references: "lodges(id)",
      onDelete: "CASCADE",
    },
    position: { type: "varchar(255)" },
    is_primary: { type: "boolean", notNull: true, default: "false" },
    joined_at: { type: "varchar(255)" },
    left_at: { type: "varchar(255)" },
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
    "member_lodges",
    "member_lodges_member_id_lodge_id_unique",
    "UNIQUE (member_id, lodge_id)",
  );

  pgm.addConstraint(
    "member_lodges",
    "member_lodges_position_lodge_id_unique",
    "UNIQUE (position, lodge_id)",
  );

  pgm.createIndex("member_lodges", ["member_id"], {
    unique: true,
    where: "is_primary = true",
    name: "unique_primary_lodge_per_member",
  });
};

exports.down = (pgm) => {
  pgm.dropTable("member_lodges");
};
