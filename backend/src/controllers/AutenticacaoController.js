const servicoAutenticacao = require("../services/AutenticacaoService");
const Usuario = require("../models/Usuario");

const entrarComGoogle = async (req, res) => {
    try {
        const { credencial } = req.body;
        if (!credencial)
            return res.status(400).json({ erro: "Credencial não enviada." });
        const dados = await servicoAutenticacao.entrarComGoogle(credencial);
        return res.status(200).json(dados);
    } catch {
        return res
            .status(401)
            .json({ erro: "Falha na autenticação com o Google." });
    }
};

const obterSessao = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.usuario.id);
        if (!usuario)
            return res.status(404).json({ erro: "Usuário não encontrado." });
        return res.status(200).json({
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                foto: usuario.foto,
            },
        });
    } catch {
        return res
            .status(500)
            .json({ erro: "Erro interno ao consultar a sessão." });
    }
};

module.exports = { obterSessao, entrarComGoogle };
