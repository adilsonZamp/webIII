import clienteApi from "./api";

export const listarUsuarios = async () => {
    const resposta = await clienteApi.get("/usuarios");
    return resposta.data.dados;
};

export const criarUsuario = async (dados) => {
    const resposta = await clienteApi.post("/usuarios/criar", dados);
    return resposta.data.dados;
};

export const obterUsuario = async (idUsuario) => {
    const resposta = await clienteApi.get(`/usuarios/${idUsuario}`);
    return resposta.data.dados;
};

export const alterarUsuario = async (idUsuario, dados) => {
    const resposta = await clienteApi.patch(`/usuarios/${idUsuario}`, dados);
    return resposta.data;
};

export const excluirUsuario = async (idUsuario) => {
    const resposta = await clienteApi.delete(`/usuarios/${idUsuario}`);
    return resposta.data;
};
