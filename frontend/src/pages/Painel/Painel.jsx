import { useEffect, useMemo, useState } from "react";
import {
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudLightning,
    CloudRain,
    CloudSnow,
    Droplets,
    Heart,
    LogOut,
    MapPin,
    Search,
    Sun,
    Thermometer,
    Wind,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usarAutenticacao } from "../../contexts/ContextoAutenticacao";
import {
    adicionarFavorito,
    obterAmbienteAtual,
    obterFavoritos,
    removerFavorito,
    buscarCidades,
} from "../../services/ambienteService";
import "./Painel.css";

const indicadores = [
    {
        chave: "temperatura",
        rotulo: "Temperatura",
        unidade: "°C",
        icone: Thermometer,
        tom: "quente",
    },
    {
        chave: "umidade",
        rotulo: "Umidade relativa",
        unidade: "%",
        icone: Droplets,
        tom: "azul",
    },
    {
        chave: "velocidadeVento",
        rotulo: "Velocidade do vento",
        unidade: "km/h",
        icone: Wind,
        tom: "verde",
    },
    {
        chave: "pm25",
        rotulo: "Material particulado PM2.5",
        unidade: "µg/m³",
        icone: Cloud,
        tom: "violeta",
    },
];

const formatarValor = (valor) =>
    valor == null
        ? "—"
        : Number(valor).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const mesmaCidade = (primeira, segunda) =>
    primeira &&
    segunda &&
    Number(primeira.latitude) === Number(segunda.latitude) &&
    Number(primeira.longitude) === Number(segunda.longitude);

const obterCondicaoClima = (codigo) => {
    if (codigo === 0) return { rotulo: "Céu limpo", Icone: Sun };
    if (codigo === 1) return { rotulo: "Predominantemente limpo", Icone: Sun };
    if (codigo === 2) return { rotulo: "Parcialmente nublado", Icone: Cloud };
    if (codigo === 3) return { rotulo: "Nublado", Icone: Cloud };
    if ([45, 48].includes(codigo))
        return { rotulo: "Neblina", Icone: CloudFog };
    if ([51, 53, 55, 56, 57].includes(codigo))
        return { rotulo: "Garoa", Icone: CloudDrizzle };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo))
        return { rotulo: "Chuva", Icone: CloudRain };
    if ([71, 73, 75, 77, 85, 86].includes(codigo))
        return { rotulo: "Neve", Icone: CloudSnow };
    if ([95, 96, 99].includes(codigo))
        return { rotulo: "Trovoadas", Icone: CloudLightning };
    return { rotulo: "Condições variáveis", Icone: Cloud };
};

const formatarDataPrevisao = (data, indice) =>
    indice === 0
        ? "Hoje"
        : new Intl.DateTimeFormat("pt-BR", {
              weekday: "short",
              day: "2-digit",
              month: "short",
          })
              .format(new Date(`${data}T12:00:00`))
              .replace(".", "");

