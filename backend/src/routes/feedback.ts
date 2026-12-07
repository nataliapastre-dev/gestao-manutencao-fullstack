import { FastifyInstance } from 'fastify'

 

import { prisma } from '../prisma'

 

// =========================================================

 

// TIPOS

 

// =========================================================

 

type FeedbackBody = {

 

  titulo?: string

 

  mensagem?: string

 

  tipo?: string

 

  visibilidade?: string

 

  autorId?: number | null

 

  destinatarioId?: number

 

}

 

type FiltrosFeedback = {

 

  colaboradorId?: string

 

  destinatarioId?: string

 

  autorId?: string

 

  tipo?: string

 

  visibilidade?: string

 

}

 

// =========================================================

 

// FUNÇÕES AUXILIARES

 

// =========================================================

 

function validarId(id: unknown): number | null {

 

  const numero = Number(id)

 

  if (!Number.isInteger(numero) || numero <= 0) {

 

    return null

 

  }

 

  return numero

 

}

 

function validarTexto(

 

  valor: unknown,

 

  campo: string,

 

): string | null {

 

  if (typeof valor !== 'string' || valor.trim() === '') {

 

    return `O campo ${campo} é obrigatório`

 

  }

 

  return null

 

}

 

function respostaErro(mensagem: string) {

 

  return { mensagem }

 

}

 

async function colaboradorExiste(id: number): Promise<boolean> {

 

  const colaborador = await prisma.colaborador.findUnique({

 

    where: { id },

 

    select: { id: true },

 

  })

 

  return Boolean(colaborador)

 

}

 

// Dados relacionados que serão apresentados nas consultas.

 

const incluirRelacionamentos = {

 

  autor: {

 

    select: {

 

      id: true,

 

      nome: true,

 

      cargo: true,

 

      setor: true,

 

    },

 

  },

 

  destinatario: {

 

    select: {

 

      id: true,

 

      nome: true,

 

      cargo: true,

 

      setor: true,

 

      status: true,

 

    },

 

  },

 

}

 

// =========================================================

 

// ROTAS DE FEEDBACK

 

// =========================================================

 

