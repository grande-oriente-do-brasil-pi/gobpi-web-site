exports.up = (pgm) => {
  pgm.createTable("semiannual_words", {
    id: { type: "serial", primaryKey: true },
    word_hash: { type: "varchar(64)", notNull: true },
    semester: { type: "varchar(10)", notNull: true, unique: true },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createIndex("semiannual_words", "semester");
};

exports.down = (pgm) => {
  pgm.dropTable("semiannual_words");
};
