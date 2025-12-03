// knexfile.js
require('dotenv').config(); // Carrega as variáveis de ambiente do arquivo .env para o process.env

module.exports = {
    // Definição do ambiente de Desenvolvimento (development)
    development: {
        
        // --- Configuração Básica de Conexão ---
        client: 'mysql2', // Define o driver SQL a ser usado (MySQL com o pacote mysql2)
        connection: {
            // Endereço do host do banco de dados (prioriza DB_HOST do .env, senão usa localhost)
            host: process.env.DB_HOST || '127.0.0.1', 
            // Porta de conexão (prioriza DB_PORT do .env, senão usa 3306)
            port: process.env.DB_PORT || 3306, 
            // Usuário para autenticação (prioriza DB_USER do .env, senão usa 'root' - padrão XAMPP/MAMP)
            user: process.env.DB_USER || 'root', 
            // Senha para autenticação (prioriza DB_PASSWORD do .env, senão usa vazio)
            password: process.env.DB_PASSWORD || '', // Valor padrão vazio
            // Nome do banco de dados a ser utilizado (prioriza DB_NAME do .env, senão usa 'fitness_dashboard')
            database: process.env.DB_NAME || 'fitness_dashboard' 
        },
        
        // --- Configuração do Pool de Conexões ---
        pool: {
            min: 2, // Número mínimo de conexões mantidas abertas no pool
            max: 10, // Número máximo de conexões permitidas no pool
            idleTimeoutMillis: 30000 // Tempo máximo (em ms) que uma conexão pode ficar ociosa antes de ser fechada
        },
        acquireTimeout: 60000, // Tempo máximo (em ms) para tentar adquirir uma conexão do pool
        
        // --- Configuração de Migrações (Database Schema Management) ---
        migrations: {
            // Define o diretório onde os arquivos de migração (criação/alteração de tabelas) estão localizados
            directory: './src/database/migrations'
        },
        // --- Configuração de Seeds (Database Seeding) ---
        seeds: {
            // Define o diretório onde os arquivos de seeds (população inicial de dados) estão localizados
            directory: './src/database/seeds'
        },
        
        // --- Opções Adicionais ---
        // Opção específica para SQLite, mas geralmente definida como 'true' para consistência.
        // Força a inserção de 'null' em colunas com valor padrão, em vez de 'default'.
        useNullAsDefault: true, 
    }
};