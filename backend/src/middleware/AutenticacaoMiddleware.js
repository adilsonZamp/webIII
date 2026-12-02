const jwt = require("jsonwebtoken");

const autenticar = (requisicao, resposta, proximaFuncao) => {
    const cabecalho = requisicao.headers.authorization;
    if (!cabecalho)
        return resposta.status(401).json({ erro: "Token não enviado." });

    const token = cabecalho.split(" ")[1];
    try {
        requisicao.usuario = jwt.verify(token, process.env.JWT_SECRET);
        return proximaFuncao();
    } catch {
        return resposta
            .status(401)
            .json({ erro: "Token inválido ou expirado." });
    }
};

const autorizar =
    (...perfisPermitidos) =>
    (requisicao, resposta, proximaFuncao) => {
        if (!perfisPermitidos.includes(requisicao.usuario.perfil)) {
            return resposta.status(403).json({ erro: "Acesso negado." });
        }
        return proximaFuncao();
    };

module.exports = { autenticar, autorizar };
