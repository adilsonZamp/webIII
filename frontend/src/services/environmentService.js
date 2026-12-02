import api from './api';

export const searchCities = async (query, signal) => {
    const response = await api.get('/cities/search', { params: { q: query }, signal });
    return response.data.data;
};

export const getCurrentEnvironment = async (city) => {
    const response = await api.get('/environment/current', {
        params: {
            latitude: city.latitude,
            longitude: city.longitude,
            name: city.name,
            state: city.state || undefined,
        },
    });
    return response.data;
};

export const getFavorites = async () => {
    const response = await api.get('/favorites');
    return response.data.data;
};

export const addFavorite = async (city) => {
    const response = await api.post('/favorites', city);
    return response.data.data;
};

export const removeFavorite = async (favoriteId) => {
    await api.delete(`/favorites/${favoriteId}`);
};
