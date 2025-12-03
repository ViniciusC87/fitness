// src/middlewares/authMiddleware.js

const jwt = require('jsonwebtoken'); // Importa a biblioteca para manipulação e verificação de JWTs
const JWT_SECRET = process.env.JWT_SECRET; // Obtém a chave secreta do ambiente para decodificação

module.exports = {
    
    // Função middleware responsável por verificar e validar o Token JWT em rotas protegidas
    verifyToken(req, res, next) { 
        // Tenta obter o valor do cabeçalho 'Authorization' (ex: 'Bearer <token>')
        const authHeader = req.headers.authorization;

        // --- 1. Verificação de Presença do Header ---
        if (!authHeader) {
            // Se o cabeçalho estiver ausente, retorna Status 401 (Unauthorized)
            return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
        }

        // --- 2. Extração e Validação do Formato ---
        // Divide o cabeçalho em duas partes: [scheme, token]. Ex: ['Bearer', '<token_aqui>']
        const [scheme, token] = authHeader.split(' ');

        // Verifica se o esquema de autenticação é 'Bearer'
        if (scheme !== 'Bearer') {
            // Se o esquema for inválido, retorna Status 401
            return res.status(401).json({ error: 'Formato do token inválido.' });
        }

        // --- 3. Verificação de Integridade e Expiração do Token ---
        try {
            // Tenta verificar o token usando a chave secreta (JWT_SECRET)
            const decoded = jwt.verify(token, JWT_SECRET);
            
            // Anexa o payload decodificado (contendo o ID do usuário) ao objeto de requisição (req).
            // Isso permite que os controllers acessem o ID do usuário logado via req.usuario.id.
            req.usuario = { id: decoded.id };
            
            // Chama 'next()' para passar o controle para o próximo middleware ou para a função controller
            next();
            
        } catch (error) {
            // Captura erros de verificação (assinatura inválida ou token expirado)
            return res.status(401).json({ error: 'Token inválido ou expirado.' });
        }
    }
};