const Usuario = require("../models/Usuario");

const obterTodosUsuarios = () =>
    Usuario.findAll({ attributes: { exclude: ["senha"] } });

const inserirUsuario = async (nome, email, senha) => {
    const usuario = await Usuario.create({ nome, email, senha });
    return { id: usuario.id, nome: usuario.nome, email: usuario.email };
};

const buscarUsuarioPorId = (id) =>
    Usuario.findByPk(id, { attributes: { exclude: ["senha"] } });

const excluirUsuario = (id) => Usuario.destroy({ where: { id } });

const alterarUsuario = async (id, dados) => {
    const [alterados] = await Usuario.update(dados, { where: { id } });
    return alterados;
};

module.exports = {
    obterTodosUsuarios,
    inserirUsuario,
    buscarUsuarioPorId,
    excluirUsuario,
    alterarUsuario,
};
