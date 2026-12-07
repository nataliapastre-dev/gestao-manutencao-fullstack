
import Fastify, { type FastifyError } from 'fastify'

import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUI from '@fastify/swagger-ui'

import { colaboradoresRoutes } from './routes/colaboradores.js'
import { equipesRoutes } from './routes/equipes.js'
import { ciclosRoutes } from './routes/ciclos.js'
import { modelosAvaliacaoRoutes } from './routes/modelos-avaliacao.js'
import { avaliacoesRoutes } from './routes/avaliacoes.js'
import { feedbackRoutes } from './routes/feedback.js'
import { reunioesRoutes } from './routes/reunioes.js'
import { permissoesRoutes } from './routes/permissoes.js'

const app = Fastify({
  logger: {
    level: 'info',
  },
})

const origensPermitidas = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://localhost:5176',
  'http://127.0.0.1:5176',
  'http://192.168.15.9:5176',
  'https://nataliapastre-dev.github.io',
]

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

async function iniciarServidor() {
  try {
    await app.register(cors, {
      origin: (origin, callback) => {
        if (!origin || origensPermitidas.includes(origin)) {
          callback(null, true)
          return
        }

        callback(new Error('Origem não permitida pelo CORS'), false)
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })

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
          { name: 'Colaboradores', description: 'Operações de gerenciamento de colaboradores.' },
          { name: 'Equipes', description: 'Operações de gerenciamento de equipes.' },
          { name: 'Ciclos', description: 'Gerenciamento dos ciclos de avaliação.' },
          { name: 'Modelos de Avaliação', description: 'Criação e gerenciamento de modelos, critérios e opções de resposta.' },
          { name: 'Avaliações', description: 'Criação, consulta, respostas e histórico das avaliações individuais.' },
          { name: 'Feedback', description: 'Registro, consulta, edição e histórico de feedbacks dos colaboradores.' },
          { name: 'Reuniões 1:1', description: 'Agendamento, consulta, edição e acompanhamento das reuniões individuais e planos de ação.' },
          { name: 'Permissões', description: 'Consulta, atualização e restauração das permissões de acesso por perfil.' },
        ],
      },
    })

    await app.register(colaboradoresRoutes)
    await app.register(equipesRoutes)
    await app.register(ciclosRoutes)
    await app.register(modelosAvaliacaoRoutes)
    await app.register(avaliacoesRoutes)
    await app.register(feedbackRoutes)
    await app.register(reunioesRoutes)
    await app.register(permissoesRoutes)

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

    await app.register(swaggerUI, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false,
      },
    })

    const PORT = Number(process.env.PORT) || 3333

    await app.listen({
      port: PORT,
      host: '0.0.0.0',
    })

    app.log.info(`Servidor rodando na porta ${PORT}`)
    app.log.info('Documentação Swagger em /docs/')
    app.log.info('Especificação OpenAPI em /docs/json')
  } catch (error: unknown) {
    app.log.error({ err: error }, 'Falha ao iniciar o servidor')

    await app.close().catch((erro: unknown) => {
      app.log.error({ err: erro }, 'Falha ao encerrar o servidor')
    })

    process.exitCode = 1
  }
}

iniciarServidor()
