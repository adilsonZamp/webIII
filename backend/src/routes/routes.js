const express = require('express');
const AuthController = require('../controllers/AuthController');
const ClimaController = require('../controllers/ClimaController');
const CityController = require('../controllers/CityController');
const FavoriteController = require('../controllers/FavoriteController');
const { autenticar } = require('../middleware/AuthMiddleware');

const router = express.Router();

router.post('/auth/google', AuthController.loginGoogle);
router.get('/auth/me', autenticar, AuthController.me);
router.get('/cities/search', autenticar, CityController.search);
router.get('/environment/current', autenticar, ClimaController.buscarClimaAtual);
router.get('/favorites', autenticar, FavoriteController.list);
router.post('/favorites', autenticar, FavoriteController.add);
router.delete('/favorites/:id', autenticar, FavoriteController.remove);

module.exports = router;

/**
 * @openapi
 * /auth/google:
 *   post:
 *     summary: Autentica o usuário com credencial Google
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credentials]
 *             properties:
 *               credentials: { type: string }
 *     responses:
 *       200: { description: Token e usuário autenticado }
 *       400: { description: Credencial ausente }
 *       401: { description: Credencial inválida }
 * /auth/me:
 *   get:
 *     summary: Retorna o usuário da sessão atual
 *     tags: [Autenticação]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Sessão válida }
 *       401: { description: Token ausente ou inválido }
 * /cities/search:
 *   get:
 *     summary: Pesquisa cidades pela Open-Meteo
 *     tags: [Cidades]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string, minLength: 2 }
 *     responses:
 *       200: { description: Cidades encontradas }
 *       400: { description: Consulta inválida }
 *       502: { description: Serviço de geocodificação indisponível }
 * /environment/current:
 *   get:
 *     summary: Consulta indicadores atuais e previsão do tempo para cinco dias
 *     tags: [Ambiente]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema: { type: number }
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema: { type: number }
 *     responses:
 *       200: { description: Indicadores atuais e previsão para cinco dias; PM2.5 pode não estar disponível }
 *       400: { description: Coordenadas inválidas }
 *       502: { description: Open-Meteo indisponível }
 * /favorites:
 *   get:
 *     summary: Lista favoritos do usuário autenticado
 *     tags: [Favoritos]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de favoritos }
 *   post:
 *     summary: Adiciona uma cidade aos favoritos
 *     tags: [Favoritos]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, latitude, longitude]
 *             properties:
 *               name: { type: string }
 *               state: { type: string, nullable: true }
 *               latitude: { type: number }
 *               longitude: { type: number }
 *     responses:
 *       201: { description: Favorito salvo }
 *       400: { description: Cidade ou coordenadas inválidas }
 * /favorites/{id}:
 *   delete:
 *     summary: Remove um favorito do usuário autenticado
 *     tags: [Favoritos]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Favorito removido }
 *       404: { description: Favorito não encontrado }
 */
