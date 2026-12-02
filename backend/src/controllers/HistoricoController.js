const servicoHistorico = require("../services/HistoricoService");

const listarCidades = async (req, res) => {
    try {
        return res.status(200).json({
            dados: await servicoHistorico.listarCidadesDisponiveis(),
        });
    } catch {
        return res.status(500).json({
            erro: "Não foi possível listar as cidades disponíveis.",
        });
    }
};

const obterHistorico = async (req, res) => {
    try {
        const historico = await servicoHistorico.obterHistorico(
            req.query.idCidade,
            req.query.dias || 30,
        );
        return res.status(200).json(historico);
    } catch (erro) {
        return res.status(erro.statusCode || 500).json({
            erro: erro.message || "Não foi possível obter o histórico.",
        });
    }
};

module.exports = { listarCidades, obterHistorico };
