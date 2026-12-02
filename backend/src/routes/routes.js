const express = require("express");
const ControladorAutenticacao = require("../controllers/AutenticacaoController");
const ControladorClima = require("../controllers/ClimaController");
const ControladorCidade = require("../controllers/CidadeController");
const ControladorFavorito = require("../controllers/FavoritoController");
const ControladorHistorico = require("../controllers/HistoricoController");
const rotasUsuario = require("./UsuarioRoutes");
const { autenticar } = require("../middleware/AutenticacaoMiddleware");

const rotas = express.Router();

rotas.post("/autenticacao/google", ControladorAutenticacao.entrarComGoogle);
rotas.get(
    "/autenticacao/sessao",
    autenticar,
    ControladorAutenticacao.obterSessao,
);
rotas.get("/cidades/busca", autenticar, ControladorCidade.buscarCidades);
rotas.get("/ambiente/atual", autenticar, ControladorClima.obterClimaAtual);
rotas.get("/historico/cidades", autenticar, ControladorHistorico.listarCidades);
rotas.get("/historico", autenticar, ControladorHistorico.obterHistorico);
rotas.get("/favoritos", autenticar, ControladorFavorito.listarFavoritos);
rotas.post("/favoritos", autenticar, ControladorFavorito.adicionarFavorito);
rotas.delete(
    "/favoritos/:idFavorito",
    autenticar,
    ControladorFavorito.removerFavorito,
);
rotas.use("/usuarios", rotasUsuario);

/**
 * @openapi
 * /autenticacao/google:
 *   post:
 *     summary: Autentica o usuário com credencial Google
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credencial]
 *             properties:
 *               credencial: { type: string }
 *     responses:
 *       200: { description: Token e usuário autenticado }
 *       400: { description: Credencial ausente }
 *       401: { description: Credencial inválida }
 * /cidades/busca:
 *   get:
 *     summary: Pesquisa cidades pela Open-Meteo
 *     tags: [Cidades]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: consulta
 *         required: true
 *         schema: { type: string, minLength: 2 }
 *     responses:
 *       200: { description: Cidades encontradas }
 *       400: { description: Consulta inválida }
 * /ambiente/atual:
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
 *       200: { description: Indicadores atuais e previsão para cinco dias }
 *       400: { description: Coordenadas inválidas }
 * /favoritos:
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
 *     responses:
 *       201: { description: Favorito salvo }
 * /historico/cidades:
 *   get:
 *     summary: Lista cidades disponíveis para consulta histórica
 *     tags: [Histórico]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Cidades já consultadas no sistema }
 * /historico:
 *   get:
 *     summary: Consulta dados históricos de clima e qualidade do ar nas APIs externas
 *     tags: [Histórico]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: idCidade
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: dias
 *         required: false
 *         schema: { type: integer, enum: [7, 30, 90] }
 *     responses:
 *       200: { description: Dados horários da Open-Meteo e do sensor OpenAQ mais próximo }
 *       404: { description: Cidade não encontrada }
 * /favoritos/{idFavorito}:
 *   delete:
 *     summary: Remove um favorito do usuário autenticado
 *     tags: [Favoritos]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: idFavorito
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Favorito removido }
 *       404: { description: Favorito não encontrado }
 */

module.exports = rotas;
