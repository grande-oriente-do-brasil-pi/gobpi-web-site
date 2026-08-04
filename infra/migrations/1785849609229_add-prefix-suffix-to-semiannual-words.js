exports.up = (pgm) => {
  pgm.addColumns("semiannual_words", {
    word_prefix: { type: "varchar(2)", notNull: true, default: "" },
    word_suffix: { type: "varchar(2)", notNull: true, default: "" },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns("semiannual_words", ["word_prefix", "word_suffix"]);
};
