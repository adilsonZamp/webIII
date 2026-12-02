const { DataTypes, Model } = require("sequelize");
const { sequelize: conexaoBanco } = require("../instances/mysql");

class ClimaAtual extends Model {}

ClimaAtual.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        cidade: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        estado: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        pais: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        latitude: {
            type: DataTypes.DECIMAL(9, 6),
            allowNull: false,
        },
        longitude: {
            type: DataTypes.DECIMAL(9, 6),
            allowNull: false,
        },
        temperatura: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
        },
        umidadeRelativa: {
            type: DataTypes.SMALLINT.UNSIGNED,
            allowNull: false,
            field: "umidade_relativa",
        },
        sensacaoTermica: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            field: "sensacao_termica",
        },
        precipitacao: {
            type: DataTypes.DECIMAL(7, 2),
            allowNull: false,
        },
        codigoTempo: {
            type: DataTypes.SMALLINT.UNSIGNED,
            allowNull: false,
            field: "codigo_tempo",
        },
        velocidadeVento: {
            type: DataTypes.DECIMAL(7, 2),
            allowNull: false,
            field: "velocidade_vento",
        },
        dia: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        observadoEm: {
            type: DataTypes.DATE,
            allowNull: false,
            field: "observado_em",
        },
    },
    {
        sequelize: conexaoBanco,
        modelName: "ClimaAtual",
        tableName: "clima_atual",
        timestamps: true,
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
        indexes: [
            {
                unique: true,
                fields: ["cidade", "estado"],
            },
        ],
    },
);

module.exports = ClimaAtual;
