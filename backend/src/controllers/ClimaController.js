const climaService = require('../services/ClimaService');

const buscarClimaAtual = async (req, res) => {
    try {
        const clima = await climaService.buscarClima(req.query);
        return res.status(200).json(clima);
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            error: error.message || 'Não foi possível obter os indicadores ambientais.',
        });
    }
};

module.exports = { buscarClimaAtual };
