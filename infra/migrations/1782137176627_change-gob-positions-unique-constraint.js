exports.up = (pgm) => {
  pgm.dropConstraint("gob_positions", "gob_positions_unique");
  pgm.addConstraint(
    "gob_positions",
    "gob_positions_unique",
    "UNIQUE (member_id)",
  );
};

exports.down = (pgm) => {
  pgm.dropConstraint("gob_positions", "gob_positions_unique");
  pgm.addConstraint(
    "gob_positions",
    "gob_positions_unique",
    "UNIQUE (position)",
  );
};
