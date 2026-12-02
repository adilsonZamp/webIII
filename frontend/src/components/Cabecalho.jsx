import { useNavigate } from "react-router-dom";
import { usarAutenticacao } from "../contexts/ContextoAutenticacao";

function Cabecalho() {
    const { usuario, sair } = usarAutenticacao();
    const navegar = useNavigate();
    const encerrarSessao = () => {
        sair();
        navegar("/entrar");
    };

    if (!usuario) return null;

    return (
        <div className="perfil-cabecalho">
            {usuario.foto ? (
                <img
                    className="avatar-cabecalho"
                    src={usuario.foto}
                    alt={usuario.nome}
                    referrerPolicy="no-referrer"
                />
            ) : (
                <span className="avatar-cabecalho">
                    {usuario.nome?.charAt(0).toUpperCase()}
                </span>
            )}
            <div className="informacoes-cabecalho">
                <span className="nome-cabecalho">Olá, {usuario.nome}</span>
                {usuario.email && (
                    <span className="email-cabecalho">{usuario.email}</span>
                )}
            </div>
            <button type="button" onClick={encerrarSessao}>
                Sair
            </button>
        </div>
    );
}

export default Cabecalho;
