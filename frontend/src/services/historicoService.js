import clienteApi from "./api";

export const listarCidadesDisponiveis = async () => {
    const resposta = await clienteApi.get("/historico/cidades");
    return resposta.data.dados;
};

export const obterHistorico = async (idCidade, dias) => {
    const resposta = await clienteApi.get("/historico", {
        params: { idCidade, dias },
    });
    return resposta.data;
};
