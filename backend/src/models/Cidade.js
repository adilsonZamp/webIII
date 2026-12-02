const { DataTypes, Model } = require("sequelize");
const { sequelize: conexaoBanco } = require("../instances/mysql");

class Cidade extends Model {}

Cidade.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        nome: { type: DataTypes.STRING(100), allowNull: false },
        estado: { type: DataTypes.STRING(100), allowNull: true },
        latitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
        longitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
    },
    {
        sequelize: conexaoBanco,
        modelName: "Cidade",
        tableName: "cidades",
        timestamps: true,
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
        indexes: [{ unique: true, fields: ["latitude", "longitude"] }],
    },
);

module.exports = Cidade;
