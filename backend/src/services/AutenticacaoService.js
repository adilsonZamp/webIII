const { OAuth2Client } = require("google-auth-library");
const bcrypt = require("bcrypt");
const Usuario = require("../models/Usuario");
const jwt = require("jsonwebtoken");

const clienteGoogle = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const entrarComGoogle = async (credencial) => {
    const comprovante = await clienteGoogle.verifyIdToken({
        idToken: credencial,
        audience: process.env.GOOGLE_CLIENT_ID,
    });

    const dadosGoogle = comprovante.getPayload();
    const { sub, email, name, email_verified, picture } = dadosGoogle;
    if (!email_verified) throw new Error("EMAIL_NAO_VERIFICADO");

    let usuario = await Usuario.findOne({ where: { idGoogle: sub } });
    if (!usuario) {
        usuario = await Usuario.findOne({ where: { email } });
        if (usuario) {
            usuario.idGoogle = sub;
            await usuario.save();
        } else {
            usuario = await Usuario.create({
                nome: name,
                email,
                idGoogle: sub,
                perfil: "aluno",
            });
        }
    }

    if (!usuario.foto && picture) {
        usuario.foto = picture;
        await usuario.save();
    }

    const token = jwt.sign(
        { id: usuario.id, perfil: usuario.perfil },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    return {
        token,
        usuario: { id: usuario.id, nome: usuario.nome, foto: usuario.foto },
    };
};

const entrar = async (email, senha) => {
    const usuario = await Usuario.scope("comSenha").findOne({
        where: { email },
    });
    if (!usuario) throw new Error("CREDENCIAIS_INVALIDAS");
    if (!(await bcrypt.compare(senha, usuario.senha)))
        throw new Error("CREDENCIAIS_INVALIDAS");

    const token = jwt.sign(
        { id: usuario.id, perfil: usuario.perfil },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    return { token, usuario: { id: usuario.id, nome: usuario.nome } };
};

module.exports = { entrar, entrarComGoogle };
