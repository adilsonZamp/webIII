import { useEffect, useState } from "react";
import { criarUsuario, listarUsuarios } from "../../services/usuariosService";
import "./Usuarios.css";

function Usuarios() {
    const [modalAberto, definirModalAberto] = useState(false);
    const [usuarios, definirUsuarios] = useState([]);
    const [formulario, definirFormulario] = useState({
        nome: "",
        email: "",
        senha: "",
    });
    const [carregando, definirCarregando] = useState(true);
    const [erro, definirErro] = useState("");

    const alterarCampo = (evento) => {
        const { name: nomeCampo, value: valorCampo } = evento.target;
        definirFormulario((anterior) => ({
            ...anterior,
            [nomeCampo]: valorCampo,
        }));
    };

    const carregarUsuarios = async () => {
        try {
            definirUsuarios(await listarUsuarios());
            definirErro("");
        } catch (erroRequisicao) {
            definirErro(
                erroRequisicao.response?.data?.erro ||
                    erroRequisicao.message ||
                    "Erro ao buscar usuários.",
            );
        } finally {
            definirCarregando(false);
        }
    };

    const salvarUsuario = async (evento) => {
        evento.preventDefault();
        try {
            await criarUsuario(formulario);
            definirFormulario({ nome: "", email: "", senha: "" });
            definirModalAberto(false);
            await carregarUsuarios();
        } catch (erroRequisicao) {
            definirErro(
                erroRequisicao.response?.data?.erro ||
                    erroRequisicao.message ||
                    "Erro ao criar usuário.",
            );
        }
    };

    useEffect(() => {
        carregarUsuarios();
    }, []);

    return (
        <main className="pagina-usuarios">
            <section className="cabecalho-usuarios">
                <div>
                    <span className="etiqueta-usuarios">GERENCIAMENTO</span>
                    <h1>Lista de usuários</h1>
                    <p>Consulte e gerencie os usuários cadastrados.</p>
                </div>
                <button
                    className="botao-primario-usuarios"
                    onClick={() => definirModalAberto(true)}
                    type="button"
                >
                    Novo usuário
                </button>
            </section>

            {modalAberto && (
                <div
                    className="sobreposicao-modal-usuarios"
                    onClick={() => definirModalAberto(false)}
                >
                    <div
                        className="modal-usuarios"
                        onClick={(evento) => evento.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="fechar-modal-usuarios"
                            onClick={() => definirModalAberto(false)}
                            aria-label="Fechar"
                        >
                            ×
                        </button>
                        <span className="etiqueta-usuarios">NOVO CADASTRO</span>
                        <h2 className="titulo-modal-usuarios">
                            Cadastrar usuário
                        </h2>
                        <form
                            className="formulario-modal-usuarios"
                            onSubmit={salvarUsuario}
                        >
                            <label className="rotulo-modal-usuarios">
                                Nome:
                                <input
                                    className="campo-modal-usuarios"
                                    type="text"
                                    name="nome"
                                    value={formulario.nome}
                                    onChange={alterarCampo}
                                    autoFocus
                                    required
                                />
                            </label>
                            <label className="rotulo-modal-usuarios">
                                Email:
                                <input
                                    className="campo-modal-usuarios"
                                    type="email"
                                    name="email"
                                    value={formulario.email}
                                    onChange={alterarCampo}
                                    required
                                />
                            </label>
                            <label className="rotulo-modal-usuarios">
                                Senha:
                                <input
                                    className="campo-modal-usuarios"
                                    type="password"
                                    name="senha"
                                    value={formulario.senha}
                                    onChange={alterarCampo}
                                    required
                                />
                            </label>
                            <div className="acoes-modal-usuarios">
                                <button
                                    type="submit"
                                    className="botao-primario-usuarios"
                                >
                                    Salvar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {carregando && (
                <div className="mensagem-usuarios">Carregando usuários...</div>
            )}
            {erro && (
                <div
                    className="mensagem-usuarios erro-mensagem-usuarios"
                    role="alert"
                >
                    Ops! {erro}
                </div>
            )}
            {!carregando && !erro && usuarios.length === 0 && (
                <div className="mensagem-usuarios">
                    Nenhum usuário encontrado no momento.
                </div>
            )}
            {!carregando && !erro && usuarios.length > 0 && (
                <ul className="lista-usuarios">
                    {usuarios.map((usuario) => (
                        <li key={usuario.id} className="cartao-usuario">
                            <div
                                className="avatar-cartao-usuario"
                                aria-hidden="true"
                            >
                                {usuario.nome
                                    ?.trim()
                                    ?.charAt(0)
                                    ?.toUpperCase() || "?"}
                            </div>
                            <div className="informacoes-cartao-usuario">
                                <span className="nome-cartao-usuario">
                                    {usuario.nome}
                                </span>
                                <span className="email-cartao-usuario">
                                    {usuario.email}
                                </span>
                            </div>
                            <div className="selo-id-usuario">
                                ID #{usuario.id}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}

export default Usuarios;
