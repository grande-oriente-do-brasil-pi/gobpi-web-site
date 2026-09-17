// ALTER TYPE ... ADD VALUE precisa rodar fora de transação quando o tipo foi
// criado numa migration anterior (ver docs do node-pg-migrate).
exports.up = (pgm) => {
  pgm.noTransaction();
  pgm.addTypeValue("convenio_category", "moveis_eletrodomesticos", {
    after: "moda_acessorios",
  });
  pgm.addTypeValue("convenio_category", "casa_decoracao", {
    after: "moveis_eletrodomesticos",
  });
};

// Postgres não permite remover um valor de enum (ALTER TYPE ... DROP VALUE
// não existe). Reverter exigiria recriar o tipo do zero — não fazemos isso aqui.
exports.down = () => {};
