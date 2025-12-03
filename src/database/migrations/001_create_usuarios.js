// Migration para criar a tabela 'usuarios'
// A função 'exports.up' é executada quando a migração é aplicada (criação da tabela).
exports.up = function(knex) {
    // Retorna a Promessa da criação do schema da tabela
    return knex.schema.createTable('usuarios', table => {
        
        // Define a coluna 'id' como chave primária auto-incrementável (Primary Key)
        table.increments('id').primary(); 
        
        // Define a coluna 'email' como string, garante que seja única (UNIQUE) e não nula (NOT NULL)
        // O índice UNIQUE é crucial para a funcionalidade de login/cadastro.
        table.string('email').unique().notNullable(); 
        
        // Define a coluna 'senha_hash' como string, que armazenará a senha criptografada (bcrypt). Não pode ser nula.
        table.string('senha_hash').notNullable(); 
    });
};

// A função 'exports.down' é executada quando a migração é revertida (deleção da tabela).
exports.down = function(knex) {
    // Retorna a Promessa da exclusão da tabela 'usuarios'
    return knex.schema.dropTable('usuarios');
};