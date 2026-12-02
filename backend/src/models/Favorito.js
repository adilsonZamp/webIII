const { DataTypes, Model } = require("sequelize");
const { sequelize: conexaoBanco } = require("../instances/mysql");

class Favorito extends Model {}

Favorito.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        idUsuario: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: "usuario_id",
        },
        idCidade: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: "cidade_id",
        },
    },
    {
        sequelize: conexaoBanco,
        modelName: "Favorito",
        tableName: "favoritos",
        timestamps: true,
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
        indexes: [
            {
                unique: true,
                fields: ["idUsuario", "idCidade"],
                name: "favoritos_usuario_cidade_unicos",
            },
        ],
    },
);

module.exports = Favorito;
