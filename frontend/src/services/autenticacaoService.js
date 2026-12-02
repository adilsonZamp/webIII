import clienteApi from "./api";

export const entrarComGoogle = async (credencial) => {
    const resposta = await clienteApi.post("/autenticacao/google", {
        credencial,
    });
    return resposta.data;
};

export const obterSessao = async () => {
    const resposta = await clienteApi.get("/autenticacao/sessao");
    return resposta.data;
};

export const salvarSessao = (token, usuario) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
};

export const limparSessao = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
};
