import { createContext, useContext, useEffect, useState } from "react";
import * as servicoAutenticacao from "../services/autenticacaoService";

const ContextoAutenticacao = createContext();

export const ProvedorAutenticacao = ({ children }) => {
    const [usuario, definirUsuario] = useState(() => {
        const salvo = localStorage.getItem("usuario");
        try {
            return salvo ? JSON.parse(salvo) : null;
        } catch {
            return null;
        }
    });
    const [carregando, definirCarregando] = useState(
        Boolean(localStorage.getItem("token")),
    );
    const [erro, definirErro] = useState("");

    useEffect(() => {
        if (!localStorage.getItem("token")) return;
        servicoAutenticacao
            .obterSessao()
            .then(({ usuario: usuarioAtual }) => {
                definirUsuario(usuarioAtual);
                localStorage.setItem("usuario", JSON.stringify(usuarioAtual));
            })
            .catch(() => {
                servicoAutenticacao.limparSessao();
                definirUsuario(null);
            })
            .finally(() => definirCarregando(false));
    }, []);

    const entrarComGoogle = async (credencial) => {
        definirCarregando(true);
        definirErro("");
        try {
            const dados = await servicoAutenticacao.entrarComGoogle(credencial);
            servicoAutenticacao.salvarSessao(dados.token, dados.usuario);
            definirUsuario(dados.usuario);
            return true;
        } catch {
            definirErro("Não foi possível entrar com o Google.");
            return false;
        } finally {
            definirCarregando(false);
        }
    };

    const sair = () => {
        servicoAutenticacao.limparSessao();
        definirUsuario(null);
    };

    return (
        <ContextoAutenticacao.Provider
            value={{ usuario, sair, carregando, erro, entrarComGoogle }}
        >
            {children}
        </ContextoAutenticacao.Provider>
    );
};

export const usarAutenticacao = () => useContext(ContextoAutenticacao);
