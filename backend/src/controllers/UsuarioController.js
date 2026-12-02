const servicoUsuario = require("../services/UsuarioService");
const bcrypt = require("bcrypt");

const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await servicoUsuario.obterTodosUsuarios();
        return res.status(200).json({ dados: usuarios });
    } catch {
        return res
            .status(500)
            .json({ erro: "Erro interno ao buscar usuários." });
    }
};

const criarUsuario = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;
        if (!nome || !email || !senha)
            return res.status(400).json({ erro: "Dados inválidos." });
        const senhaProtegida = await bcrypt.hash(senha, 10);
        const usuario = await servicoUsuario.inserirUsuario(
            nome,
            email,
            senhaProtegida,
        );
        return res.status(201).json({ dados: usuario });
    } catch {
        return res.status(500).json({ erro: "Erro interno ao criar usuário." });
    }
};

const obterUsuarioPorId = async (req, res) => {
    try {
        const usuario = await servicoUsuario.buscarUsuarioPorId(
            req.params.idUsuario,
        );
        if (!usuario)
            return res.status(404).json({ erro: "Usuário não encontrado." });
        return res.status(200).json({ dados: usuario });
    } catch {
        return res
            .status(500)
            .json({ erro: "Erro interno ao buscar usuário." });
    }
};

const excluirUsuario = async (req, res) => {
    try {
        const excluidos = await servicoUsuario.excluirUsuario(
            req.params.idUsuario,
        );
        if (excluidos === 0)
            return res.status(404).json({ erro: "Usuário não encontrado." });
        return res.status(200).json({ mensagem: "Usuário excluído." });
    } catch {
        return res
            .status(500)
            .json({ erro: "Erro interno ao excluir usuário." });
    }
};

const alterarUsuario = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;
        const dados = {};
        if (nome !== undefined) dados.nome = nome;
        if (email !== undefined) dados.email = email;
        if (senha !== undefined) dados.senha = await bcrypt.hash(senha, 10);
        if (Object.keys(dados).length === 0)
            return res.status(400).json({ erro: "Nenhum dado para alterar." });

        const alterados = await servicoUsuario.alterarUsuario(
            req.params.idUsuario,
            dados,
        );
        if (alterados === 0)
            return res.status(404).json({ erro: "Usuário não encontrado." });
        return res
            .status(200)
            .json({ mensagem: "Usuário alterado com sucesso." });
    } catch {
        return res
            .status(500)
            .json({ erro: "Erro interno ao alterar usuário." });
    }
};

module.exports = {
    listarUsuarios,
    criarUsuario,
    obterUsuarioPorId,
    excluirUsuario,
    alterarUsuario,
};
