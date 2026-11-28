const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const searchCities = async (query) => {
    const params = new URLSearchParams({ name: query, count: '10', language: 'pt', format: 'json' });
    let response;
    try {
        response = await fetch(`${GEOCODING_URL}?${params}`, { signal: AbortSignal.timeout(8000) });
    } catch {
        const error = new Error('Não foi possível conectar à busca de cidades.');
        error.statusCode = 502;
        throw error;
    }
    if (!response.ok) {
        const error = new Error(`Open-Meteo respondeu com status ${response.status}.`);
        error.statusCode = 502;
        throw error;
    }
    const data = await response.json();
    return (data.results || []).map((item) => ({
        name: item.name,
        state: item.admin1 || null,
        country: item.country || null,
        latitude: item.latitude,
        longitude: item.longitude,
    }));
};

module.exports = { searchCities };
