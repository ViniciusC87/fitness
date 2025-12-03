// src/routes/routes.js (Versão Final Corrigida)

const express = require('express'); // Importa o framework Express
const router = express.Router(); // Cria uma nova instância de Router do Express para definir as rotas

// --- Importação dos Controllers e Middlewares ---
// Confirmação dos caminhos
const AuthController = require('../controllers/AuthController'); // Importa as funções de Cadastro e Login
const ExerciciosController = require('../controllers/ExerciciosController'); // Importa as funções CRUD de Exercícios
const DashboardController = require('../controllers/DashboardController'); // Importa a função de Orquestração do Dashboard
const authMiddleware = require('../middlewares/authMiddleware'); // Importa a função de verificação do Token JWT


// --- Rotas de Autenticação (Acesso Público) ---
// Rota para registrar um novo usuário
router.post('/usuarios/cadastro', AuthController.cadastro);
// Rota para autenticar um usuário e obter o JWT
router.post('/usuarios/login', AuthController.login);


// --- Rotas Protegidas (Requerem JWT) ---

// Rota para criar um novo registro de exercício (Método: Create do CRUD)
// Aplica o middleware authMiddleware.verifyToken antes de executar o controller
router.post('/exercicios', authMiddleware.verifyToken, ExerciciosController.create); 

// Rota para listar os exercícios do usuário autenticado (Método: Read/Index do CRUD)
router.get('/exercicios', authMiddleware.verifyToken, ExerciciosController.index); 

// Rota para atualizar um registro específico (Método: Update do CRUD)
// O ':id' é um parâmetro dinâmico da URL
router.put('/exercicios/:id', authMiddleware.verifyToken, ExerciciosController.update);

// Rota para deletar um registro específico (Método: Delete do CRUD)
router.delete('/exercicios/:id', authMiddleware.verifyToken, ExerciciosController.delete); 


// Rota para obter todos os dados consolidados do Dashboard (requisição complexa)
router.get('/dashboard', authMiddleware.verifyToken, DashboardController.dashboard);


// Exporta o objeto router para ser utilizado pelo servidor principal (server.js)
module.exports = router;