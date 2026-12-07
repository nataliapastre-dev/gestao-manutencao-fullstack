import Fastify, { type FastifyError } from 'fastify'

import cors from '@fastify/cors'

import swagger from '@fastify/swagger'

import swaggerUI from '@fastify/swagger-ui'

// Com module/moduleResolution NodeNext, use .js nos imports relativos.
// O TypeScript resolve esses caminhos para os arquivos .ts.
import { colaboradoresRoutes } from './routes/colaboradores.js'
import { equipesRoutes } from './routes/equipes.js'
import { ciclosRoutes } from './routes/ciclos.js'
import { modelosAvaliacaoRoutes } from './routes/modelos-avaliacao.js'
import { avaliacoesRoutes } from './routes/avaliacoes.js'
import { feedbackRoutes } from './routes/feedback.js'
import { reunioesRoutes } from './routes/reunioes.js'
import { permissoesRoutes } from './routes/permissoes.js'

// ==========================================
// CONFIGURAÇÃO DO SERVIDOR
// ==========================================

const app = Fastify({
  logger: {
    level: 'info',
  },
})

// ==========================================
// ORIGENS PERMITIDAS PELO CORS
// ==========================================

const origensPermitidas = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5176',
  'http://127.0.0.1:5176',
]

// ==========================================
// TRATAMENTO GLOBAL DE ERROS
// ==========================================

app.setErrorHandler((error: FastifyError, request, reply) => {
  request.log.error(
    {
      err: error,
      requestId: request.id,
      method: request.method,
      url: request.url,
      statusCode: error.statusCode ?? 500,
      validation: error.validation,
      stack: error.stack,
    },
    'Erro ao processar requisição',
  )

  if (error.validation) {
    return reply.status(400).send({
      erro: 'Dados inválidos',
      mensagem: 'Verifique os dados enviados na requisição.',
    })
  }

  const statusCode =
    error.statusCode && error.statusCode >= 400 && error.statusCode < 600
      ? error.statusCode
      : 500

  return reply.status(statusCode).send({
    erro:
      statusCode === 500
        ? 'Erro interno do servidor'
        : 'Não foi possível concluir a solicitação',
    mensagem:
      statusCode === 500
        ? 'Ocorreu um erro inesperado. Consulte o log do backend usando o requestId.'
        : error.message,
    requestId: request.id,
  })
})

// ==========================================
// TRATAMENTO DE ROTAS NÃO ENCONTRADAS
// ==========================================

app.setNotFoundHandler((request, reply) => {
  request.log.warn(
    {
      requestId: request.id,
      method: request.method,
      url: request.url,
    },
    'Rota não encontrada',
  )

  return reply.status(404).send({
    erro: 'Rota não encontrada',
    mensagem: `Não existe uma rota para ${request.method} ${request.url}.`,
    requestId: request.id,
  })
})

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================

async function iniciarServidor() {
  try {
    // ========================================
    // CONFIGURAÇÃO DO CORS
    // ========================================

    await app.register(cors, {
      origin: origensPermitidas,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })

    // ========================================
    // CONFIGURAÇÃO OPENAPI / SWAGGER
    // ========================================

    await app.register(swagger, {
      mode: 'dynamic',
      openapi: {
        openapi: '3.0.3',
        info: {
          title: 'API Gestão de Manutenção',
          description:
            'API para gerenciamento de colaboradores, equipes, ciclos, modelos, avaliações, feedbacks, reuniões 1:1 e permissões por perfil.',
          version: '1.0.0',
        },
        tags: [
          {
            name: 'Colaboradores',
            description: 'Operações de gerenciamento de colaboradores.',
          },
          {
            name: 'Equipes',
            description: 'Operações de gerenciamento de equipes.',
          },
          {
            name: 'Ciclos',
            description: 'Gerenciamento dos ciclos de avaliação.',
          },
          {
            name: 'Modelos de Avaliação',
            description:
              'Criação e gerenciamento de modelos, critérios e opções de resposta.',
          },
          {
            name: 'Avaliações',
            description:
              'Criação, consulta, respostas e histórico das avaliações individuais.',
          },
          {
            name: 'Feedback',
            description:
              'Registro, consulta, edição e histórico de feedbacks dos colaboradores.',
          },
          {
            name: 'Reuniões 1:1',
            description:
              'Agendamento, consulta, edição e acompanhamento das reuniões individuais e planos de ação.',
          },
          {
            name: 'Permissões',
            description:
              'Consulta, atualização e restauração das permissões de acesso por perfil.',
          },
        ],
      },
    })

    // ========================================
    // REGISTRO DAS ROTAS
    // ========================================

    await app.register(colaboradoresRoutes)
    await app.register(equipesRoutes)
    await app.register(ciclosRoutes)
    await app.register(modelosAvaliacaoRoutes)
    await app.register(avaliacoesRoutes)
    await app.register(feedbackRoutes)
    await app.register(reunioesRoutes)
    await app.register(permissoesRoutes)

    // ========================================
    // ROTA INICIAL DA API
    // ========================================

    app.get('/', async () => ({
      status: 'ok',
      mensagem: 'API Gestão de Manutenção funcionando!',
      documentacao: '/docs/',
      especificacao: '/docs/json',
      rotas: {
        colaboradores: '/colaboradores',
        equipes: '/equipes',
        ciclos: '/ciclos',
        modelosAvaliacao: '/modelos-avaliacao',
        avaliacoes: '/avaliacoes',
        respostasAvaliacao: '/avaliacoes/:id/respostas',
        historicoColaborador: '/avaliacoes/colaborador/:colaboradorId',
        feedback: '/feedback',
        feedbackPorId: '/feedback/:id',
        historicoFeedbackColaborador: '/feedback/colaborador/:colaboradorId',
        reunioes: '/reunioes',
        reuniaoPorId: '/reunioes/:id',
        reunioesPorColaborador: '/reunioes/colaborador/:colaboradorId',
        permissoes: '/permissoes',
        permissoesPorPerfil: '/permissoes/:perfil',
        atualizarPermissoes: 'PUT /permissoes/:perfil',
        restaurarPermissoesPadrao: 'POST /permissoes/restaurar-padrao',
      },
    }))

    // ========================================
    // INTERFACE VISUAL DO SWAGGER
    // ========================================

    await app.register(swaggerUI, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false,
      },
    })

    // ========================================
    // INICIALIZAÇÃO DO SERVIDOR
    // ========================================

    await app.listen({
      port: 3333,
      host: '0.0.0.0',
    })

    app.log.info('Servidor rodando em http://localhost:3333')
    app.log.info('Documentação Swagger em http://localhost:3333/docs/')
    app.log.info('Especificação OpenAPI em http://localhost:3333/docs/json')
  } catch (error: unknown) {
    app.log.error({ err: error }, 'Falha ao iniciar o servidor')

    await app.close().catch((erro: unknown) => {
      app.log.error({ err: erro }, 'Falha ao encerrar o servidor')
    })

    process.exitCode = 1
  }
}

// ==========================================
// EXECUÇÃO
// ==========================================

// Esta chamada é indispensável para iniciar a API.
iniciarServidor()