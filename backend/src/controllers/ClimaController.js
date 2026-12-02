const servicoClima = require("../services/ClimaService");

const obterClimaAtual = async (req, res) => {
    try {
        const clima = await servicoClima.buscarClima(req.query);
        return res.status(200).json(clima);
    } catch (erro) {
        return res.status(erro.statusCode || 500).json({
            erro:
                erro.message ||
                "Não foi possível obter os indicadores ambientais.",
        });
    }
};

module.exports = { obterClimaAtual };
