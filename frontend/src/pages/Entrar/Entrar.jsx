import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { usarAutenticacao } from "../../contexts/ContextoAutenticacao";
import "./Autenticacao.css";

function Entrar() {
    const { carregando, erro, entrarComGoogle } = usarAutenticacao();
    const navegar = useNavigate();

    const autenticarComGoogle = async ({ credential: credencial }) => {
        if (credencial && (await entrarComGoogle(credencial))) navegar("/");
    };

    return (
        <main className="pagina-autenticacao">
            <section className="painel-autenticacao">
                <aside className="destaque-autenticacao" aria-hidden="true">
                    <div className="marca-autenticacao">
                        <span className="marca-autenticacao-sinal">
                            <span />
                        </span>
                        <span>ECOTRACK</span>
                    </div>
                    <div className="orbita-destaque orbita-primeira" />
                    <div className="orbita-destaque orbita-segunda" />
                    <div className="texto-destaque">
                        <span className="rotulo-destaque">
                            MONITORAMENTO AMBIENTAL
                        </span>
                        <h2>Dados ambientais para cidades mais conscientes.</h2>
                    </div>
                    <div className="rodape-destaque">
                        CLIMA · QUALIDADE DO AR · CIDADES
                    </div>
                </aside>
                <div className="conteudo-autenticacao">
                    <div className="formulario-autenticacao">
                        <span className="rotulo-autenticacao">
                            BEM-VINDO AO ECOTRACK
                        </span>
                        <h1>Entrar</h1>
                        <p className="descricao-autenticacao">
                            Acesse com sua conta Google para acompanhar os
                            indicadores ambientais.
                        </p>
                        {erro && (
                            <p className="erro-autenticacao" role="alert">
                                {erro}
                            </p>
                        )}
                        <div className="autenticacao-google">
                            {carregando ? (
                                <p role="status">Verificando sessão...</p>
                            ) : (
                                <GoogleLogin
                                    onSuccess={autenticarComGoogle}
                                    onError={() => {}}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Entrar;
