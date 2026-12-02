const express = require("express");
const ControladorUsuario = require("../controllers/UsuarioController");
const {
    autenticar,
    autorizar,
} = require("../middleware/AutenticacaoMiddleware");

const rotasUsuario = express.Router();

rotasUsuario.post("/criar", ControladorUsuario.criarUsuario);
rotasUsuario.get("/", autenticar, ControladorUsuario.listarUsuarios);
rotasUsuario.get(
    "/:idUsuario",
    autenticar,
    ControladorUsuario.obterUsuarioPorId,
);
rotasUsuario.delete(
    "/:idUsuario",
    autenticar,
    autorizar("admin"),
    ControladorUsuario.excluirUsuario,
);
rotasUsuario.patch(
    "/:idUsuario",
    autenticar,
    ControladorUsuario.alterarUsuario,
);

module.exports = rotasUsuario;
