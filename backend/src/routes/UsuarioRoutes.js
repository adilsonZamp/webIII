const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/UsuarioController');
const { autenticar, autorizar } = require('../middleware/AuthMiddleware');

//publicas
router.post('/criar', usuarioController.novoUsuario);

//protegidas
router.get('/', autenticar, usuarioController.buscarUsuarios);

/**
 * @openapi
 * /usuarios/buscar/{id}:
 *   get:
 *     summary: Busca um usuário pelo ID
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Usuário encontrado }
 *       404: { description: Usuário não encontrado }
 */
router.get('/buscar/:id', autenticar, usuarioController.buscarUsuarioPorID);
router.post("/excluir/:id", autenticar, autorizar('admin'), usuarioController.deletarUsuario);
router.patch('/:id', autenticar, usuarioController.alterarUsuario);

module.exports = router;