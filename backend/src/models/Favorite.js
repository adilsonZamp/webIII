const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Favorite extends Model {}

Favorite.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    cityId: { type: DataTypes.INTEGER, allowNull: false },
}, {
    sequelize,
    modelName: 'Favorite',
    tableName: 'favorites',
    timestamps: true,
    indexes: [{ unique: true, fields: ['userId', 'cityId'] }],
});

module.exports = Favorite;
