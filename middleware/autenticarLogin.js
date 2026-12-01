const usuarioDAO = require("../models/DAO/usuarios/usuario.js")
const authenticate = require("./authenticate.js")
const usuarioService = require('../services/usuarios/service_usuario.js')
const usuarioTransactions = require('../controllers/usuario/usuario_transactions.js')

const bcrypt = require('bcrypt')

async function montarRespostaAutenticada(usuario, response) {
    let buscarRoles = await usuarioService.buscarRolesAtivasUsuarioService(usuario.id)

    if (!buscarRoles.status)
        return response.status(buscarRoles.status_code).json(buscarRoles)

    let roles = buscarRoles.response.roles

    if (roles.length != 1)
        return response.status(403).json({
            message: "USUÁRIO DEVE POSSUIR APENAS UMA ROLE ATIVA"
        })

    let payload = {
        id: usuario.id,
        role: roles[0].id_role
    }

    let jwt = await authenticate.createJWT(payload)

    usuario.jwt = jwt
    delete usuario.senha
    delete usuario.permissoes

    return response.status(200).json(usuario)
}

async function autenticarLogin(request, response) {
    try {
        const { email, senha } = request.body

        if (!email || !senha)
            return response.status(400).json({
                message: "É necessário fornecer e-mail e senha"
            })

        const usuario = await usuarioDAO.selectUsuarioByEmail({ email })

        if (!usuario || usuario.length === 0)
            return response.status(401).json({
                message: "EMAIL OU SENHA INVÁLIDOS"
            })

        if (!usuario[0].senha)
            return response.status(401).json({
                message: "CONTA CADASTRADA COM GOOGLE. FAÇA LOGIN COM O GOOGLE."
            })

        let validarSenha = await bcrypt.compare(senha, usuario[0].senha)

        if (!validarSenha)
            return response.status(401).json({
                message: "EMAIL OU SENHA INVÁLIDOS"
            })

        if (usuario[0].ativo != 1)
            return response.status(403).json({
                message: "USUÁRIO INATIVO",
                conta_desativada: true
            })

        return await montarRespostaAutenticada(usuario[0], response)

    } catch (error) {
        console.log(error)
        return response.status(500).json({
            message: "INTERNAL SERVER ERROR"
        })
    }
}

async function reativarContaLogin(request, response) {
    try {
        const { email, senha } = request.body

        if (!email || !senha)
            return response.status(400).json({
                message: "É necessário fornecer e-mail e senha"
            })

        const usuario = await usuarioDAO.selectUsuarioByEmail({ email })

        if (!usuario || usuario.length === 0)
            return response.status(401).json({
                message: "EMAIL OU SENHA INVÁLIDOS"
            })

        if (!usuario[0].senha)
            return response.status(401).json({
                message: "CONTA CADASTRADA COM GOOGLE. FAÇA LOGIN COM O GOOGLE."
            })

        let validarSenha = await bcrypt.compare(senha, usuario[0].senha)

        if (!validarSenha)
            return response.status(401).json({
                message: "EMAIL OU SENHA INVÁLIDOS"
            })

        if (usuario[0].ativo != 1) {
            const reativacao = await usuarioTransactions.reativarUsuarioTransaction(usuario[0].id)

            if (!reativacao.status)
                return response.status(reativacao.status_code).json(reativacao)

            usuario[0].ativo = 1
        }

        return await montarRespostaAutenticada(usuario[0], response)

    } catch (error) {
        console.log(error)
        return response.status(500).json({
            message: "INTERNAL SERVER ERROR"
        })
    }
}

module.exports = { autenticarLogin, reativarContaLogin }