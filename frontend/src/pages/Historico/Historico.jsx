import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    listarCidadesDisponiveis,
    obterHistorico,
} from "../../services/historicoService";
import "./Historico.css";

const seriesIndicadores = [
    {
        campo: "temperatura",
        rotulo: "Temperatura",
        unidade: "°C",
        cor: "#d57b42",
    },
    {
        campo: "velocidadeVento",
        rotulo: "Velocidade do vento",
        unidade: "km/h",
        cor: "#458361",
    },
    {
        campo: "umidadeRelativa",
        rotulo: "Umidade relativa",
        unidade: "%",
        cor: "#4585b7",
    },
    { campo: "pm25", rotulo: "PM2.5", unidade: "µg/m³", cor: "#8065a7" },
];

const formatarValor = (valor) =>
    valor == null
        ? "—"
        : Number(valor).toLocaleString("pt-BR", { maximumFractionDigits: 2 });

const formatarData = (valor) =>
    new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(valor));

const formatarDataEixo = (valor) =>
    new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
    }).format(new Date(valor));

const nomeDaCidade = (cidade) =>
    [cidade.nome, cidade.estado].filter(Boolean).join(", ");

const agregarLeiturasDoGrafico = (leituras, dias) => {
    const intervalo = dias <= 7 ? 4 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const grupos = new Map();

    for (const leitura of leituras) {
        const instante = Date.parse(leitura.observadoEm);
        if (!Number.isFinite(instante)) continue;
        const inicioIntervalo = Math.floor(instante / intervalo) * intervalo;
        if (!grupos.has(inicioIntervalo)) {
            grupos.set(inicioIntervalo, {
                somas: Object.fromEntries(
                    seriesIndicadores.map(({ campo }) => [campo, 0]),
                ),
                quantidades: Object.fromEntries(
                    seriesIndicadores.map(({ campo }) => [campo, 0]),
                ),
            });
        }

        const grupo = grupos.get(inicioIntervalo);
        for (const { campo } of seriesIndicadores) {
            const valor =
                leitura[campo] == null ? null : Number(leitura[campo]);
            if (valor == null || !Number.isFinite(valor)) continue;
            grupo.somas[campo] += valor;
            grupo.quantidades[campo] += 1;
        }
    }

    return [...grupos.entries()]
        .sort(([primeiro], [segundo]) => primeiro - segundo)
        .map(([instante, grupo]) => {
            const leitura = {
                id: new Date(instante).toISOString(),
                observadoEm: new Date(instante).toISOString(),
            };
            for (const { campo } of seriesIndicadores) {
                leitura[campo] = grupo.quantidades[campo]
                    ? grupo.somas[campo] / grupo.quantidades[campo]
                    : null;
            }
            return leitura;
        });
};