function Painel() {
    const { usuario, sair } = usarAutenticacao();
    const [consulta, definirConsulta] = useState("");
    const [resultados, definirResultados] = useState([]);
    const [sugestoesAbertas, definirSugestoesAbertas] = useState(false);
    const [selecaoConfirmada, definirSelecaoConfirmada] = useState(false);
    const [cidadeSelecionada, definirCidadeSelecionada] = useState(null);
    const [ambiente, definirAmbiente] = useState(null);
    const [favoritos, definirFavoritos] = useState([]);
    const [buscando, definirBuscando] = useState(false);
    const [carregandoAmbiente, definirCarregandoAmbiente] = useState(false);
    const [salvandoFavorito, definirSalvandoFavorito] = useState(false);
    const [erro, definirErro] = useState("");

    useEffect(() => {
        obterFavoritos()
            .then(definirFavoritos)
            .catch(() =>
                definirErro("Não foi possível carregar seus favoritos."),
            );
    }, []);

    const favoritoAtual = useMemo(
        () =>
            favoritos.find((favorito) =>
                mesmaCidade(favorito.cidade, cidadeSelecionada),
            ),
        [favoritos, cidadeSelecionada],
    );

    useEffect(() => {
        const termoBusca = consulta.trim();
        if (selecaoConfirmada || termoBusca.length < 2) return undefined;

        const controlador = new AbortController();
        const temporizador = setTimeout(async () => {
            try {
                const cidades = await buscarCidades(
                    termoBusca,
                    controlador.signal,
                );
                definirResultados(cidades);
                definirSugestoesAbertas(true);
            } catch (erroRequisicao) {
                if (!controlador.signal.aborted) {
                    definirResultados([]);
                    definirSugestoesAbertas(true);
                    definirErro(
                        erroRequisicao.response?.data?.erro ||
                            "Não foi possível pesquisar cidades.",
                    );
                }
            } finally {
                if (!controlador.signal.aborted) definirBuscando(false);
            }
        }, 350);

        return () => {
            clearTimeout(temporizador);
            controlador.abort();
        };
    }, [consulta, selecaoConfirmada]);

    const selecionarCidade = async (cidade) => {
        definirSelecaoConfirmada(true);
        definirConsulta(
            [cidade.nome, cidade.estado].filter(Boolean).join(", "),
        );
        definirCidadeSelecionada(cidade);
        definirResultados([]);
        definirSugestoesAbertas(false);
        definirBuscando(false);
        definirErro("");
        definirCarregandoAmbiente(true);
        try {
            definirAmbiente(await obterAmbienteAtual(cidade));
        } catch (erroRequisicao) {
            definirAmbiente(null);
            definirErro(
                erroRequisicao.response?.data?.erro ||
                    "Não foi possível consultar os indicadores desta cidade.",
            );
        } finally {
            definirCarregandoAmbiente(false);
        }
    };

    const alternarFavorito = async () => {
        if (!cidadeSelecionada) return;
        definirSalvandoFavorito(true);
        definirErro("");
        try {
            if (favoritoAtual) {
                await removerFavorito(favoritoAtual.id);
                definirFavoritos((itens) =>
                    itens.filter((item) => item.id !== favoritoAtual.id),
                );
            } else {
                const favorito = await adicionarFavorito(cidadeSelecionada);
                definirFavoritos((itens) => [
                    ...itens.filter((item) => item.id !== favorito.id),
                    favorito,
                ]);
            }
        } catch (erroRequisicao) {
            definirErro(
                erroRequisicao.response?.data?.erro ||
                    "Não foi possível atualizar seus favoritos.",
            );
        } finally {
            definirSalvandoFavorito(false);
        }
    };

    const formatarNomeCidade = (cidade) =>
        [cidade.nome, cidade.estado].filter(Boolean).join(", ");

    return (
        <main className="painel-pagina">
            <header className="painel-barra-superior">
                <a
                    className="painel-marca"
                    href="/"
                    aria-label="EcoTrack início"
                >
                    <span className="painel-sinal-marca">E</span>
                    <span>EcoTrack</span>
                </a>
                <div className="painel-conta">
                    {usuario?.foto && (
                        <img
                            src={usuario.foto}
                            alt=""
                            className="painel-avatar"
                        />
                    )}
                    <span>{usuario?.nome || "Minha conta"}</span>
                    <Link
                        className="painel-historico-link"
                        to={
                            ambiente?.cidade?.id
                                ? `/historico?cidadeId=${ambiente.cidade.id}`
                                : "/historico"
                        }
                    >
                        Histórico
                    </Link>
                    <button
                        type="button"
                        className="painel-sair"
                        onClick={() => {
                            sair();
                            window.location.assign("/entrar");
                        }}
                        aria-label="Sair"
                    >
                        <LogOut size={17} />
                        <span>Sair</span>
                    </button>
                </div>
            </header>

            <div className="painel-conteudo">
                <section className="painel-introducao">
                    <div>
                        <span className="painel-etiqueta">
                            MONITORAMENTO AMBIENTAL
                        </span>
                        <h1>Seu ambiente, em tempo real.</h1>
                        <p>
                            Pesquise uma cidade para consultar os indicadores
                            disponíveis.
                        </p>
                    </div>
                </section>

                <section
                    className="busca-cidades-painel"
                    aria-label="Pesquisa de cidades"
                >
                    <form
                        className="formulario-busca-cidades"
                        onSubmit={(evento) => evento.preventDefault()}
                    >
                        <Search size={20} aria-hidden="true" />
                        <input
                            value={consulta}
                            onChange={(evento) => {
                                const valor = evento.target.value;
                                definirSelecaoConfirmada(false);
                                definirConsulta(valor);
                                definirResultados([]);
                                definirSugestoesAbertas(false);
                                definirBuscando(valor.trim().length >= 2);
                                definirErro("");
                            }}
                            placeholder="Buscar cidade..."
                            aria-label="Nome da cidade"
                            autoComplete="off"
                        />
                        {buscando && (
                            <span className="estado-busca" role="status">
                                Buscando...
                            </span>
                        )}
                    </form>
                    {sugestoesAbertas && resultados.length > 0 && (
                        <ul
                            className="resultados-cidades"
                            aria-label="Resultados da pesquisa"
                        >
                            {resultados.map((cidade, indice) => (
                                <li
                                    key={`${cidade.nome}-${cidade.latitude}-${cidade.longitude}-${indice}`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => selecionarCidade(cidade)}
                                    >
                                        <MapPin size={17} />
                                        <span>
                                            {formatarNomeCidade(cidade)}
                                            {cidade.pais
                                                ? ` · ${cidade.pais}`
                                                : ""}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {sugestoesAbertas &&
                        resultados.length === 0 &&
                        !buscando &&
                        !erro && (
                            <p className="sem-resultados-cidades">
                                Nenhuma cidade encontrada para essa busca.
                            </p>
                        )}
                </section>

                {erro && (
                    <p className="painel-erro" role="alert">
                        {erro}
                    </p>
                )}

                <section
                    className="painel-previsao"
                    aria-label="Previsão do tempo"
                >
                    <header className="previsao-cabecalho">
                        <div>
                            <span className="painel-etiqueta">
                                PREVISÃO DO TEMPO
                            </span>
                            <h2>
                                {cidadeSelecionada
                                    ? `Próximos dias em ${cidadeSelecionada.nome}`
                                    : "Previsão para sua cidade"}
                            </h2>
                        </div>
                        <span className="previsao-fonte">Open-Meteo</span>
                    </header>

                    {carregandoAmbiente ? (
                        <p className="previsao-vazio" role="status">
                            Carregando previsão...
                        </p>
                    ) : !cidadeSelecionada ? (
                        <p className="previsao-vazio">
                            Pesquise e selecione uma cidade para consultar a
                            previsão.
                        </p>
                    ) : ambiente?.previsaoTempo?.length ? (
                        <div className="grade-previsao">
                            {ambiente.previsaoTempo.map((dia, indice) => {
                                const { rotulo, Icone } = obterCondicaoClima(
                                    dia.codigoTempo,
                                );
                                return (
                                    <article
                                        className="previsao-dia"
                                        key={dia.data}
                                    >
                                        <time dateTime={dia.data}>
                                            {formatarDataPrevisao(
                                                dia.data,
                                                indice,
                                            )}
                                        </time>
                                        <Icone
                                            className="icone-clima-previsao"
                                            size={27}
                                            aria-hidden="true"
                                        />
                                        <span className="previsao-condicao">
                                            {rotulo}
                                        </span>
                                        <div className="previsao-temperaturas">
                                            <strong>
                                                {formatarValor(
                                                    dia.temperaturaMaxima,
                                                )}
                                                °
                                            </strong>
                                            <span>
                                                {formatarValor(
                                                    dia.temperaturaMinima,
                                                )}
                                                °
                                            </span>
                                        </div>
                                        <span className="previsao-chuva">
                                            Chuva:{" "}
                                            {formatarValor(
                                                dia.probabilidadePrecipitacao,
                                            )}
                                            %
                                        </span>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="previsao-vazio">
                            A previsão não está disponível para esta cidade no
                            momento.
                        </p>
                    )}
                </section>

                <div className="painel-grade-principal">
                    <section className="painel-observacao">
                        <div className="observacao-cabecalho">
                            <div>
                                <span className="painel-etiqueta">
                                    CIDADE SELECIONADA
                                </span>
                                <h2>
                                    {cidadeSelecionada
                                        ? formatarNomeCidade(cidadeSelecionada)
                                        : "Pesquise uma cidade"}
                                </h2>
                            </div>
                            {cidadeSelecionada && (
                                <button
                                    type="button"
                                    className={`alternar-favorito ${favoritoAtual ? "favorito-ativo" : ""}`}
                                    onClick={alternarFavorito}
                                    disabled={salvandoFavorito}
                                >
                                    <Heart
                                        size={18}
                                        fill={
                                            favoritoAtual
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                    {salvandoFavorito
                                        ? "Salvando..."
                                        : favoritoAtual
                                          ? "Remover dos favoritos"
                                          : "Adicionar aos favoritos"}
                                </button>
                            )}
                        </div>

                        <div className="grade-indicadores">
                            {indicadores.map(
                                ({
                                    chave,
                                    rotulo,
                                    unidade,
                                    icone: Icone,
                                    tom,
                                }) => {
                                    const indicador =
                                        ambiente?.indicadores?.[chave];
                                    const indisponivel =
                                        chave === "pm25" &&
                                        indicador?.valor == null &&
                                        indicador?.motivoIndisponibilidade;
                                    return (
                                        <article
                                            className="cartao-indicador"
                                            key={chave}
                                        >
                                            <div
                                                className={`icone-indicador ${tom}`}
                                            >
                                                <Icone
                                                    size={20}
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <span className="indicador-rotulo">
                                                {rotulo}
                                            </span>
                                            <strong className="indicador-valor">
                                                {carregandoAmbiente
                                                    ? "…"
                                                    : formatarValor(
                                                          indicador?.valor,
                                                      )}
                                                <small>
                                                    {indicador?.valor == null
                                                        ? ""
                                                        : unidade}
                                                </small>
                                            </strong>
                                            {indisponivel && (
                                                <span className="indicador-nota">
                                                    {
                                                        indicador.motivoIndisponibilidade
                                                    }
                                                </span>
                                            )}
                                            {chave === "pm25" &&
                                                indicador?.observadoEm && (
                                                    <span className="indicador-nota">
                                                        {indicador.estacao
                                                            ? `${indicador.estacao} · `
                                                            : ""}
                                                        Leitura de{" "}
                                                        {new Date(
                                                            indicador.observadoEm,
                                                        ).toLocaleString(
                                                            "pt-BR",
                                                        )}
                                                    </span>
                                                )}
                                            {!cidadeSelecionada && (
                                                <span className="indicador-nota">
                                                    Selecione uma cidade para
                                                    consultar
                                                </span>
                                            )}
                                        </article>
                                    );
                                },
                            )}
                        </div>

                        <footer className="observacao-rodape">
                            <span>
                                {ambiente?.atualizadoEm
                                    ? `Última atualização: ${new Date(ambiente.atualizadoEm).toLocaleString("pt-BR")}`
                                    : carregandoAmbiente
                                      ? "Atualizando indicadores…"
                                      : "Aguardando consulta"}
                            </span>
                            <span>
                                Clima: Open-Meteo · Qualidade do ar: OpenAQ
                            </span>
                        </footer>
                    </section>

                    <aside className="painel-favoritos">
                        <div className="favoritos-cabecalho">
                            <div>
                                <span className="painel-etiqueta">
                                    SUAS CIDADES
                                </span>
                                <h2>Favoritos</h2>
                            </div>
                            <Heart size={19} />
                        </div>
                        {favoritos.length === 0 ? (
                            <p className="favoritos-vazio">
                                As cidades que você favoritar aparecerão aqui.
                            </p>
                        ) : (
                            <ul className="lista-favoritos">
                                {favoritos.map((favorito) => (
                                    <li key={favorito.id}>
                                        <button
                                            type="button"
                                            className={
                                                mesmaCidade(
                                                    favorito.cidade,
                                                    cidadeSelecionada,
                                                )
                                                    ? "selecionado"
                                                    : ""
                                            }
                                            onClick={() =>
                                                selecionarCidade(
                                                    favorito.cidade,
                                                )
                                            }
                                        >
                                            <MapPin size={16} />
                                            <span>
                                                {formatarNomeCidade(
                                                    favorito.cidade,
                                                )}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </aside>
                </div>

                <p className="painel-creditos">
                    Informações fornecidas por{" "}
                    <a
                        href="https://open-meteo.com/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Open-Meteo
                    </a>{" "}
                    e{" "}
                    <a
                        href="https://openaq.org/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        OpenAQ
                    </a>
                    .
                </p>
            </div>
        </main>
    );
}

export default Painel;
