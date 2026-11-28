const authService = require('../services/AuthService');
const Usuario = require('../models/Usuario');

const loginGoogle = async (req, res) => {
    try {
        const { credentials } = req.body;

        if (!credentials) {
            return res.status(400).json({ error: 'Credentials não enviado' });
        }

        const dados = await authService.loginComGoogle(credentials);
        return res.status(200).json(dados);

    } catch (error) {
        return res.status(401).json({ error: 'Falha na autenticação com o Google' });
    }
};

const me = async (req, res) => {
    try {        
        const usuario = await Usuario.findByPk(req.usuario.id);
        if (!usuario) return res.status(404).json({ error: 'Usuário não encontrado' });
        return res.status(200).json({ usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, foto: usuario.foto } });
    } catch {
        return res.status(500).json({ error: 'Erro interno ao consultar a sessão' });
    }
};

module.exports = { me, loginGoogle };
