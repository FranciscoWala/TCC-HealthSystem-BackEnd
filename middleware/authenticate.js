/* 
    Objetivo: Implementação do JWT no projeto
    data: 07/10/2026
    Autor: Samuel Silva Moreira Dos Santos
    Versão: 1.0
*/

const JWT = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET
const EXPIRES = process.env.JWT_EXPIRES

if(!SECRET)
    throw new Error("JWT_SECRET É OBRIGATÓRIO")

if (Buffer.byteLength(SECRET, 'utf8') < 32)
    throw new Error('JWT_SECRET DEVER TER PELO MENOS 32 BYTES')

if(!EXPIRES)
    throw new Error("JWT_EXPIRES É OBRIGATÓRIO")

async function createJWT(payLoad) {
   
    const token = JWT.sign(
        payLoad,
        SECRET,
        {
            expiresIn: EXPIRES,
            algorithm: 'HS256'
        }
    )

    return token
}

async function validateToken(token) {
    try {
      
        let clsToken = String(token).replace(/^Bearer\s+/i, '')

        return JWT.verify(
            clsToken, 
            SECRET,
            {algorithms: ['HS256']}
        )

    } catch (error) {
        console.log(error)
        return false
    }
}

module.exports = {
    createJWT,
    validateToken
}