const Usuario = require("./Usuario");
const Cidade = require("./Cidade");
const Favorito = require("./Favorito");
const LeituraAmbiental = require("./LeituraAmbiental");

Usuario.hasMany(Favorito, { as: "favoritos", foreignKey: "idUsuario" });
Favorito.belongsTo(Usuario, { as: "usuario", foreignKey: "idUsuario" });
Cidade.hasMany(Favorito, { as: "favoritos", foreignKey: "idCidade" });
Favorito.belongsTo(Cidade, { as: "cidade", foreignKey: "idCidade" });
Cidade.hasMany(LeituraAmbiental, { as: "leituras", foreignKey: "idCidade" });
LeituraAmbiental.belongsTo(Cidade, { as: "cidade", foreignKey: "idCidade" });

module.exports = { Usuario, Cidade, Favorito, LeituraAmbiental };