function GraficoDeLinhas({ leituras, estacaoPm25, dias }) {
    const leiturasGrafico = agregarLeiturasDoGrafico(leituras, dias);
    const seriesComEscalas = seriesIndicadores.map((serie) => {
        const valores = leiturasGrafico
            .map((leitura) => leitura[serie.campo])
            .filter((valor) => valor != null && Number.isFinite(Number(valor)))
            .map(Number);

        if (valores.length === 0) {
            return { ...serie, escala: null };
        }

        if (serie.campo === "umidadeRelativa") {
            return {
                ...serie,
                escala: {
                    minimo: 0,
                    maximo: 100,
                    marcas: [0, 25, 50, 75, 100],
                },
            };
        }

        let minimo = serie.campo === "temperatura" ? Math.min(...valores) : 0;
        let maximo = Math.max(...valores);

        if (serie.campo === "temperatura") {
            const amplitude = maximo - minimo;
            const margem =
                amplitude === 0
                    ? Math.max(Math.abs(maximo) * 0.1, 1)
                    : amplitude * 0.08;
            minimo -= margem;
            maximo += margem;
        } else {
            maximo = maximo > 0 ? maximo * 1.08 : 1;
        }

        const passoBruto = (maximo - minimo) / 4;
        const magnitude = 10 ** Math.floor(Math.log10(passoBruto));
        const proporcaoPasso = passoBruto / magnitude;
        const fatorPasso =
            [1, 2, 2.5, 5, 10].find((fator) => fator >= proporcaoPasso) || 10;
        const passo = fatorPasso * magnitude;
        const minimoEscala =
            serie.campo === "temperatura"
                ? Math.floor(minimo / passo) * passo
                : 0;
        const maximoEscala = Math.ceil(maximo / passo) * passo;
        const marcas = [];

        for (
            let valor = minimoEscala;
            valor <= maximoEscala + passo * 0.001;
            valor += passo
        ) {
            marcas.push(Number(valor.toFixed(6)));
        }

        return {
            ...serie,
            escala: {
                minimo: minimoEscala,
                maximo: maximoEscala,
                marcas,
            },
        };
    });

    const largura = 960;
    const alturaFaixa = 98;
    const espacoEntreFaixas = 18;
    const margem = { superior: 16, direita: 18, inferior: 34, esquerda: 104 };
    const altura =
        margem.superior +
        seriesComEscalas.length * alturaFaixa +
        (seriesComEscalas.length - 1) * espacoEntreFaixas +
        margem.inferior;
    const larguraGrafico = largura - margem.esquerda - margem.direita;
    const primeiroInstante = Date.parse(leiturasGrafico[0]?.observadoEm);
    const ultimoInstante = Date.parse(
        leiturasGrafico[leiturasGrafico.length - 1]?.observadoEm,
    );
    const intervaloTotal = ultimoInstante - primeiroInstante;
    const datasMarcadas = new Set();
    const marcacoesEixoX = Array.from(
        { length: Math.min(7, leiturasGrafico.length) },
        (_, indice) => {
            const quantidade = Math.min(7, leiturasGrafico.length);
            const proporcao =
                quantidade === 1 ? 0.5 : indice / (quantidade - 1);
            const instante = primeiroInstante + intervaloTotal * proporcao;
            const rotulo = formatarDataEixo(instante);
            if (datasMarcadas.has(rotulo)) return null;
            datasMarcadas.add(rotulo);
            return {
                proporcao,
                x: margem.esquerda + larguraGrafico * proporcao,
                rotulo,
            };
        },
    ).filter(Boolean);

    const faixas = seriesComEscalas.map((serie, indice) => {
        const topoFaixa =
            margem.superior + indice * (alturaFaixa + espacoEntreFaixas);
        const topoGrafico = topoFaixa + 19;
        const baseGrafico = topoFaixa + alturaFaixa - 8;
        const alturaGrafico = baseGrafico - topoGrafico;

        if (!serie.escala) {
            return {
                ...serie,
                topoFaixa,
                topoGrafico,
                baseGrafico,
                alturaGrafico,
                marcas: [],
                segmentos: [],
            };
        }

        let pontosAtuais = [];
        const segmentos = [];
        const pontos = leiturasGrafico.map((leitura) => {
            const valor =
                leitura[serie.campo] == null
                    ? null
                    : Number(leitura[serie.campo]);
            if (valor == null || !Number.isFinite(valor)) return null;

            const proporcaoTempo =
                intervaloTotal === 0
                    ? 0.5
                    : (Date.parse(leitura.observadoEm) - primeiroInstante) /
                      intervaloTotal;
            const proporcaoValor =
                (valor - serie.escala.minimo) /
                (serie.escala.maximo - serie.escala.minimo);
            return {
                x: margem.esquerda + proporcaoTempo * larguraGrafico,
                y: baseGrafico - proporcaoValor * alturaGrafico,
            };
        });

        for (const ponto of pontos) {
            if (ponto) {
                pontosAtuais.push(ponto);
            } else if (pontosAtuais.length > 0) {
                segmentos.push(pontosAtuais);
                pontosAtuais = [];
            }
        }
        if (pontosAtuais.length > 0) segmentos.push(pontosAtuais);

        return {
            ...serie,
            topoFaixa,
            topoGrafico,
            baseGrafico,
            alturaGrafico,
            marcas: serie.escala.marcas.map((valor) => ({
                valor,
                y:
                    baseGrafico -
                    ((valor - serie.escala.minimo) /
                        (serie.escala.maximo - serie.escala.minimo)) *
                        alturaGrafico,
            })),
            segmentos,
        };
    });

    return (
        <div className="historico-grafico-conteudo">
            <svg
                className="historico-grafico"
                viewBox={"0 0 " + largura + " " + altura}
                role="img"
                aria-label="Gráficos separados de temperatura, umidade, vento e PM2.5, cada um com sua própria escala e unidade"
            >
                {marcacoesEixoX.map((marcacao, indice) => (
                    <line
                        key={"data-" + indice}
                        x1={marcacao.x}
                        x2={marcacao.x}
                        y1={faixas[0].topoGrafico}
                        y2={faixas[faixas.length - 1].baseGrafico}
                        className="historico-grade-vertical"
                    />
                ))}
                {faixas.map((serie, indice) => (
                    <g key={serie.campo}>
                        <text
                            x={margem.esquerda}
                            y={serie.topoFaixa + 11}
                            fill={serie.cor}
                            className="historico-serie-rotulo"
                        >
                            {serie.rotulo} ({serie.unidade})
                        </text>
                        {serie.escala ? (
                            <>
                                {serie.marcas.map((marca) => (
                                    <g key={serie.campo + "-" + marca.valor}>
                                        <line
                                            x1={margem.esquerda}
                                            x2={largura - margem.direita}
                                            y1={marca.y}
                                            y2={marca.y}
                                            className="historico-grade"
                                        />
                                        <text
                                            x={margem.esquerda - 10}
                                            y={marca.y + 4}
                                            textAnchor="end"
                                            className="historico-eixo-rotulo"
                                        >
                                            {Number(marca.valor).toLocaleString(
                                                "pt-BR",
                                                { maximumFractionDigits: 2 },
                                            )}
                                        </text>
                                    </g>
                                ))}
                                {serie.segmentos.map(
                                    (segmento, indiceSegmento) => {
                                        const caminho = segmento
                                            .map(
                                                (ponto, indicePonto) =>
                                                    (indicePonto === 0
                                                        ? "M"
                                                        : "L") +
                                                    " " +
                                                    ponto.x +
                                                    " " +
                                                    ponto.y,
                                            )
                                            .join(" ");
                                        return segmento.length > 1 ? (
                                            <path
                                                key={
                                                    serie.campo +
                                                    "-linha-" +
                                                    indiceSegmento
                                                }
                                                d={caminho}
                                                stroke={serie.cor}
                                                className="historico-linha"
                                            />
                                        ) : segmento.length === 1 ? (
                                            <circle
                                                key={
                                                    serie.campo +
                                                    "-ponto-" +
                                                    indiceSegmento
                                                }
                                                cx={segmento[0].x}
                                                cy={segmento[0].y}
                                                r="2.5"
                                                fill={serie.cor}
                                            />
                                        ) : null;
                                    },
                                )}
                            </>
                        ) : (
                            <text
                                x={margem.esquerda}
                                y={serie.topoGrafico + serie.alturaGrafico / 2}
                                className="historico-eixo-rotulo"
                            >
                                Sem dados para este período
                            </text>
                        )}
                    </g>
                ))}
                {marcacoesEixoX.map((marcacao, indice) => (
                    <text
                        key={"rotulo-data-" + indice}
                        x={marcacao.x}
                        y={altura - 8}
                        textAnchor={
                            indice === 0
                                ? "start"
                                : indice === marcacoesEixoX.length - 1
                                  ? "end"
                                  : "middle"
                        }
                        className="historico-eixo-rotulo"
                    >
                        {marcacao.rotulo}
                    </text>
                ))}
            </svg>
            <p className="historico-nota-grafico">
                Cada faixa usa valores reais e sua própria unidade. O gráfico
                resume os dados em médias{" "}
                {dias <= 7 ? "a cada quatro horas" : "diárias"}; a tabela mantém
                os registros horários. O clima vem da série de modelos da
                Open-Meteo
                {estacaoPm25
                    ? "; PM2.5 vem da estação " + estacaoPm25 + " da OpenAQ"
                    : ""}
                .
            </p>
        </div>
    );
}
function Historico() {
    const [parametrosUrl] = useSearchParams();
    const [cidades, definirCidades] = useState([]);
    const [idCidade, definirIdCidade] = useState("");
    const [dias, definirDias] = useState(30);
    const [historico, definirHistorico] = useState(null);
    const [carregandoCidades, definirCarregandoCidades] = useState(true);
    const [carregandoHistorico, definirCarregandoHistorico] = useState(false);
    const [erro, definirErro] = useState("");

    useEffect(() => {
        let ativo = true;
        listarCidadesDisponiveis()
            .then((resultado) => {
                if (!ativo) return;
                definirCidades(resultado);
                const idSolicitado = parametrosUrl.get("cidadeId");
                const cidadeSolicitada = resultado.find(
                    (cidade) => String(cidade.id) === idSolicitado,
                );
                definirIdCidade(
                    String(cidadeSolicitada?.id ?? resultado[0]?.id ?? ""),
                );
            })
            .catch((erroRequisicao) => {
                if (ativo)
                    definirErro(
                        erroRequisicao.response?.data?.erro ||
                            "Não foi possível carregar as cidades.",
                    );
            })
            .finally(() => {
                if (ativo) definirCarregandoCidades(false);
            });
        return () => {
            ativo = false;
        };
    }, [parametrosUrl]);

    useEffect(() => {
        if (!idCidade) {
            definirHistorico(null);
            return undefined;
        }

        let ativo = true;
        definirCarregandoHistorico(true);
        definirHistorico(null);
        definirErro("");
        obterHistorico(idCidade, dias)
            .then((resultado) => {
                if (ativo) definirHistorico(resultado);
            })
            .catch((erroRequisicao) => {
                if (ativo) {
                    definirHistorico(null);
                    definirErro(
                        erroRequisicao.response?.data?.erro ||
                            "Não foi possível carregar o histórico.",
                    );
                }
            })
            .finally(() => {
                if (ativo) definirCarregandoHistorico(false);
            });
        return () => {
            ativo = false;
        };
    }, [idCidade, dias]);

    return (
        <main className="historico-pagina">
            <header className="historico-barra-superior">
                <Link className="historico-marca" to="/painel">
                    EcoTrack
                </Link>
                <Link className="historico-voltar" to="/painel">
                    Voltar ao painel
                </Link>
            </header>

            <div className="historico-conteudo">
                <section className="historico-introducao">
                    <span className="historico-etiqueta">
                        ACOMPANHAMENTO AMBIENTAL
                    </span>
                    <h1>Histórico ambiental</h1>
                    <p>
                        Consulte os indicadores históricos disponíveis para cada
                        cidade.
                    </p>
                </section>

                <section
                    className="historico-filtros"
                    aria-label="Filtros do histórico"
                >
                    <label>
                        <span>Cidade</span>
                        <select
                            value={idCidade}
                            onChange={(evento) =>
                                definirIdCidade(evento.target.value)
                            }
                            disabled={carregandoCidades || cidades.length === 0}
                        >
                            {cidades.length === 0 && (
                                <option value="">
                                    Nenhuma cidade consultada
                                </option>
                            )}
                            {cidades.map((cidade) => (
                                <option key={cidade.id} value={cidade.id}>
                                    {nomeDaCidade(cidade)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <span>Período</span>
                        <select
                            value={dias}
                            onChange={(evento) =>
                                definirDias(Number(evento.target.value))
                            }
                        >
                            <option value="7">Últimos 7 dias</option>
                            <option value="30">Últimos 30 dias</option>
                            <option value="90">Últimos 90 dias</option>
                        </select>
                    </label>
                </section>

                {historico?.avisoPm25 && (
                    <p className="historico-aviso-pm25">
                        {historico.avisoPm25}
                    </p>
                )}

                {erro && (
                    <p className="historico-erro" role="alert">
                        {erro}
                    </p>
                )}

                <section className="historico-cartao historico-cartao-grafico">
                    <div className="historico-titulo-cartao">
                        <div>
                            <span className="historico-etiqueta">
                                TENDÊNCIA
                            </span>
                            <h2>
                                {historico?.cidade
                                    ? nomeDaCidade(historico.cidade)
                                    : "Indicadores ambientais"}
                            </h2>
                        </div>
                        {historico?.dados?.length > 0 && (
                            <span className="historico-total">
                                {historico.dados.length} registros horários
                            </span>
                        )}
                    </div>
                    {carregandoCidades || carregandoHistorico ? (
                        <p className="historico-vazio" role="status">
                            Carregando histórico...
                        </p>
                    ) : erro ? (
                        <p className="historico-vazio">
                            Não foi possível consultar os dados históricos.
                        </p>
                    ) : !idCidade ? (
                        <p className="historico-vazio">
                            Consulte uma cidade no painel para incluí-la na
                            lista de histórico.
                        </p>
                    ) : !historico?.dados?.length ? (
                        <p className="historico-vazio">
                            A API meteorológica não retornou dados para esta
                            cidade no período selecionado.
                        </p>
                    ) : (
                        <GraficoDeLinhas
                            leituras={historico.dados}
                            estacaoPm25={historico.estacaoPm25}
                            dias={dias}
                        />
                    )}
                </section>

                <section className="historico-cartao historico-cartao-tabela">
                    <div className="historico-titulo-cartao">
                        <div>
                            <span className="historico-etiqueta">
                                VALORES CONSULTADOS
                            </span>
                            <h2>Dados base</h2>
                        </div>
                    </div>
                    {historico?.dados?.length > 0 ? (
                        <div className="historico-tabela-rolagem">
                            <table className="historico-tabela">
                                <thead>
                                    <tr>
                                        <th>Data e hora</th>
                                        <th>Temperatura (°C)</th>
                                        <th>Umidade (%)</th>
                                        <th>Vento (km/h)</th>
                                        <th>PM2.5 (µg/m³)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historico.dados.map((leitura) => (
                                        <tr key={leitura.id}>
                                            <td>
                                                {formatarData(
                                                    leitura.observadoEm,
                                                )}
                                            </td>
                                            <td>
                                                {formatarValor(
                                                    leitura.temperatura,
                                                )}
                                            </td>
                                            <td>
                                                {formatarValor(
                                                    leitura.umidadeRelativa,
                                                )}
                                            </td>
                                            <td>
                                                {formatarValor(
                                                    leitura.velocidadeVento,
                                                )}
                                            </td>
                                            <td>
                                                {formatarValor(leitura.pm25)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="historico-vazio">
                            {erro
                                ? "Não foi possível consultar os dados históricos."
                                : idCidade
                                  ? "A consulta não retornou registros neste período."
                                  : "Selecione uma cidade no painel para consultar o histórico."}
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Historico;
