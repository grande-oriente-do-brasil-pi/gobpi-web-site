exports.up = (pgm) => {
  pgm.createTable("forms", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: { type: "varchar(255)", notNull: true },
    description: { type: "text" },
    // Lista de perguntas: [{ id, section, text, type: "likert" | "text" }].
    questions: { type: "jsonb", notNull: true },
    is_active: { type: "boolean", notNull: true, default: false },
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

  pgm.sql(
    "CREATE UNIQUE INDEX forms_single_active_idx ON forms ((true)) WHERE is_active",
  );

  pgm.createTable("form_responses", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    form_id: {
      type: "varchar(255)",
      notNull: true,
      references: "forms(id)",
      onDelete: "CASCADE",
    },
    name: { type: "varchar(255)" },
    cim: { type: "varchar(50)" },
    // { [questionId]: { value, comment } }
    answers: { type: "jsonb", notNull: true },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createIndex("form_responses", "form_id");
};

exports.down = (pgm) => {
  pgm.dropTable("form_responses");
  pgm.dropTable("forms");
};
