const jwt = require('jsonwebtoken');
require('dotenv').config();

class MeuTokenJWT {
    constructor() {
        this._key = process.env.JWT_SECRET; // Chave secreta
        this._alg = process.env.JWT_ALG ; // Algoritmo de criptografia || 'HS256'
        this._type = 'JWT'; 
        this._iss = process.env.JWT_ISS ; // Emissor do token || 'http://localhost'
        this._aud = process.env.JWT_AUD ; // Destinatário do token || 'http://localhost'
        this._sub = process.env.JWT_SUB ; // Assunto do token || "acesso_sistema"
        this._duracaoToken = process.env.JWT_DURACAO ? parseInt(process.env.JWT_DURACAO, 10) : 3600 * 24 * 30; // Duração do token (30 dias)
    }

    gerarToken(parametroClaims) {
        const headers = {
            alg: this._alg,
            typ: this._type
        };

        const payload = {
            iss: this._iss, // Emissor do token
            aud: this._aud, // Destinatário do token
            sub: this._sub, // Assunto do token
            iat: Math.floor(Date.now() / 1000), // Momento de criação (em segundos)
            exp: Math.floor(Date.now() / 1000) + this._duracaoToken, // Expiração (em segundos)
            nbf: Math.floor(Date.now() / 1000), // Não é válido antes do tempo especificado
            jti: require('crypto').randomBytes(16).toString('hex'), // Identificador único (jti)
            email: parametroClaims.email, // Claims públicas
            role: parametroClaims.role,
            name: parametroClaims.name,
            idFuncionario: parametroClaims.idFuncionario // Claims privadas
        };

        // Gera o token utilizando a biblioteca jsonwebtoken
        const token = jwt.sign(payload, this._key, { algorithm: this._alg, header: headers });
        return token;
    }

    validarToken(stringToken) {
        if (!stringToken || stringToken.trim() === "") {
            return false;
        }
        const token = stringToken.replace("Bearer ", "").trim();
        try {
            const decoded = jwt.verify(token, this._key, { algorithms: [this._alg] });
            this.payload = decoded;
            return true;
        } catch (err) {
            // Lidar com diferentes tipos de erro
            if (err instanceof jwt.TokenExpiredError) {
                console.error("Token expirado");
            } else if (err instanceof jwt.JsonWebTokenError) {
                console.error("Token inválido");
            } else {
                console.error("Erro geral", err);
            }
            return false;
        }
    }

    getPayload() {
        return this.payload;
    }
    setPayload(payload) {
        this.payload = payload;
    }
    getAlg() {
        return this._alg;
    }
    setAlg(alg) {
        this._alg = alg;
    }
}
module.exports = MeuTokenJWT;
