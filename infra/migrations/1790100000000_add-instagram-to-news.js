// Marcação para publicar a notícia no Instagram do GOB-PI. A ordem de
// instagram_photo_keys é a ordem do carrossel.
exports.up = (pgm) => {
  pgm.addColumns("news", {
    instagram_publish: { type: "boolean", notNull: true, default: false },
    instagram_photo_keys: { type: "text[]", notNull: true, default: pgm.func("'{}'") },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns("news", ["instagram_publish", "instagram_photo_keys"]);
};
