const { DataTypes, Model } = require("sequelize");
const { sequelize: conexaoBanco } = require("../instances/mysql");

class Usuario extends Model {}

Usuario.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        senha: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        foto: {
            type: DataTypes.TEXT("long"),
            allowNull: true,
        },
        idGoogle: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
            field: "id_google",
        },
        perfil: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize: conexaoBanco,
        modelName: "Usuario",
        tableName: "usuarios",
        timestamps: true,
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
        defaultScope: {
            attributes: {
                exclude: ["senha"],
            },
        },
        scopes: {
            comSenha: {
                attributes: {
                    include: ["senha"],
                },
            },
        },
    },
);

module.exports = Usuario;
