// src/controllers/DashboardController.js

const knex = require('../database/connection'); // Módulo de conexão com o banco de dados Knex
const axios = require('axios'); // Cliente HTTP para requisições externas (APIs de clima e sugestão)

// --- Variáveis de Configuração do .env ---
const OPENWEATHER_KEY = process.env.OPENWEATHER_KEY; // Chave de acesso à API OpenWeatherMap
const WEATHER_CITY = process.env.WEATHER_CITY || 'Sao Paulo'; // Cidade configurada, default 'Sao Paulo'
const METRIC_UNITS = 'metric'; // Unidade de medida para o clima (Celsius)

// --- 1. Funções Auxiliares (Promessas) ---
// Função assíncrona para buscar o resumo de exercícios do usuário na última semana
async function buscarExerciciosSemanais(usuarioId) {
    const dataInicial = new Date();
    dataInicial.setDate(dataInicial.getDate() - 7); // Define a data de 7 dias atrás

    // Consulta Knex para calcular a soma dos minutos e a contagem total de registros
    const resumo = await knex('registros_exercicio')
        .where('usuario_id', usuarioId)
        .where('data', '>=', dataInicial.toISOString().slice(0, 10)) // Filtra registros da última semana
        .sum('duracao_minutos as total_duracao_minutos')
        .count('id as total_registros')
        .first(); // Obtém apenas o primeiro resultado do resumo

    // Segunda consulta Knex para obter a lista detalhada dos exercícios
    const lista = await knex('registros_exercicio')
        .where('usuario_id', usuarioId)
        .where('data', '>=', dataInicial.toISOString().slice(0, 10)) // Filtra registros da última semana
        .select('*') // Seleciona todas as colunas
        .orderBy('data', 'desc'); // Ordena por data decrescente

    // Retorna um objeto consolidado, tratando valores nulos para zero
    return {
        total_registros: parseInt(resumo.total_registros) || 0,
        total_duracao_minutos: parseFloat(resumo.total_duracao_minutos) || 0,
        lista: lista,
    };
}

// Função assíncrona para buscar dados climáticos da API OpenWeatherMap
async function buscarClimaAtual() {
    // Implementação de Mock/Fallback se a chave da API não estiver configurada no .env
    if (!OPENWEATHER_KEY) {
        return { cidade: WEATHER_CITY, temperatura: '25.0°C (MOCK)', condicao: 'Dados de Clima Simulados - Chave .env Ausente' };
    }

    // Construção da URL de requisição à API OpenWeatherMap
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${WEATHER_CITY}&units=${METRIC_UNITS}&appid=${OPENWEATHER_KEY}&lang=pt_br`;

    try {
        // Execução da requisição HTTP usando Axios
        const response = await axios.get(url);
        const data = response.data;
        // Retorna um objeto com dados relevantes do clima
        return { cidade: data.name, temperatura: `${data.main.temp}°C`, condicao: data.weather[0].description };
    } catch (error) {
        // Implementação de Fallback em caso de falha de requisição (erro de rede ou API Key inválida)
        return { cidade: WEATHER_CITY, temperatura: '20.0°C (Falha na API)', condicao: 'Verifique a OPENWEATHER_KEY ou a rede' };
    }
}

// Função para simular a resposta da Bored API, conforme o requisito do projeto (Mock)
function buscarSugestaoAtividade() {
    // Retorna uma Promise resolvida imediatamente com dados estáticos de simulação
    return Promise.resolve({ 
        data: {
            activity: 'SUGESTÃO MOCK: Fazer alongamento ou meditação. (Requisito da Bored API)', 
            type: 'recreational', 
            participants: 1 
        } 
    });
}


module.exports = {
    // Método principal: GET /dashboard
    // Responsável por orquestrar a busca de dados de múltiplas fontes
    async dashboard(req, res) {
        const usuarioId = req.usuario.id; // Obtém o ID do usuário autenticado pelo JWT

        try {
            // Utilização do Promise.all para executar as três funções de busca de dados (fontes diferentes)
            // de forma concorrente e aguardar a conclusão de todas.
            const [exercicios, clima, sugestao] = await Promise.all([
                buscarExerciciosSemanais(usuarioId), // 1. Banco de Dados (Knex)
                buscarClimaAtual(),                  // 2. API Externa (Axios/OpenWeatherMap)
                buscarSugestaoAtividade()            // 3. Mock da API Externa (Simulação)
            ]);

            // Consolidação dos resultados em um único objeto de resposta JSON (Status 200 OK)
            return res.json({
                usuario_id: usuarioId,
                resumo_exercicios_semanais: exercicios, // Dados consolidados do Knex
                clima_atual: clima,                     // Dados consolidados do Clima (Axios/Mock)
                sugestao_recreativa: {                  // Dados da Sugestão (Mock/Simulação)
                    atividade: sugestao.data.activity,
                    tipo: sugestao.data.type,
                    participantes: sugestao.data.participants
                }
            });

        } catch (error) {
            // Em caso de qualquer erro crítico em qualquer Promise, captura a falha e retorna erro 500
            console.error('[Erro na Orquestração do Dashboard]:', error); 
            return res.status(500).json({ error: 'Falha ao unificar dados do dashboard.' });
        }
    }
};