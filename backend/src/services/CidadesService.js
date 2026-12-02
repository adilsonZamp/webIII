const URL_GEOCODIFICACAO = "https://geocoding-api.open-meteo.com/v1/search";

const buscarCidades = async (consulta) => {
    const parametros = new URLSearchParams({
        name: consulta,
        count: "10",
        language: "pt",
        format: "json",
    });
    let resposta;
    try {
        resposta = await fetch(`${URL_GEOCODIFICACAO}?${parametros}`, {
            signal: AbortSignal.timeout(8000),
        });
    } catch {
        const erro = new Error("Não foi possível conectar à busca de cidades.");
        erro.statusCode = 502;
        throw erro;
    }
    if (!resposta.ok) {
        const erro = new Error(
            `Open-Meteo respondeu com status ${resposta.status}.`,
        );
        erro.statusCode = 502;
        throw erro;
    }
    const dados = await resposta.json();
    return (dados.results || []).map((item) => ({
        nome: item.name,
        estado: item.admin1 || null,
        pais: item.country || null,
        latitude: item.latitude,
        longitude: item.longitude,
    }));
};

module.exports = { buscarCidades };
