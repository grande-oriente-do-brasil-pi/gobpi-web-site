exports.up = (pgm) => {
  pgm.addColumn("members", {
    must_change_password: { type: "boolean", notNull: true, default: true },
  });

  // Backfill: se updated_at ainda é igual a created_at, o registro nunca
  // sofreu nenhuma escrita desde a criação — nem troca de senha, nem edição
  // de perfil — então o membro provavelmente ainda está na senha padrão
  // (primeironome+cim) e deve ser forçado a trocá-la no próximo login.
  // Quem já teve qualquer atualização fica de fora dessa obrigação.
  pgm.sql(`UPDATE members SET must_change_password = false WHERE updated_at <> created_at`);
};

exports.down = (pgm) => {
  pgm.dropColumn("members", "must_change_password");
};
