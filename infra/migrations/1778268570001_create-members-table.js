exports.up = (pgm) => {
  pgm.createTable("members", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      notNull: true,
    },
    name: { type: "varchar(255)", notNull: true },
    cim: { type: "varchar(255)", notNull: true },
    lodge_id: {
      type: "varchar(255)",
      references: "lodges(id)",
      onDelete: "SET NULL",
    },
    position: { type: "varchar(255)" },
    gob_position: { type: "varchar(255)" },
    status: { type: "varchar(20)", notNull: true, default: "'active'" },
    degree: { type: "varchar(255)", notNull: true },
    telephone_number: { type: "varchar(20)" },
    email: { type: "varchar(255)" },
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
    "members",
    "members_cim_lodge_id_unique",
    "UNIQUE (cim, lodge_id)",
  );
};

exports.down = (pgm) => {
  pgm.dropTable("members");
};
