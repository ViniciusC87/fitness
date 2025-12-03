// src/controllers/AuthController.js

const knex = require('../database/connection'); // Módulo de conexão com o banco de dados (Knex)
const bcrypt = require('bcryptjs'); // Biblioteca para hashing seguro de senhas
const jwt = require('jsonwebtoken'); // Biblioteca para geração e verificação de JSON Web Tokens (JWT)

const JWT_SECRET = process.env.JWT_SECRET; // Chave secreta obtida de variáveis de ambiente para assinatura do JWT

module.exports = {
    // Método POST /usuarios/cadastro: Responsável pelo registro de novos usuários
    async cadastro(req, res) { 
        const { email, senha } = req.body; // Desestruturação para obtenção de credenciais do corpo da requisição

        try {
            // Consulta para verificar a unicidade do e-mail no banco de dados
            const usuarioExistente = await knex('usuarios').where({ email }).first();
            if (usuarioExistente) {
                // Retorna erro 400 (Bad Request) caso o e-mail já esteja em uso
                return res.status(400).json({ error: 'E-mail já cadastrado.' });
            }

            // Geração do hash da senha utilizando o algoritmo bcrypt (salt factor 10)
            const senha_hash = await bcrypt.hash(senha, 10);

            // Inserção do novo registro no banco de dados
            // O método .returning('id') é utilizado para obter o ID do registro inserido (embora não seja totalmente suportado pelo MySQL de forma nativa na sintaxe do Knex)
            const [id] = await knex('usuarios').insert({ email, senha_hash }).returning('id');

            // Resposta de sucesso (Status 201 Created) com informações básicas do novo usuário
            return res.status(201).json({ id, email, message: 'Usuário cadastrado com sucesso.' });
        } catch (error) {
            console.error(error); // Registro do erro no console do servidor
            return res.status(500).json({ error: 'Erro ao realizar o cadastro.' }); // Resposta de erro interno do servidor
        }
    },

    // Método POST /usuarios/login: Responsável pela autenticação de usuários
    async login(req, res) { 
        const { email, senha } = req.body; // Obtenção de credenciais

        try {
            // Busca o usuário no banco de dados pelo e-mail fornecido
            const usuario = await knex('usuarios').where({ email }).first();
            if (!usuario) {
                // Retorna erro 400 se o usuário não for encontrado
                return res.status(400).json({ error: 'E-mail ou senha incorretos.' });
            }

            // Comparação da senha fornecida com o hash armazenado no banco, utilizando bcrypt
            const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
            if (!senhaValida) {
                // Retorna erro 400 se a senha for inválida
                return res.status(400).json({ error: 'E-mail ou senha incorretos.' });
            }

            // Geração do JWT para autorização futura
            // O payload inclui o 'id' do usuário. O token expira em 7 dias ('7d').
            const token = jwt.sign({ id: usuario.id }, JWT_SECRET, {
                expiresIn: '7d' 
            });

            // Resposta de sucesso, retornando o ID e e-mail do usuário e o token gerado
            return res.json({ usuario: { id: usuario.id, email: usuario.email }, token });
            
        } catch (error) {
            console.error(error); // Registro do erro
            return res.status(500).json({ error: 'Erro ao realizar o login.' }); // Resposta de erro interno
        }
    }
};