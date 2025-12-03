// src/database/connection.js

const knex = require('knex'); // Importa a biblioteca principal do Knex (construtor de queries SQL)
const knexfile = require('../../knexfile'); // Importa o arquivo de configuração do Knex (knexfile.js), que define os ambientes
require('dotenv').config({ path: './.env' }); // Carrega as variáveis de ambiente do arquivo .env para o process.env

// A função knex() recebe a configuração de ambiente desejada do knexfile.
// Neste caso, está sendo carregada a configuração de 'development' (desenvolvimento).
const connection = knex(knexfile.development);

// Exporta o objeto de conexão Knex configurado, tornando-o acessível para outros módulos (controllers, etc.)
module.exports = connection;