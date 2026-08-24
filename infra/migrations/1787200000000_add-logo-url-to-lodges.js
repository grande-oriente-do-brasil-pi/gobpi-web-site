exports.up = (pgm) => {
  pgm.addColumn("lodges", {
    logo_url: { type: "varchar(255)" },
  });
};

exports.down = (pgm) => {
  pgm.dropColumn("lodges", "logo_url");
};
