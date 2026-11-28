const { City, Favorite } = require('../models/associations');

const cityInclude = [{ model: City, as: 'city', attributes: ['id', 'name', 'state', 'latitude', 'longitude'] }];

const listForUser = (userId) => Favorite.findAll({ where: { userId }, include: cityInclude, order: [['createdAt', 'DESC']] });

const addForUser = async (userId, input) => {
    if (input.cityId) {
        const city = await City.findByPk(input.cityId);
        if (!city) {
            const error = new Error('Cidade não encontrada.');
            error.statusCode = 404;
            throw error;
        }
        const [favorite] = await Favorite.findOrCreate({ where: { userId, cityId: city.id } });
        return favorite.reload({ include: cityInclude });
    }

    const name = String(input.name || '').trim();
    const latitude = Number(input.latitude);
    const longitude = Number(input.longitude);
    if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
        const error = new Error('Informe uma cidade e coordenadas válidas.');
        error.statusCode = 400;
        throw error;
    }

    const [city] = await City.findOrCreate({
        where: { latitude, longitude },
        defaults: { name, state: input.state || null, latitude, longitude },
    });
    const [favorite] = await Favorite.findOrCreate({ where: { userId, cityId: city.id } });
    return favorite.reload({ include: cityInclude });
};

const removeForUser = async (userId, id) => {
    const deleted = await Favorite.destroy({ where: { id, userId } });
    return deleted > 0;
};

module.exports = { listForUser, addForUser, removeForUser };
