const { Cidade, Favorito } = require("../models/associations");

const incluirCidade = [
    {
        model: Cidade,
        as: "cidade",
        attributes: ["id", "nome", "estado", "latitude", "longitude"],
    },
];

const obterPorUsuario = (idUsuario) =>
    Favorito.findAll({
        where: { idUsuario },
        include: incluirCidade,
        order: [["criadoEm", "DESC"]],
    });

const adicionarParaUsuario = async (idUsuario, entrada) => {
    if (entrada.idCidade) {
        const cidade = await Cidade.findByPk(entrada.idCidade);
        if (!cidade) {
            const erro = new Error("Cidade não encontrada.");
            erro.statusCode = 404;
            throw erro;
        }
        const [favorito] = await Favorito.findOrCreate({
            where: { idUsuario, idCidade: cidade.id },
        });
        return favorito.reload({ include: incluirCidade });
    }

    const nome = String(entrada.nome || "").trim();
    const latitude = Number(entrada.latitude);
    const longitude = Number(entrada.longitude);
    if (
        !nome ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
    ) {
        const erro = new Error("Informe uma cidade e coordenadas válidas.");
        erro.statusCode = 400;
        throw erro;
    }

    const [cidade] = await Cidade.findOrCreate({
        where: { latitude, longitude },
        defaults: { nome, estado: entrada.estado || null, latitude, longitude },
    });
    const [favorito] = await Favorito.findOrCreate({
        where: { idUsuario, idCidade: cidade.id },
    });
    return favorito.reload({ include: incluirCidade });
};

const removerParaUsuario = async (idUsuario, id) => {
    const excluidos = await Favorito.destroy({ where: { id, idUsuario } });
    return excluidos > 0;
};

module.exports = { obterPorUsuario, adicionarParaUsuario, removerParaUsuario };
