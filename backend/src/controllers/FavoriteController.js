const favoriteService = require('../services/FavoriteService');

const list = async (req, res) => {
    try {
        return res.json({ data: await favoriteService.listForUser(req.usuario.id) });
    } catch {
        return res.status(500).json({ error: 'Não foi possível listar os favoritos.' });
    }
};

const add = async (req, res) => {
    try {
        return res.status(201).json({ data: await favoriteService.addForUser(req.usuario.id, req.body || {}) });
    } catch (error) {
        return res.status(error.statusCode || 500).json({ error: error.message || 'Não foi possível salvar o favorito.' });
    }
};

const remove = async (req, res) => {
    try {
        const removed = await favoriteService.removeForUser(req.usuario.id, req.params.id);
        if (!removed) return res.status(404).json({ error: 'Favorito não encontrado.' });
        return res.status(204).send();
    } catch {
        return res.status(500).json({ error: 'Não foi possível remover o favorito.' });
    }
};

module.exports = { list, add, remove };
