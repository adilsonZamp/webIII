const cityService = require('../services/CityService');

const search = async (req, res) => {
    const query = String(req.query.q || '').trim();
    if (query.length < 2) return res.status(400).json({ error: 'Informe pelo menos 2 caracteres para pesquisar.' });

    try {
        return res.json({ data: await cityService.searchCities(query) });
    } catch (error) {
        return res.status(error.statusCode || 502).json({ error: error.message || 'Falha ao pesquisar cidades.' });
    }
};

module.exports = { search };