export async function feedbackRoutes(app: FastifyInstance) {

 

  // =======================================================

 

  // GET /feedback

 

  // Listar feedbacks com filtros opcionais

 

  // =======================================================

 

  app.get(

 

    '/feedback',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Listar feedbacks',

 

        description: 'Lista feedbacks com filtros opcionais por colaborador, autor, tipo e visibilidade.',

 

      },

 

    },

 

    async (request, reply) => {

 

    const filtros = request.query as FiltrosFeedback

 

    const where: Record<string, unknown> = {}

 

    const destinatarioId =

 

      filtros.destinatarioId ?? filtros.colaboradorId

 

    if (destinatarioId !== undefined) {

 

      const id = validarId(destinatarioId)

 

      if (!id) {

 

        return reply.status(400).send(

 

          respostaErro('ID do colaborador inválido'),

 

        )

 

      }

 

      where.destinatarioId = id

 

    }

 

    if (filtros.autorId !== undefined) {

 

      const id = validarId(filtros.autorId)

 

      if (!id) {

 

        return reply.status(400).send(

 

          respostaErro('ID do autor inválido'),

 

        )

 

      }

 

      where.autorId = id

 

    }

 

    if (filtros.tipo?.trim()) {

 

      where.tipo = filtros.tipo.trim()

 

    }

 

    if (filtros.visibilidade?.trim()) {

 

      where.visibilidade = filtros.visibilidade.trim()

 

    }

 

    const feedbacks = await prisma.feedback.findMany({

 

      where,

 

      include: incluirRelacionamentos,

 

      orderBy: {

 

        criadoEm: 'desc',

 

      },

 

    })

 

    return reply.send(feedbacks)

 

  })

 

  // =======================================================

 

  // GET /feedback/colaborador/:colaboradorId

 

  // Histórico de feedbacks de um colaborador

 

  // =======================================================

 

  app.get(

 

    '/feedback/colaborador/:colaboradorId',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Listar histórico de feedbacks do colaborador',

 

        description: 'Retorna os dados do colaborador e seus feedbacks recebidos.',

 

      },

 

    },

 

    async (request, reply) => {

 

      const { colaboradorId: idParametro } = request.params as {

 

        colaboradorId: string

 

      }

 

      const colaboradorId = validarId(idParametro)

 

      if (!colaboradorId) {

 

        return reply.status(400).send(

 

          respostaErro('ID do colaborador inválido'),

 

        )

 

      }

 

      const colaborador = await prisma.colaborador.findUnique({

 

        where: { id: colaboradorId },

 

        select: {

 

          id: true,

 

          nome: true,

 

          cargo: true,

 

          setor: true,

 

          status: true,

 

        },

 

      })

 

      if (!colaborador) {

 

        return reply.status(404).send(

 

          respostaErro('Colaborador não encontrado'),

 

        )

 

      }

 

      const feedbacks = await prisma.feedback.findMany({

 

        where: {

 

          destinatarioId: colaboradorId,

 

        },

 

        include: incluirRelacionamentos,

 

        orderBy: {

 

          criadoEm: 'desc',

 

        },

 

      })

 

      return reply.send({

 

        colaborador,

 

        total: feedbacks.length,

 

        feedbacks,

 

      })

 

    },

 

  )

 

  // =======================================================

 

  // GET /feedback/:id

 

  // Buscar feedback por ID

 

  // =======================================================

 

  app.get(

 

    '/feedback/:id',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Buscar feedback por ID',

 

        description: 'Retorna um feedback específico com os dados do autor e destinatário.',

 

      },

 

    },

 

    async (request, reply) => {

 

    const { id: idParametro } = request.params as {

 

      id: string

 

    }

 

    const id = validarId(idParametro)

 

    if (!id) {

 

      return reply.status(400).send(

 

        respostaErro('ID do feedback inválido'),

 

      )

 

    }

 

    const feedback = await prisma.feedback.findUnique({

 

      where: { id },

 

      include: incluirRelacionamentos,

 

    })

 

    if (!feedback) {

 

      return reply.status(404).send(

 

        respostaErro('Feedback não encontrado'),

 

      )

 

    }

 

    return reply.send(feedback)

 

  })

 

  // =======================================================

 

  // POST /feedback

 

  // Cadastrar novo feedback

 

  // =======================================================

 

  app.post(

 

    '/feedback',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Cadastrar feedback',

 

        description: 'Registra um novo feedback para um colaborador.',

 

      },

 

    },

 

    async (request, reply) => {

 

    const dados = request.body as FeedbackBody

 

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {

 

      return reply.status(400).send(

 

        respostaErro('Envie os dados do feedback'),

 

      )

 

    }

 

    const erroTitulo = validarTexto(dados.titulo, 'título')

 

    const erroMensagem = validarTexto(dados.mensagem, 'mensagem')

 

    if (erroTitulo || erroMensagem) {

 

      return reply.status(400).send(

 

        respostaErro(erroTitulo ?? erroMensagem!),

 

      )

 

    }

 

    const destinatarioId = validarId(dados.destinatarioId)

 

    if (!destinatarioId) {

 

      return reply.status(400).send(

 

        respostaErro('Selecione um colaborador para receber o feedback'),

 

      )

 

    }

 

    if (

 

      dados.autorId !== undefined &&

 

      dados.autorId !== null &&

 

      !validarId(dados.autorId)

 

    ) {

 

      return reply.status(400).send(

 

        respostaErro('ID do autor inválido'),

 

      )

 

    }

 

    const destinatarioExiste = await colaboradorExiste(destinatarioId)

 

    if (!destinatarioExiste) {

 

      return reply.status(404).send(

 

        respostaErro('Colaborador destinatário não encontrado'),

 

      )

 

    }

 

    if (dados.autorId != null) {

 

      const autorExiste = await colaboradorExiste(dados.autorId)

 

      if (!autorExiste) {

 

        return reply.status(404).send(

 

          respostaErro('Colaborador autor não encontrado'),

 

        )

 

      }

 

    }

 

    const feedback = await prisma.feedback.create({

 

      data: {

 

        titulo: dados.titulo!.trim(),

 

        mensagem: dados.mensagem!.trim(),

 

        tipo: dados.tipo?.trim() || 'Desenvolvimento',

 

        visibilidade: dados.visibilidade?.trim() || 'Privado',

 

        autorId: dados.autorId ?? null,

 

        destinatarioId,

 

      },

 

      include: incluirRelacionamentos,

 

    })

 

    return reply.status(201).send(feedback)

 

  })

 

  // =======================================================

 

  // PUT /feedback/:id

 

  // Atualizar feedback

 

  // =======================================================

 

  app.put(

 

    '/feedback/:id',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Atualizar feedback',

 

        description: 'Atualiza os campos enviados de um feedback existente.',

 

      },

 

    },

 

    async (request, reply) => {

 

    const { id: idParametro } = request.params as {

 

      id: string

 

    }

 

    const id = validarId(idParametro)

 

    const dados = request.body as FeedbackBody

 

    if (!id) {

 

      return reply.status(400).send(

 

        respostaErro('ID do feedback inválido'),

 

      )

 

    }

 

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {

 

      return reply.status(400).send(

 

        respostaErro('Envie os dados para atualização'),

 

      )

 

    }

 

    const existente = await prisma.feedback.findUnique({

 

      where: { id },

 

      select: { id: true },

 

    })

 

    if (!existente) {

 

      return reply.status(404).send(

 

        respostaErro('Feedback não encontrado'),

 

      )

 

    }

 

    const camposPermitidos = [

 

      'titulo',

 

      'mensagem',

 

      'tipo',

 

      'visibilidade',

 

      'autorId',

 

      'destinatarioId',

 

    ]

 

    const camposEnviados = Object.keys(dados).filter((campo) =>

 

      camposPermitidos.includes(campo),

 

    )

 

    if (camposEnviados.length === 0) {

 

      return reply.status(400).send(

 

        respostaErro('Envie ao menos um campo para atualizar'),

 

      )

 

    }

 

    if (

 

      dados.titulo !== undefined &&

 

      !dados.titulo.trim()

 

    ) {

 

      return reply.status(400).send(

 

        respostaErro('O título não pode ficar vazio'),

 

      )

 

    }

 

    if (

 

      dados.mensagem !== undefined &&

 

      !dados.mensagem.trim()

 

    ) {

 

      return reply.status(400).send(

 

        respostaErro('A mensagem não pode ficar vazia'),

 

      )

 

    }

 

    if (

 

      dados.destinatarioId !== undefined &&

 

      !validarId(dados.destinatarioId)

 

    ) {

 

      return reply.status(400).send(

 

        respostaErro('ID do destinatário inválido'),

 

      )

 

    }

 

    if (

 

      dados.autorId !== undefined &&

 

      dados.autorId !== null &&

 

      !validarId(dados.autorId)

 

    ) {

 

      return reply.status(400).send(

 

        respostaErro('ID do autor inválido'),

 

      )

 

    }

 

    if (dados.destinatarioId !== undefined) {

 

      const existe = await colaboradorExiste(dados.destinatarioId)

 

      if (!existe) {

 

        return reply.status(404).send(

 

          respostaErro('Colaborador destinatário não encontrado'),

 

        )

 

      }

 

    }

 

    if (dados.autorId != null) {

 

      const existe = await colaboradorExiste(dados.autorId)

 

      if (!existe) {

 

        return reply.status(404).send(

 

          respostaErro('Colaborador autor não encontrado'),

 

        )

 

      }

 

    }

 

    const data: Record<string, unknown> = {}

 

    if (dados.titulo !== undefined) {

 

      data.titulo = dados.titulo.trim()

 

    }

 

    if (dados.mensagem !== undefined) {

 

      data.mensagem = dados.mensagem.trim()

 

    }

 

    if (dados.tipo !== undefined) {

 

      data.tipo = dados.tipo.trim() || 'Desenvolvimento'

 

    }

 

    if (dados.visibilidade !== undefined) {

 

      data.visibilidade = dados.visibilidade.trim() || 'Privado'

 

    }

 

    if (dados.autorId !== undefined) {

 

      data.autorId = dados.autorId

 

    }

 

    if (dados.destinatarioId !== undefined) {

 

      data.destinatarioId = dados.destinatarioId

 

    }

 

    const atualizado = await prisma.feedback.update({

 

      where: { id },

 

      data,

 

      include: incluirRelacionamentos,

 

    })

 

    return reply.send(atualizado)

 

  })

 

  // =======================================================

 

  // DELETE /feedback/:id

 

  // Excluir feedback

 

  // =======================================================

 

  app.delete(

 

    '/feedback/:id',

 

    {

 

      schema: {

 

        tags: ['Feedback'],

 

        summary: 'Excluir feedback',

 

        description: 'Exclui um feedback existente.',

 

      },

 

    },

 

    async (request, reply) => {

 

    const { id: idParametro } = request.params as {

 

      id: string

 

    }

 

    const id = validarId(idParametro)

 

    if (!id) {

 

      return reply.status(400).send(

 

        respostaErro('ID do feedback inválido'),

 

      )

 

    }

 

    const existente = await prisma.feedback.findUnique({

 

      where: { id },

 

      select: { id: true },

 

    })

 

    if (!existente) {

 

      return reply.status(404).send(

 

        respostaErro('Feedback não encontrado'),

 

      )

 

    }

 

    await prisma.feedback.delete({

 

      where: { id },

 

    })

 

    return reply.send({

 

      mensagem: 'Feedback excluído com sucesso',

 

    })

 

  })

 

}