const { Cidade } = require("../models/associations");

const URL_HISTORICO_CLIMA = "https://api.open-meteo.com/v1/forecast";
const URL_QUALIDADE_AR = "https://api.openaq.org/v3";
const LIMITE_PAGINA_OPENAQ = 1000;

const buscarDadosJson = async (url, opcoes = {}) => {
    let resposta;
    try {
        resposta = await fetch(url, {
            ...opcoes,
            signal: opcoes.signal || AbortSignal.timeout(12000),
        });
    } catch {
        const erro = new Error(
            "Não foi possível conectar a um serviço de dados históricos.",
        );
        erro.statusCode = 502;
        throw erro;
    }

    if (!resposta.ok) {
        const erro = new Error(
            `Um serviço de dados históricos respondeu com status ${resposta.status}.`,
        );
        erro.statusCode = 502;
        throw erro;
    }

    return resposta.json();
};

const formatarDataIso = (data) => data.toISOString().slice(0, 10);

const normalizarDataHora = (valor) => {
    if (!valor) return null;
    const texto = String(valor);
    const data = new Date(
        /(?:Z|[+-]\d{2}:?\d{2})$/i.test(texto) ? texto : `${texto}Z`,
    );
    return Number.isNaN(data.getTime()) ? null : data;
};

const calcularPeriodo = (dias) => {
    const fim = new Date();
    const inicio = new Date(
        Date.UTC(fim.getUTCFullYear(), fim.getUTCMonth(), fim.getUTCDate()),
    );
    inicio.setUTCDate(inicio.getUTCDate() - dias + 1);
    return {
        inicio,
        fim,
        dias,
        dataInicio: formatarDataIso(inicio),
        dataFim: formatarDataIso(fim),
    };
};

const buscarClimaHistorico = async (cidade, periodo) => {
    const parametros = new URLSearchParams({
        latitude: String(cidade.latitude),
        longitude: String(cidade.longitude),
        past_days: String(periodo.dias),
        forecast_days: "1",
        hourly: "temperature_2m,relative_humidity_2m,wind_speed_10m",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh",
        timezone: "UTC",
    });
    const previsao = await buscarDadosJson(
        `${URL_HISTORICO_CLIMA}?${parametros}`,
    );
    const horarios = previsao.hourly?.time;
    if (!Array.isArray(horarios)) {
        const erro = new Error(
            "A Open-Meteo não retornou dados meteorológicos para esta cidade e período.",
        );
        erro.statusCode = 502;
        throw erro;
    }

    return horarios
        .map((horario, indice) => {
            const observadoEm = normalizarDataHora(horario);
            return {
                id: observadoEm?.toISOString() || `${horario}-${indice}`,
                observadoEm: observadoEm?.toISOString() || horario,
                temperatura: previsao.hourly.temperature_2m?.[indice] ?? null,
                umidadeRelativa:
                    previsao.hourly.relative_humidity_2m?.[indice] ?? null,
                velocidadeVento:
                    previsao.hourly.wind_speed_10m?.[indice] ?? null,
                pm25: null,
            };
        })
        .filter((leitura) => {
            const instante = Date.parse(leitura.observadoEm);
            return (
                Number.isFinite(instante) &&
                instante >= periodo.inicio.getTime() &&
                instante <= periodo.fim.getTime()
            );
        });
};

const obterParametroPm25 = async (cabecalhos) => {
    const parametros = await buscarDadosJson(
        `${URL_QUALIDADE_AR}/parameters?limit=100`,
        { headers: cabecalhos },
    );
    return (
        (parametros.results || []).find((parametro) =>
            ["pm25", "pm2.5"].includes(String(parametro.name).toLowerCase()),
        ) || null
    );
};

