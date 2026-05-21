exports.up = (pgm) => {
  pgm.addColumn("ex_great_masters", {
    condition: { type: "varchar(50)", notNull: false },
  });
};

exports.down = (pgm) => {
  pgm.dropColumn("ex_great_masters", "condition");
};
