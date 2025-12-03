// Migration para criar a tabela 'registros_exercicio' com Chave Estrangeira
// A função 'exports.up' é executada quando a migração é aplicada (criação da tabela).
exports.up = function(knex) {
    // Retorna a Promessa da criação do schema da tabela
    return knex.schema.createTable('registros_exercicio', table => {
        
        // Define a coluna 'id' como chave primária auto-incrementável (Primary Key)
        table.increments('id').primary();
        
        // Define a coluna 'tipo_exercicio' como string, que armazena o tipo de exercício, e não pode ser nula
        table.string('tipo_exercicio').notNullable();
        
        // Define a coluna 'duracao_minutos' como integer, que armazena a duração do exercício, e não pode ser nula
        table.integer('duracao_minutos').notNullable();
        
        // Define a coluna 'data' como timestamp (data e hora), com valor padrão para a hora atual do banco de dados (knex.fn.now()), e não pode ser nula
        table.timestamp('data').defaultTo(knex.fn.now()).notNullable();
        
        // --- Definição da Coluna para a Chave Estrangeira ---
        
        // Define a coluna 'usuario_id' como integer (para armazenar o ID do usuário)
        table.integer('usuario_id')
             // Garante que o número seja positivo (UNSIGNED), comum para IDs em MySQL
             .unsigned() 
             // Garante que este campo não pode ser nulo (NOT NULL), o registro deve ter um dono
             .notNullable(); 
             
        // --- Criação do Vínculo de Chave Estrangeira (Foreign Key Constraint) ---
             
        // Define que a coluna 'usuario_id' será uma chave estrangeira (FK)
        table.foreign('usuario_id')
             // Faz referência à coluna 'id'
             .references('id')
             // Na tabela 'usuarios'
             .inTable('usuarios')
             // Ação ON UPDATE: Se o ID do usuário na tabela 'usuarios' mudar, o valor é atualizado automaticamente aqui (CASCADE)
             .onUpdate('CASCADE')
             // Ação ON DELETE: Se o usuário for deletado da tabela 'usuarios', todos os seus registros de exercícios também são deletados (CASCADE)
             .onDelete('CASCADE');
    });
};

// A função 'exports.down' é executada quando a migração é revertida (deleção da tabela).
exports.down = function(knex) {
    // Retorna a Promessa da exclusão da tabela 'registros_exercicio'
    return knex.schema.dropTable('registros_exercicio');
};