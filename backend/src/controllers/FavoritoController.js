const servicoFavoritos = require("../services/FavoritosService");

const listarFavoritos = async (req, res) => {
    try {
        return res.json({
            dados: await servicoFavoritos.obterPorUsuario(req.usuario.id),
        });
    } catch {
        return res
            .status(500)
            .json({ erro: "Não foi possível listar os favoritos." });
    }
};

const adicionarFavorito = async (req, res) => {
    try {
        const favorito = await servicoFavoritos.adicionarParaUsuario(
            req.usuario.id,
            req.body || {},
        );
        return res.status(201).json({ dados: favorito });
    } catch (erro) {
        return res.status(erro.statusCode || 500).json({
            erro: erro.message || "Não foi possível salvar o favorito.",
        });
    }
};

const removerFavorito = async (req, res) => {
    try {
        const removido = await servicoFavoritos.removerParaUsuario(
            req.usuario.id,
            req.params.idFavorito,
        );
        if (!removido)
            return res.status(404).json({ erro: "Favorito não encontrado." });
        return res.status(204).send();
    } catch {
        return res
            .status(500)
            .json({ erro: "Não foi possível remover o favorito." });
    }
};

module.exports = { listarFavoritos, adicionarFavorito, removerFavorito };
