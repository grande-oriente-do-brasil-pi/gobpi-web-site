// Resultado da publicação no Instagram. instagram_status: null (nunca
// tentou), 'publishing', 'published' ou 'error'. instagram_media_id impede
// publicar a mesma notícia duas vezes.
exports.up = (pgm) => {
  pgm.addColumns("news", {
    // Legenda editada pelo secretário; vazia = legenda automática.
    instagram_caption: { type: "text" },
    instagram_status: { type: "varchar(20)" },
    instagram_media_id: { type: "varchar(64)" },
    instagram_permalink: { type: "varchar(500)" },
    instagram_error: { type: "text" },
    instagram_claimed_at: { type: "timestamptz" },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns("news", [
    "instagram_caption",
    "instagram_status",
    "instagram_media_id",
    "instagram_permalink",
    "instagram_error",
    "instagram_claimed_at",
  ]);
};
