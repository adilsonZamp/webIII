const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const OPENAQ_URL = 'https://api.openaq.org/v3';

const fetchJson = async (url, options = {}) => {
    let response;
    try {
        response = await fetch(url, { ...options, signal: options.signal || AbortSignal.timeout(8000) });
    } catch {
        const error = new Error('Não foi possível conectar ao serviço ambiental.');
        error.statusCode = 502;
        throw error;
    }
    if (!response.ok) {
        const error = new Error(`O serviço ambiental respondeu com status ${response.status}.`);
        error.statusCode = 502;
        throw error;
    }
    return response.json();
};

const buscarPm25 = async (latitude, longitude) => {
    if (!process.env.OPENAQ_API_KEY) {
        return { value: null, observedAt: null, unavailableReason: 'Chave OpenAQ não configurada.' };
    }

    try {
        const headers = { 'X-API-Key': process.env.OPENAQ_API_KEY };
        const parameters = await fetchJson(`${OPENAQ_URL}/parameters?limit=100`, { headers });
        const pm25Parameter = (parameters.results || []).find((item) =>
            ['pm25', 'pm2.5'].includes(String(item.name).toLowerCase())
        );
        if (!pm25Parameter) {
            return { value: null, observedAt: null, unavailableReason: 'Parâmetro PM2.5 indisponível na OpenAQ.' };
        }

        const locationQuery = new URLSearchParams({
            coordinates: `${latitude},${longitude}`,
            radius: '25000',
            parameters_id: String(pm25Parameter.id),
            limit: '100',
        });
        const locations = await fetchJson(`${OPENAQ_URL}/locations?${locationQuery}`, { headers });
        const candidates = (locations.results || []).sort((a, b) => {
            const distance = (location) => {
                const lat = Number(location.coordinates?.latitude);
                const lon = Number(location.coordinates?.longitude);
                return (lat - latitude) ** 2 + (lon - longitude) ** 2;
            };
            return distance(a) - distance(b);
        });

        const sensorResults = await Promise.allSettled(candidates.slice(0, 3).map(async (location) => {
            const sensorQuery = new URLSearchParams({ limit: '100' });
            const sensors = await fetchJson(`${OPENAQ_URL}/locations/${location.id}/sensors?${sensorQuery}`, { headers });
            const sensor = (sensors.results || []).find((item) =>
                String(item.parameter?.name).toLowerCase() === String(pm25Parameter.name).toLowerCase()
                && Number.isFinite(Number(item.latest?.value))
                && Number.isFinite(Date.parse(item.latest?.datetime?.utc))
                && Date.now() - Date.parse(item.latest.datetime.utc) >= 0
                && Date.now() - Date.parse(item.latest.datetime.utc) <= 24 * 60 * 60 * 1000
            );
            return sensor ? {
                value: Number(sensor.latest.value),
                observedAt: sensor.latest.datetime?.utc || null,
                station: location.name || location.locality || null,
                unavailableReason: null,
            } : null;
        }));
        const reading = sensorResults.find((result) => result.status === 'fulfilled' && result.value)?.value;
        if (reading) return reading;
        return { value: null, observedAt: null, unavailableReason: 'Nenhuma estação próxima reportou PM2.5 nas últimas 24 horas.' };
    } catch {
        return { value: null, observedAt: null, unavailableReason: 'OpenAQ indisponível no momento.' };
    }
};

const buscarClima = async ({ latitude, longitude, name, state }) => {
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        const error = new Error('Coordenadas inválidas.');
        error.statusCode = 400;
        throw error;
    }

    const params = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        forecast_days: '5',
        temperature_unit: 'celsius',
        wind_speed_unit: 'kmh',
        timezone: 'auto',
    });
    const [forecast, pm25] = await Promise.all([
        fetchJson(`${FORECAST_URL}?${params}`),
        buscarPm25(lat, lon),
    ]);
    const current = forecast.current;
    const daily = forecast.daily;
    if (!current || current.temperature_2m == null || current.relative_humidity_2m == null || current.wind_speed_10m == null) {
        const error = new Error('A Open-Meteo retornou dados incompletos.');
        error.statusCode = 502;
        throw error;
    }

    return {
        city: { name: name || 'Cidade selecionada', state: state || null, latitude: lat, longitude: lon },
        indicators: {
            temperature: { value: current.temperature_2m, unit: '°C' },
            humidity: { value: current.relative_humidity_2m, unit: '%' },
            windSpeed: { value: current.wind_speed_10m, unit: 'km/h' },
            pm25: { value: pm25.value, unit: 'µg/m³', observedAt: pm25.observedAt, station: pm25.station || null, unavailableReason: pm25.unavailableReason || null },
        },
        weatherForecast: Array.isArray(daily?.time) ? daily.time.map((date, index) => ({
            date,
            weatherCode: daily.weather_code?.[index] ?? null,
            temperatureMax: daily.temperature_2m_max?.[index] ?? null,
            temperatureMin: daily.temperature_2m_min?.[index] ?? null,
            precipitationProbability: daily.precipitation_probability_max?.[index] ?? null,
        })) : [],
        updatedAt: current.time,
        sources: { weather: 'Open-Meteo', airQuality: 'OpenAQ' },
    };
};

module.exports = { buscarClima };
