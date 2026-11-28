const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class City extends Model {}

City.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: true },
    latitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
    longitude: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
}, {
    sequelize,
    modelName: 'City',
    tableName: 'cities',
    timestamps: true,
    indexes: [{ unique: true, fields: ['latitude', 'longitude'] }],
});

module.exports = City;
