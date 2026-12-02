import clienteApi from "./api";

export const buscarCidades = async (consulta, sinal) => {
    const resposta = await clienteApi.get("/cidades/busca", {
        params: { consulta },
        signal: sinal,
    });
    return resposta.data.dados;
};

export const obterAmbienteAtual = async (cidade) => {
    const resposta = await clienteApi.get("/ambiente/atual", {
        params: {
            latitude: cidade.latitude,
            longitude: cidade.longitude,
            nome: cidade.nome,
            estado: cidade.estado || undefined,
        },
    });
    return resposta.data;
};

export const obterFavoritos = async () => {
    const resposta = await clienteApi.get("/favoritos");
    return resposta.data.dados;
};

export const adicionarFavorito = async (cidade) => {
    const resposta = await clienteApi.post("/favoritos", cidade);
    return resposta.data.dados;
};

export const removerFavorito = async (idFavorito) => {
    await clienteApi.delete(`/favoritos/${idFavorito}`);
};
