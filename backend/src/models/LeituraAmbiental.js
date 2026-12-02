const { DataTypes, Model } = require("sequelize");
const { sequelize: conexaoBanco } = require("../instances/mysql");

class LeituraAmbiental extends Model {}

LeituraAmbiental.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        idCidade: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: "cidade_id",
        },
        temperatura: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
        umidadeRelativa: {
            type: DataTypes.SMALLINT.UNSIGNED,
            allowNull: false,
            field: "umidade_relativa",
        },
        velocidadeVento: {
            type: DataTypes.DECIMAL(7, 2),
            allowNull: false,
            field: "velocidade_vento",
        },
        pm25: { type: DataTypes.DECIMAL(9, 3), allowNull: true },
        observadoEm: {
            type: DataTypes.DATE,
            allowNull: false,
            field: "observado_em",
        },
    },
    {
        sequelize: conexaoBanco,
        modelName: "LeituraAmbiental",
        tableName: "leituras_ambientais",
        timestamps: true,
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
        indexes: [
            {
                unique: true,
                fields: ["idCidade", "observadoEm"],
                name: "leituras_cidade_hora_unicas",
            },
        ],
    },
);

module.exports = LeituraAmbiental;