const calcularDistancia = (localizacao, latitude, longitude) => {
    const radianos = (graus) => (graus * Math.PI) / 180;
    const latitudeLocal = radianos(Number(localizacao.coordinates?.latitude));
    const longitudeLocal = radianos(Number(localizacao.coordinates?.longitude));
    const latitudeReferencia = radianos(latitude);
    const diferencaLatitude = latitudeLocal - latitudeReferencia;
    const diferencaLongitude = longitudeLocal - radianos(longitude);
    const senoLatitude = Math.sin(diferencaLatitude / 2);
    const senoLongitude = Math.sin(diferencaLongitude / 2);
    const a =
        senoLatitude ** 2 +
        Math.cos(latitudeReferencia) *
            Math.cos(latitudeLocal) *
            senoLongitude ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const buscarLeiturasDoSensor = async (sensorId, periodo, cabecalhos) => {
    const parametrosBase = new URLSearchParams({
        datetime_from: periodo.inicio.toISOString(),
        datetime_to: periodo.fim.toISOString(),
        limit: String(LIMITE_PAGINA_OPENAQ),
        page: "1",
    });
    const primeiraPagina = await buscarDadosJson(
        `${URL_QUALIDADE_AR}/sensors/${sensorId}/hours?${parametrosBase}`,
        { headers: cabecalhos },
    );
    const leituras = primeiraPagina.results || [];
    const total = Number(primeiraPagina.meta?.found);
    const quantidadePaginas =
        Number.isFinite(total) && total > 0
            ? Math.min(5, Math.ceil(total / LIMITE_PAGINA_OPENAQ))
            : leituras.length >= LIMITE_PAGINA_OPENAQ
              ? 5
              : 1;

    if (quantidadePaginas > 1) {
        const paginas = await Promise.all(
            Array.from({ length: quantidadePaginas - 1 }, async (_, indice) => {
                const parametros = new URLSearchParams(parametrosBase);
                parametros.set("page", String(indice + 2));
                const resposta = await buscarDadosJson(
                    `${URL_QUALIDADE_AR}/sensors/${sensorId}/hours?${parametros}`,
                    { headers: cabecalhos },
                );
                return resposta.results || [];
            }),
        );
        leituras.push(...paginas.flat());
    }

    return leituras;
};

const buscarHistoricoPm25 = async (cidade, periodo) => {
    if (!process.env.OPENAQ_API_KEY) {
        return {
            leituras: [],
            estacao: null,
            aviso: "PM2.5 indisponível: a chave da OpenAQ não está configurada.",
        };
    }

    const cabecalhos = { "X-API-Key": process.env.OPENAQ_API_KEY };
    try {
        const parametro = await obterParametroPm25(cabecalhos);
        if (!parametro) {
            return {
                leituras: [],
                estacao: null,
                aviso: "A OpenAQ não disponibilizou o parâmetro PM2.5.",
            };
        }

        const coordenadas = `${Number(cidade.latitude)},${Number(cidade.longitude)}`;
        const parametrosLocalizacao = new URLSearchParams({
            coordinates: coordenadas,
            radius: "25000",
            parameters_id: String(parametro.id),
            limit: "100",
        });
        const localizacoes = await buscarDadosJson(
            `${URL_QUALIDADE_AR}/locations?${parametrosLocalizacao}`,
            { headers: cabecalhos },
        );
        const candidatas = (localizacoes.results || [])
            .sort(
                (primeira, segunda) =>
                    calcularDistancia(
                        primeira,
                        Number(cidade.latitude),
                        Number(cidade.longitude),
                    ) -
                    calcularDistancia(
                        segunda,
                        Number(cidade.latitude),
                        Number(cidade.longitude),
                    ),
            )
            .slice(0, 3);

        if (candidatas.length === 0) {
            return {
                leituras: [],
                estacao: null,
                aviso: "Não há estação OpenAQ de PM2.5 próxima desta cidade.",
            };
        }

        const resultados = await Promise.allSettled(
            candidatas.map(async (localizacao) => {
                const parametrosSensores = new URLSearchParams({
                    limit: "100",
                });
                const sensores = await buscarDadosJson(
                    `${URL_QUALIDADE_AR}/locations/${localizacao.id}/sensors?${parametrosSensores}`,
                    { headers: cabecalhos },
                );
                const sensorPm25 = (sensores.results || []).find(
                    (sensor) =>
                        Number(sensor.parameter?.id) === Number(parametro.id) ||
                        ["pm25", "pm2.5"].includes(
                            String(sensor.parameter?.name).toLowerCase(),
                        ),
                );
                if (!sensorPm25) return null;

                const leituras = await buscarLeiturasDoSensor(
                    sensorPm25.id,
                    periodo,
                    cabecalhos,
                );
                return {
                    leituras,
                    estacao:
                        localizacao.name ||
                        localizacao.locality ||
                        `Sensor ${sensorPm25.id}`,
                    distancia: calcularDistancia(
                        localizacao,
                        Number(cidade.latitude),
                        Number(cidade.longitude),
                    ),
                };
            }),
        );

        const historicos = resultados
            .filter(
                (resultado) =>
                    resultado.status === "fulfilled" &&
                    resultado.value?.leituras.length,
            )
            .map((resultado) => resultado.value)
            .sort(
                (primeiro, segundo) =>
                    segundo.leituras.length - primeiro.leituras.length ||
                    primeiro.distancia - segundo.distancia,
            );
        const melhorHistorico = historicos[0];
        if (!melhorHistorico) {
            return {
                leituras: [],
                estacao: null,
                aviso: "Nenhuma estação próxima retornou PM2.5 para este período.",
            };
        }

        return { ...melhorHistorico, aviso: null };
    } catch {
        return {
            leituras: [],
            estacao: null,
            aviso: "Não foi possível consultar o histórico de PM2.5 na OpenAQ.",
        };
    }
};

const listarCidadesDisponiveis = async () =>
    Cidade.findAll({
        attributes: ["id", "nome", "estado", "latitude", "longitude"],
        order: [["nome", "ASC"]],
    });

const obterHistorico = async (idCidade, dias) => {
    const identificadorCidade = Number(idCidade);
    const quantidadeDias = Number(dias);
    if (!Number.isInteger(identificadorCidade) || identificadorCidade < 1) {
        const erro = new Error("Selecione uma cidade válida.");
        erro.statusCode = 400;
        throw erro;
    }
    if (![7, 30, 90].includes(quantidadeDias)) {
        const erro = new Error("O período precisa ser de 7, 30 ou 90 dias.");
        erro.statusCode = 400;
        throw erro;
    }

    const cidade = await Cidade.findByPk(identificadorCidade, {
        attributes: ["id", "nome", "estado", "latitude", "longitude"],
    });
    if (!cidade) {
        const erro = new Error("Cidade não encontrada.");
        erro.statusCode = 404;
        throw erro;
    }

    const periodo = calcularPeriodo(quantidadeDias);
    const [dadosClima, historicoPm25] = await Promise.all([
        buscarClimaHistorico(cidade, periodo),
        buscarHistoricoPm25(cidade, periodo),
    ]);
    const pm25PorHora = new Map();

    for (const leitura of historicoPm25.leituras) {
        const dataHora = normalizarDataHora(
            leitura.period?.datetimeFrom?.utc || leitura.datetimeFrom?.utc,
        );
        if (
            !dataHora ||
            leitura.value == null ||
            leitura.value === "" ||
            !Number.isFinite(Number(leitura.value))
        )
            continue;
        dataHora.setUTCMinutes(0, 0, 0);
        pm25PorHora.set(dataHora.toISOString(), Number(leitura.value));
    }

    const dados = dadosClima.map((leitura) => ({
        ...leitura,
        pm25: pm25PorHora.get(leitura.observadoEm) ?? null,
    }));

    return {
        cidade,
        periodo: { inicio: periodo.dataInicio, fim: periodo.dataFim },
        dados,
        estacaoPm25: historicoPm25.estacao,
        avisoPm25: historicoPm25.aviso,
    };
};

module.exports = { listarCidadesDisponiveis, obterHistorico };
