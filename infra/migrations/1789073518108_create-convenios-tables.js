exports.up = (pgm) => {
  pgm.createType("convenio_category", [
    "saude_bem_estar",
    "educacao",
    "hospedagem",
    "alimentacao_bebidas",
    "servicos_automotivos",
    "transporte",
    "moda_acessorios",
    "gas",
    "servicos_gerais",
  ]);

  pgm.createTable("convenios", {
    id: {
      type: "varchar(255)",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: { type: "varchar(255)", notNull: true },
    discount: { type: "text", notNull: true },
    phone: { type: "varchar(100)" },
    category: { type: "convenio_category", notNull: true },
    logo_url: { type: "varchar(255)" },
    website_url: { type: "varchar(255)" },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createIndex("convenios", "category");
  pgm.createIndex("convenios", "is_active");

  pgm.createTable("convenio_addresses", {
    id: { type: "serial", primaryKey: true },
    convenio_id: {
      type: "varchar(255)",
      notNull: true,
      references: "convenios(id)",
      onDelete: "CASCADE",
    },
    label: { type: "varchar(100)" },
    address: { type: "text", notNull: true },
    city: { type: "varchar(100)" },
    phone: { type: "varchar(100)" },
    is_primary: { type: "boolean", notNull: true, default: false },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createIndex("convenio_addresses", "convenio_id");
};

exports.down = (pgm) => {
  pgm.dropTable("convenio_addresses");
  pgm.dropTable("convenios");
  pgm.dropType("convenio_category");
};
