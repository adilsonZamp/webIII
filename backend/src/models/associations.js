const Usuario = require('./Usuario');
const City = require('./City');
const Favorite = require('./Favorite');

Usuario.hasMany(Favorite, { as: 'favorites', foreignKey: 'userId' });
Favorite.belongsTo(Usuario, { as: 'user', foreignKey: 'userId' });
City.hasMany(Favorite, { as: 'favorites', foreignKey: 'cityId' });
Favorite.belongsTo(City, { as: 'city', foreignKey: 'cityId' });

module.exports = { Usuario, City, Favorite };
