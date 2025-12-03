const knex = require('../database/connection'); // Módulo de conexão com o banco de dados (Knex)

module.exports = {
    // Método POST /exercicios: Responsável por criar um novo registro de exercício
    async create(req, res) {
        const { tipo_exercicio, duracao_minutos, data } = req.body; // Desestruturação dos dados do corpo da requisição
        const usuario_id = req.usuario.id; // Obtém o ID do usuário autenticado via JWT (middleware)

        try {
            // Se a data não for fornecida no body, utiliza a data/hora atual do sistema.
            // A utilização de new Date().toISOString() previne erros de estrutura circular (TypeError) no retorno JSON.
            const dataRegistro = data ? data : new Date().toISOString(); 

            // Insere o novo registro na tabela 'registros_exercicio'
            // O [id] captura o ID do registro recém-criado (para compatibilidade com MySQL)
            const [id] = await knex('registros_exercicio').insert({
                tipo_exercicio,
                duracao_minutos,
                data: dataRegistro,
                usuario_id // Associa o registro ao ID do usuário autenticado
            });
            
            // Resposta de sucesso (Status 201 Created), retornando o objeto criado
            return res.status(201).json({ 
                id: id, 
                tipo_exercicio, 
                duracao_minutos, 
                data: dataRegistro 
            });
        } catch (error) {
            console.error(error); // Registro do erro no console do servidor
            return res.status(500).json({ error: 'Erro ao registrar o exercício.' }); // Resposta de erro interno
        }
    },

    // Método GET /exercicios: Responsável por listar todos os exercícios do usuário autenticado
    async index(req, res) {
        const usuario_id = req.usuario.id; // Obtém o ID do usuário autenticado (Lógica de Posse)

        try {
            // Busca todos os registros onde o 'usuario_id' corresponde ao ID do usuário logado
            const exercicios = await knex('registros_exercicio')
                .where('usuario_id', usuario_id) // Filtro de posse
                .select('*')
                .orderBy('data', 'desc'); // Ordena pelo mais recente

            // Retorna a lista de exercícios (Status 200 OK)
            return res.json(exercicios);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao listar exercícios.' });
        }
    },

    // Método PUT /exercicios/:id: Responsável por atualizar um registro existente
    async update(req, res) {
        const { id } = req.params; // ID do registro a ser atualizado (dos parâmetros da URL)
        const { duracao_minutos } = req.body; // Dados a serem atualizados
        const usuario_id = req.usuario.id; // ID do usuário autenticado (Lógica de Posse)

        try {
            // Atualiza o registro, utilizando filtro duplo (id E usuario_id)
            // O count retorna o número de linhas afetadas (0 ou 1, devido ao filtro)
            const count = await knex('registros_exercicio')
                .where({ id: id, usuario_id: usuario_id }) // Lógica de Posse: Garante que só o dono possa atualizar
                .update({ duracao_minutos });

            if (count === 0) {
                // Se count for 0, o registro não existe ou não pertence ao usuário (acesso negado)
                return res.status(404).json({ error: 'Registro não encontrado ou acesso negado.' });
            }

            // Resposta de sucesso (Status 200 OK)
            return res.json({ message: 'Duração atualizada com sucesso.' });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao atualizar o exercício.' });
        }
    },

    // Método DELETE /exercicios/:id: Responsável por deletar um registro existente
    async delete(req, res) {
        const { id } = req.params; // ID do registro a ser deletado
        const usuario_id = req.usuario.id; // ID do usuário autenticado (Lógica de Posse)

        try {
            // Deleta o registro, utilizando filtro duplo (id E usuario_id)
            const count = await knex('registros_exercicio')
                .where({ id: id, usuario_id: usuario_id }) // Lógica de Posse: Garante que só o dono possa deletar
                .del(); // Executa a operação de exclusão

            if (count === 0) {
                // Se count for 0, o registro não foi encontrado ou o usuário não tem permissão
                return res.status(404).json({ error: 'Registro não encontrado ou acesso negado.' });
            }

            // Resposta de sucesso sem conteúdo (Status 204 No Content)
            return res.status(204).send();
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao deletar o exercício.' });
        }
    }
};