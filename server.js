// server.js (Localizado na raiz do projeto)

const express = require('express'); // Importa o framework Express
const helmet = require('helmet'); // Importa o middleware Helmet (segurança HTTP)
const cors = require('cors'); // Importa o middleware CORS (Controle de Acesso)
require('dotenv').config(); // Carrega as variáveis de ambiente do arquivo .env

// Importa o módulo de rotas (routes.js) que define todos os endpoints da aplicação
const routes = require('./src/routes/routes'); 

const app = express(); // Inicializa o aplicativo Express

// --- Configuração de Middlewares ---

// Adiciona o middleware Helmet para definir cabeçalhos HTTP relacionados à segurança
app.use(helmet()); 
// Adiciona o middleware CORS, permitindo que o frontend acesse a API (evita problemas de Same-Origin Policy)
app.use(cors()); 
// Habilita o Express a processar e analisar dados JSON do corpo das requisições (req.body)
app.use(express.json()); 


// --- Roteamento ---
// Define que todas as rotas importadas ('routes') serão utilizadas pela aplicação
app.use(routes);

// --- Inicialização do Servidor ---
// Define a porta, priorizando a variável de ambiente PORT, senão usa 3333
const PORT = process.env.PORT || 3333;

// Coloca o servidor em modo de escuta (listening) na porta definida
app.listen(PORT, () => {
    // Exibe uma mensagem de sucesso no console após a inicialização
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});