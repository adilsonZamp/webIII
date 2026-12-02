import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarUsuario } from "../../services/usuariosService";
import "../Entrar/Autenticacao.css";

function Registrar() {
    const [formulario, definirFormulario] = useState({
        nome: "",
        email: "",
        senha: "",
    });
    const [carregando, definirCarregando] = useState(false);
    const [erro, definirErro] = useState("");
    const navegar = useNavigate();

    const alterarCampo = (evento) => {
        const { name: nomeCampo, value: valorCampo } = evento.target;
        definirFormulario((anterior) => ({
            ...anterior,
            [nomeCampo]: valorCampo,
        }));
    };

    const criarConta = async (evento) => {
        evento.preventDefault();
        definirCarregando(true);
        definirErro("");
        try {
            await criarUsuario(formulario);
            navegar("/entrar");
        } catch (erroRequisicao) {
            definirErro(
                erroRequisicao.response?.data?.erro ||
                    "Não foi possível criar sua conta.",
            );
        } finally {
            definirCarregando(false);
        }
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
                        <span className="rotulo-destaque">NOVO POR AQUI?</span>
                        <h2>Seu espaço começa com uma conta.</h2>
                    </div>
                    <div className="rodape-destaque">
                        SIMPLES · SEGURO · CONECTADO
                    </div>
                </aside>
                <div className="conteudo-autenticacao">
                    <div className="formulario-autenticacao">
                        <span className="rotulo-autenticacao">
                            CRIE SEU ACESSO
                        </span>
                        <h1>Criar conta</h1>
                        <p className="descricao-autenticacao">
                            Preencha seus dados para começar.
                        </p>
                        <form
                            className="formulario-conta"
                            onSubmit={criarConta}
                        >
                            <label className="campo-autenticacao">
                                <span>Nome</span>
                                <input
                                    type="text"
                                    name="nome"
                                    autoComplete="name"
                                    required
                                    value={formulario.nome}
                                    onChange={alterarCampo}
                                />
                            </label>
                            <label className="campo-autenticacao">
                                <span>Email</span>
                                <input
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    required
                                    value={formulario.email}
                                    onChange={alterarCampo}
                                />
                            </label>
                            <label className="campo-autenticacao">
                                <span>Senha</span>
                                <input
                                    type="password"
                                    name="senha"
                                    autoComplete="new-password"
                                    required
                                    value={formulario.senha}
                                    onChange={alterarCampo}
                                />
                            </label>
                            {erro && (
                                <p className="erro-autenticacao" role="alert">
                                    {erro}
                                </p>
                            )}
                            <button
                                className="botao-enviar-autenticacao"
                                type="submit"
                                disabled={carregando}
                            >
                                {carregando
                                    ? "Criando conta..."
                                    : "Criar conta"}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Registrar;
