// Um mesmo irmão pode ocupar mais de um cargo no GOB-PI: a unicidade deixa de
// ser por membro e passa a ser por (membro, cargo).
exports.up = (pgm) => {
  pgm.dropConstraint("gob_positions", "gob_positions_unique");
  pgm.addConstraint(
    "gob_positions",
    "gob_positions_unique",
    "UNIQUE (member_id, position)",
  );
};

exports.down = (pgm) => {
  // Para voltar a UNIQUE (member_id), mantém só o cargo mais antigo de cada
  // membro — os demais são descartados.
  pgm.sql(`
    DELETE FROM gob_positions gp
    USING gob_positions keep
    WHERE gp.member_id = keep.member_id
      AND (gp.created_at, gp.id) > (keep.created_at, keep.id)
  `);
  pgm.dropConstraint("gob_positions", "gob_positions_unique");
  pgm.addConstraint(
    "gob_positions",
    "gob_positions_unique",
    "UNIQUE (member_id)",
  );
};
