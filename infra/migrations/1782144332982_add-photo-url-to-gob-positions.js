exports.up = (pgm) => {
  pgm.addColumn("gob_positions", {
    photo_url: { type: "varchar(255)" },
  });
};

exports.down = (pgm) => {
  pgm.dropColumn("gob_positions", "photo_url");
};
