import { Navigate } from "react-router-dom";
import { usarAutenticacao } from "../contexts/ContextoAutenticacao";

function RotaPrivada({ children, perfilNecessario }) {
    const { usuario, carregando } = usarAutenticacao();

    if (carregando) return <p role="status">Carregando sessão...</p>;
    if (!usuario) return <Navigate to="/entrar" replace />;
    if (perfilNecessario && usuario.perfil !== perfilNecessario)
        return <Navigate to="/sem-permissao" replace />;
    return children;
}

export default RotaPrivada;
