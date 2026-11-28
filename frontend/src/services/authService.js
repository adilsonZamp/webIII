import api from './api'

export const loginGoogle = async (credentials) => {
    const response = await api.post('/auth/google', { credentials });
    return response.data;
}

export const getSession = async () => {
    const response = await api.get('/auth/me');
    return response.data;
}

//vulnerável a leitura na máquina, usar cookies httpOnly
export const salvarSessao = (token, usuario) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
}

export const limparSessao = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}
