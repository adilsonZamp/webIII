import { createContext, useContext, useEffect, useState } from "react";
import * as authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(() => {
        const salvo = localStorage.getItem('usuario');
        try { return salvo ? JSON.parse(salvo) : null; } catch { return null; }
    })

    const [carregando, setCarregando] = useState(Boolean(localStorage.getItem('token')));
    const [erro, setErro] = useState('');

    useEffect(() => {
        if (!localStorage.getItem('token')) return;
        authService.getSession()
            .then(({ usuario: atual }) => {
                setUsuario(atual);
                localStorage.setItem('usuario', JSON.stringify(atual));
            })
            .catch(() => {
                authService.limparSessao();
                setUsuario(null);
            })
            .finally(() => setCarregando(false));
    }, []);

    const entrarComGoogle = async (credentials) => {
        setCarregando(true);
        setErro('');

        try {
            const dados = await authService.loginGoogle(credentials);
            authService.salvarSessao(dados.token, dados.usuario);
            setUsuario(dados.usuario);
            return true;
        } catch {
            setErro('Não foi possível entrar com o Google');
            return false;
        } finally {
            setCarregando(false);
        }
    }

    const sair = () => {
        authService.limparSessao();
        setUsuario(null);    
    }

    return (
        <AuthContext.Provider
            value={{ usuario, sair, carregando, erro, entrarComGoogle}}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
