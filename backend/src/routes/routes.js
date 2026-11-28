const express = require('express');
const usuarioRoutes = require('./UsuarioRoutes');
const AuthController = require('../controllers/AuthController');
const ClimaController = require('../controllers/ClimaController');

const router = express.Router();

router.use('/usuarios', usuarioRoutes);
router.post('/login', AuthController.login);

router.post('/auth/google', AuthController.loginGoogle);
router.get('/clima', ClimaController.buscarClimaAtual);

module.exports = router;

/**
 * @openapi
 * /login:
 *   post:
 *     summary: Realiza o login do usuário
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - senha
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               senha:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       400:
 *         description: Email e senha são obrigatórios
 *       401:
 *         description: Email ou senha inválidos
 *       500:
 *         description: Erro interno no servidor
 */