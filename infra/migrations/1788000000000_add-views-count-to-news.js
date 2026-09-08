exports.up = (pgm) => {
  pgm.addColumn("news", {
    views_count: { type: "integer", notNull: true, default: 0 },
  });
};

exports.down = (pgm) => {
  pgm.dropColumn("news", "views_count");
};
