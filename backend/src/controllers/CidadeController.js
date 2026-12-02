const servicoCidades = require("../services/CidadesService");

const buscarCidades = async (req, res) => {
    const consulta = String(req.query.consulta || "").trim();
    if (consulta.length < 2)
        return res
            .status(400)
            .json({ erro: "Informe pelo menos 2 caracteres para pesquisar." });

    try {
        return res.json({
            dados: await servicoCidades.buscarCidades(consulta),
        });
    } catch (erro) {
        return res
            .status(erro.statusCode || 502)
            .json({ erro: erro.message || "Falha ao pesquisar cidades." });
    }
};

module.exports = { buscarCidades };
