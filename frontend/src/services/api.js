import axios from "axios";

const clienteApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    timeout: 25000,
});

clienteApi.interceptors.request.use((configuracao) => {
    const tokenAutenticacao = localStorage.getItem("token");
    if (tokenAutenticacao)
        configuracao.headers.Authorization = `Bearer ${tokenAutenticacao}`;
    return configuracao;
});

clienteApi.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        if (erro.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            window.location.href = "/entrar";
        }
        return Promise.reject(erro);
    },
);

export default clienteApi;
