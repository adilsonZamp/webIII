const URL_PREVISAO = "https://api.open-meteo.com/v1/forecast";
const URL_QUALIDADE_AR = "https://api.openaq.org/v3";
const { Cidade } = require("../models/associations");

const buscarDadosJson = async (url, opcoes = {}) => {
    let resposta;
    try {
        resposta = await fetch(url, {
            ...opcoes,
            signal: opcoes.signal || AbortSignal.timeout(8000),
        });
    } catch {
        const erro = new Error(
            "Não foi possível conectar ao serviço ambiental.",
        );
        erro.statusCode = 502;
        throw erro;
    }
    if (!resposta.ok) {
        const erro = new Error(
            `O serviço ambiental respondeu com status ${resposta.status}.`,
        );
        erro.statusCode = 502;
        throw erro;
    }
    return resposta.json();
};

const buscarPm25 = async (latitude, longitude) => {
    if (!process.env.OPENAQ_API_KEY) {
        return {
            valor: null,
            observadoEm: null,
            motivoIndisponibilidade: "Chave OpenAQ não configurada.",
        };
    }

    try {
        const cabecalhos = { "X-API-Key": process.env.OPENAQ_API_KEY };
        const parametros = await buscarDadosJson(
            `${URL_QUALIDADE_AR}/parameters?limit=100`,
            { headers: cabecalhos },
        );
        const parametroPm25 = (parametros.results || []).find((item) =>
            ["pm25", "pm2.5"].includes(String(item.name).toLowerCase()),
        );
        if (!parametroPm25) {
            return {
                valor: null,
                observadoEm: null,
                motivoIndisponibilidade:
                    "Parâmetro PM2.5 indisponível na OpenAQ.",
            };
        }

        const consultaLocalizacoes = new URLSearchParams({
            coordinates: `${latitude},${longitude}`,
            radius: "25000",
            parameters_id: String(parametroPm25.id),
            limit: "100",
        });
        const localizacoes = await buscarDadosJson(
            `${URL_QUALIDADE_AR}/locations?${consultaLocalizacoes}`,
            { headers: cabecalhos },
        );
        const candidatas = (localizacoes.results || []).sort((a, b) => {
            const distancia = (localizacao) => {
                const latitudeLocal = Number(localizacao.coordinates?.latitude);
                const longitudeLocal = Number(
                    localizacao.coordinates?.longitude,
                );
                return (
                    (latitudeLocal - latitude) ** 2 +
                    (longitudeLocal - longitude) ** 2
                );
            };
            return distancia(a) - distancia(b);
        });

        const resultadosSensores = await Promise.allSettled(
            candidatas.slice(0, 3).map(async (localizacao) => {
                const consultaSensores = new URLSearchParams({ limit: "100" });
                const sensores = await buscarDadosJson(
                    `${URL_QUALIDADE_AR}/locations/${localizacao.id}/sensors?${consultaSensores}`,
                    { headers: cabecalhos },
                );
                const sensor = (sensores.results || []).find(
                    (item) =>
                        String(item.parameter?.name).toLowerCase() ===
                            String(parametroPm25.name).toLowerCase() &&
                        Number.isFinite(Number(item.latest?.value)) &&
                        Number.isFinite(
                            Date.parse(item.latest?.datetime?.utc),
                        ) &&
                        Date.now() - Date.parse(item.latest.datetime.utc) >=
                            0 &&
                        Date.now() - Date.parse(item.latest.datetime.utc) <=
                            24 * 60 * 60 * 1000,
                );
                return sensor
                    ? {
                          valor: Number(sensor.latest.value),
                          observadoEm: sensor.latest.datetime?.utc || null,
                          estacao:
                              localizacao.name || localizacao.locality || null,
                          motivoIndisponibilidade: null,
                      }
                    : null;
            }),
        );
        const leitura = resultadosSensores.find(
            (resultado) => resultado.status === "fulfilled" && resultado.value,
        )?.value;
        if (leitura) return leitura;
        return {
            valor: null,
            observadoEm: null,
            motivoIndisponibilidade:
                "Nenhuma estação próxima reportou PM2.5 nas últimas 24 horas.",
        };
    } catch {
        return {
            valor: null,
            observadoEm: null,
            motivoIndisponibilidade: "OpenAQ indisponível no momento.",
        };
    }
};

const buscarClima = async ({ latitude, longitude, nome, estado }) => {
    const latitudeNumerica = Number(latitude);
    const longitudeNumerica = Number(longitude);
    if (
        !Number.isFinite(latitudeNumerica) ||
        !Number.isFinite(longitudeNumerica) ||
        Math.abs(latitudeNumerica) > 90 ||
        Math.abs(longitudeNumerica) > 180
    ) {
        const erro = new Error("Coordenadas inválidas.");
        erro.statusCode = 400;
        throw erro;
    }

    const parametros = new URLSearchParams({
        latitude: String(latitudeNumerica),
        longitude: String(longitudeNumerica),
        current: "temperature_2m,relative_humidity_2m,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        forecast_days: "5",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh",
        timezone: "auto",
    });
    const [previsao, pm25] = await Promise.all([
        buscarDadosJson(`${URL_PREVISAO}?${parametros}`),
        buscarPm25(latitudeNumerica, longitudeNumerica),
    ]);
    const climaAtual = previsao.current;
    const dadosDiarios = previsao.daily;
    if (
        !climaAtual ||
        climaAtual.temperature_2m == null ||
        climaAtual.relative_humidity_2m == null ||
        climaAtual.wind_speed_10m == null
    ) {
        const erro = new Error("A Open-Meteo retornou dados incompletos.");
        erro.statusCode = 502;
        throw erro;
    }

    const [cidade] = await Cidade.findOrCreate({
        where: { latitude: latitudeNumerica, longitude: longitudeNumerica },
        defaults: {
            nome: nome || "Cidade selecionada",
            estado: estado || null,
            latitude: latitudeNumerica,
            longitude: longitudeNumerica,
        },
    });
    return {
        cidade: {
            id: cidade.id,
            nome: cidade.nome,
            estado: cidade.estado,
            latitude: latitudeNumerica,
            longitude: longitudeNumerica,
        },
        indicadores: {
            temperatura: { valor: climaAtual.temperature_2m, unidade: "°C" },
            umidade: { valor: climaAtual.relative_humidity_2m, unidade: "%" },
            velocidadeVento: {
                valor: climaAtual.wind_speed_10m,
                unidade: "km/h",
            },
            pm25: {
                valor: pm25.valor,
                unidade: "µg/m³",
                observadoEm: pm25.observadoEm,
                estacao: pm25.estacao || null,
                motivoIndisponibilidade: pm25.motivoIndisponibilidade || null,
            },
        },
        previsaoTempo: Array.isArray(dadosDiarios?.time)
            ? dadosDiarios.time.map((data, indice) => ({
                  data,
                  codigoTempo: dadosDiarios.weather_code?.[indice] ?? null,
                  temperaturaMaxima:
                      dadosDiarios.temperature_2m_max?.[indice] ?? null,
                  temperaturaMinima:
                      dadosDiarios.temperature_2m_min?.[indice] ?? null,
                  probabilidadePrecipitacao:
                      dadosDiarios.precipitation_probability_max?.[indice] ??
                      null,
              }))
            : [],
        atualizadoEm: climaAtual.time,
        fontes: { clima: "Open-Meteo", qualidadeAr: "OpenAQ" },
    };
};

module.exports = { buscarClima };
