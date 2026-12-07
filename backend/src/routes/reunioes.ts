import type { FastifyInstance, FastifySchema } from 'fastify'

 

import { prisma } from '../prisma'

 

 

 

type ReuniaoBody = {

 

  titulo?: string

 

  colaboradorId?: number | string

 

  gestorId?: number | string

 

  colaborador?: string

 

  gestor?: string

 

  tipo?: string

 

  data?: string

 

  horario?: string

 

  dataHora?: string

 

  duracao?: string | number

 

  duracaoMinutos?: number

 

  local?: string

 

  pauta?: string

 

  assuntos?: string

 

  preparacao?: string

 

  lembreteMinutos?: number

 

  anotacoes?: string

 

  pontosPositivos?: string

 

  pontosMelhoria?: string

 

  combinados?: string

 

  statusAcao?: string

 

  responsavelAcao?: string

 

  prazoAcao?: string | null

 

  proximaReuniao?: string | null

 

  status?: string

 

}

 

 

 

type FiltrosReuniao = {

 

  colaboradorId?: string

 

  gestorId?: string

 

  status?: string

 

  statusAcao?: string

 

}

 

 

 

const schemaBodyReuniao: FastifySchema['body'] = {

 

  type: 'object',

 

  properties: {

 

    titulo: { type: 'string' },

 

    colaboradorId: { type: 'integer', minimum: 1 },

 

    gestorId: { type: 'integer', minimum: 1 },

 

    colaborador: { type: 'string' },

 

    gestor: { type: 'string' },

 

    tipo: { type: 'string' },

 

    dataHora: { type: 'string', format: 'date-time' },

 

    data: { type: 'string', format: 'date' },

 

    horario: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },

 

    duracao: {

 

      anyOf: [

 

        { type: 'string' },

 

        { type: 'integer', minimum: 1 },

 

      ],

 

    },

 

    duracaoMinutos: { type: 'integer', minimum: 1 },

 

    local: { type: 'string' },

 

    pauta: { type: 'string' },

 

    assuntos: { type: 'string' },

 

    preparacao: { type: 'string' },

 

    lembreteMinutos: { type: 'integer', minimum: 0 },

 

    anotacoes: { type: 'string' },

 

    pontosPositivos: { type: 'string' },

 

    pontosMelhoria: { type: 'string' },

 

    combinados: { type: 'string' },

 

    statusAcao: { type: 'string' },

 

    responsavelAcao: { type: 'string' },

 

    prazoAcao: { type: 'string', format: 'date-time' },

 

    proximaReuniao: { type: 'string', format: 'date-time' },

 

    status: { type: 'string' },

 

  },

 

}

 

 

 

const incluirRelacionamentos = {

 

  gestor: {

 

    select: { id: true, nome: true, cargo: true, setor: true },

 

  },

 

  colaborador: {

 

    select: { id: true, nome: true, cargo: true, setor: true, status: true },

 

  },

 

}

 

 

 

function validarId(valor: unknown): number | null {

 

  const id = Number(valor)

 

  return Number.isInteger(id) && id > 0 ? id : null

 

}

 

 

 

function texto(valor: unknown): string {

 

  return typeof valor === 'string' ? valor.trim() : ''

 

}

 

 

 

function dataValida(valor: unknown): Date | null {

 

  if (typeof valor !== 'string' || !valor.trim()) return null

 

  const data = new Date(valor)

 

  return Number.isNaN(data.getTime()) ? null : data

 

}

 

 

 

function montarDataHora(body: ReuniaoBody): Date | null {

 

  if (body.dataHora) return dataValida(body.dataHora)

 

 

 

  const data = texto(body.data)

 

  const horario = texto(body.horario)

 

  if (!data || !horario) return null

 

 

 

  return dataValida(`${data}T${horario}:00`)

 

}

 

 

 

async function localizarColaborador(idInformado: unknown, nomeInformado: unknown) {

 

  const id = validarId(idInformado)

 

 

 

  if (id) {

 

    return prisma.colaborador.findUnique({ where: { id } })

 

  }

 

 

 

  const nome = texto(nomeInformado)

 

  if (!nome) return null

 

 

 

  return prisma.colaborador.findFirst({

 

    where: { nome: { equals: nome } },

 

  })

 

}

 

 

 

function montarDados(body: ReuniaoBody) {

 

  const dataHora = montarDataHora(body)

 

  const duracaoInformada = Number(body.duracaoMinutos ?? body.duracao ?? 30)

 

 

 

  return {

 

    titulo: texto(body.titulo) || `Reunião 1:1 - ${texto(body.colaborador) || 'Colaborador'}`,

 

    ...(dataHora ? { dataHora } : {}),

 

    duracaoMinutos:

 

      Number.isInteger(duracaoInformada) && duracaoInformada > 0

 

        ? duracaoInformada

 

        : 30,

 

    tipo: texto(body.tipo) || 'Acompanhamento',

 

    local: texto(body.local) || null,

 

    pauta: texto(body.pauta) || null,

 

    assuntos: texto(body.assuntos) || null,

 

    preparacao: texto(body.preparacao) || null,

 

    lembreteMinutos: Number.isInteger(Number(body.lembreteMinutos))

 

      ? Math.max(0, Number(body.lembreteMinutos))

 

      : 15,

 

    anotacoes: texto(body.anotacoes) || null,

 

    pontosPositivos: texto(body.pontosPositivos) || null,

 

    pontosMelhoria: texto(body.pontosMelhoria) || null,

 

    combinados: texto(body.combinados) || null,

 

    statusAcao: texto(body.statusAcao) || 'Pendente',

 

    responsavelAcao: texto(body.responsavelAcao) || null,

 

    prazoAcao: body.prazoAcao ? dataValida(body.prazoAcao) : null,

 

    proximaReuniao: body.proximaReuniao ? dataValida(body.proximaReuniao) : null,

 

    status: texto(body.status) || 'Agendada',

 

  }

 

}

 

 

 

function registrarErro(

 

  request: { log: { error: (obj: unknown, mensagem?: string) => void } },

 

  erro: unknown,

 

  contexto: string,

 

) {

 

  request.log.error(

 

    {

 

      contexto,

 

      erro,

 

      mensagem: erro instanceof Error ? erro.message : String(erro),

 

      stack: erro instanceof Error ? erro.stack : undefined,

 

    },

 

    `Falha na rota ${contexto}`,

 

  )

 

}

 

 

 

export async function reunioesRoutes(app: FastifyInstance) {

 

  // GET /reunioes — lista para a tela de Reuniões 1:1 e para o Dashboard.

 

  app.get('/reunioes', {

 

    schema: {

 

      tags: ['Reuniões 1:1'],

 

      summary: 'Listar reuniões 1:1',

 

      querystring: {

 

        type: 'object',

 

        properties: {

 

          colaboradorId: { type: 'string' },

 

          gestorId: { type: 'string' },

 

          status: { type: 'string' },

 

          statusAcao: { type: 'string' },

 

        },

 

      },

 

    },

 

  }, async (request, reply) => {

 

    try {

 

      const filtros = request.query as FiltrosReuniao

 

      const where: Record<string, unknown> = {}

 

 

 

      for (const campo of ['colaboradorId', 'gestorId'] as const) {

 

        const valor = filtros[campo]

 

        if (valor !== undefined) {

 

          const id = validarId(valor)

 

          if (!id) {

 

            return reply.status(400).send({ mensagem: `Filtro ${campo} inválido` })

 

          }

 

          where[campo] = id

 

        }

 

      }

 

 

 

      if (filtros.status) where.status = filtros.status

 

      if (filtros.statusAcao) where.statusAcao = filtros.statusAcao

 

 

 

      const reunioes = await prisma.reuniaoUmAUm.findMany({

 

        where,

 

        include: incluirRelacionamentos,

 

        orderBy: { dataHora: 'asc' },

 

      })

 

 

 

      request.log.info(

 

        { quantidade: reunioes.length },

 

        'Reuniões 1:1 consultadas para indicadores',

 

      )

 

 

 

      return reply.send(reunioes)

 

    } catch (erro) {

 

      registrarErro(request, erro, 'GET /reunioes')

 

      return reply.status(500).send({

 

        erro: 'Erro ao consultar reuniões 1:1',

 

        mensagem: 'Consulte o terminal do backend para ver o detalhe técnico registrado.',

 

      })

 

    }

 

  })

 

 

 

  // GET /reunioes/colaborador/:colaboradorId — histórico individual.

 

  app.get<{ Params: { colaboradorId: string } }>(

 

    '/reunioes/colaborador/:colaboradorId',

 

    {

 

      schema: {

 

        tags: ['Reuniões 1:1'],

 

        summary: 'Listar reuniões de um colaborador',

 

      },

 

    },

 

    async (request, reply) => {

 

      try {

 

        const colaboradorId = validarId(request.params.colaboradorId)

 

        if (!colaboradorId) {

 

          return reply.status(400).send({ mensagem: 'ID do colaborador inválido' })

 

        }

 

 

 

        const reunioes = await prisma.reuniaoUmAUm.findMany({

 

          where: { colaboradorId },

 

          include: incluirRelacionamentos,

 

          orderBy: { dataHora: 'desc' },

 

        })

 

        return reply.send(reunioes)

 

      } catch (erro) {

 

        registrarErro(request, erro, 'GET /reunioes/colaborador/:colaboradorId')

 

        return reply.status(500).send({ erro: 'Erro ao consultar histórico de reuniões' })

 

      }

 

    },

 

  )

 

 

 

  // GET /reunioes/:id — consulta individual.

 

  app.get<{ Params: { id: string } }>('/reunioes/:id', {

 

    schema: {

 

      tags: ['Reuniões 1:1'],

 

      summary: 'Consultar reunião por ID',

 

    },

 

  }, async (request, reply) => {

 

    try {

 

      const id = validarId(request.params.id)

 

      if (!id) return reply.status(400).send({ mensagem: 'ID da reunião inválido' })

 

 

 

      const reuniao = await prisma.reuniaoUmAUm.findUnique({

 

        where: { id },

 

        include: incluirRelacionamentos,

 

      })

 

 

 

      if (!reuniao) {

 

        return reply.status(404).send({ mensagem: 'Reunião não encontrada' })

 

      }

 

      return reply.send(reuniao)

 

    } catch (erro) {

 

      registrarErro(request, erro, 'GET /reunioes/:id')

 

      return reply.status(500).send({ erro: 'Erro ao consultar reunião' })

 

    }

 

  })

 

 

 

  // POST /reunioes — cadastro.

 

  app.post<{ Body: ReuniaoBody }>('/reunioes', {

 

    schema: {

 

      tags: ['Reuniões 1:1'],

 

      summary: 'Criar reunião 1:1',

 

      body: schemaBodyReuniao,

 

    },

 

  }, async (request, reply) => {

 

    try {

 

      const body = request.body

 

      if (!body || typeof body !== 'object') {

 

        return reply.status(400).send({ mensagem: 'Envie os dados da reunião' })

 

      }

 

 

 

      const colaborador = await localizarColaborador(body.colaboradorId, body.colaborador)

 

      if (!colaborador) {

 

        return reply.status(400).send({ mensagem: 'Colaborador não encontrado.' })

 

      }

 

 

 

      const gestor = await localizarColaborador(body.gestorId, body.gestor)

 

      if (!gestor) {

 

        return reply.status(400).send({ mensagem: 'Gestor não encontrado.' })

 

      }

 

 

 

      const dataHora = montarDataHora(body)

 

      if (!dataHora) {

 

        return reply.status(400).send({ mensagem: 'Informe uma data e horário válidos.' })

 

      }

 

 

 

      const criada = await prisma.reuniaoUmAUm.create({

 

        data: {

 

          ...montarDados(body),

 

          dataHora,

 

          gestorId: gestor.id,

 

          colaboradorId: colaborador.id,

 

        },

 

        include: incluirRelacionamentos,

 

      })

 

 

 

      return reply.status(201).send(criada)

 

    } catch (erro) {

 

      registrarErro(request, erro, 'POST /reunioes')

 

      return reply.status(500).send({ erro: 'Erro ao cadastrar reunião' })

 

    }

 

  })

 

 

 

  // PUT /reunioes/:id — edição.

 

  app.put<{ Params: { id: string }; Body: ReuniaoBody }>('/reunioes/:id', {

 

    schema: {

 

      tags: ['Reuniões 1:1'],

 

      summary: 'Atualizar reunião 1:1',

 

      body: schemaBodyReuniao,

 

    },

 

  }, async (request, reply) => {

 

    try {

 

      const id = validarId(request.params.id)

 

      if (!id) return reply.status(400).send({ mensagem: 'ID da reunião inválido' })

 

 

 

      const existente = await prisma.reuniaoUmAUm.findUnique({ where: { id } })

 

      if (!existente) {

 

        return reply.status(404).send({ mensagem: 'Reunião não encontrada' })

 

      }

 

 

 

      const body = request.body

 

      // Mescla os dados enviados com o registro atual para que uma edição parcial

      // não apague informações que não foram alteradas na tela.

      const bodyCompleto: ReuniaoBody = {

        titulo: body.titulo ?? existente.titulo,

        colaboradorId: body.colaboradorId ?? existente.colaboradorId,

        gestorId: body.gestorId ?? existente.gestorId,

        tipo: body.tipo ?? existente.tipo,

        dataHora: body.dataHora ?? existente.dataHora.toISOString(),

        duracaoMinutos: body.duracaoMinutos ?? existente.duracaoMinutos,

        local: body.local ?? existente.local ?? '',

        pauta: body.pauta ?? existente.pauta ?? '',

        assuntos: body.assuntos ?? existente.assuntos ?? '',

        preparacao: body.preparacao ?? existente.preparacao ?? '',

        lembreteMinutos: body.lembreteMinutos ?? existente.lembreteMinutos,

        anotacoes: body.anotacoes ?? existente.anotacoes ?? '',

        pontosPositivos: body.pontosPositivos ?? existente.pontosPositivos ?? '',

        pontosMelhoria: body.pontosMelhoria ?? existente.pontosMelhoria ?? '',

        combinados: body.combinados ?? existente.combinados ?? '',

        statusAcao: body.statusAcao ?? existente.statusAcao,

        responsavelAcao: body.responsavelAcao ?? existente.responsavelAcao ?? '',

        prazoAcao:

          body.prazoAcao !== undefined

            ? body.prazoAcao

            : existente.prazoAcao?.toISOString() ?? null,

        proximaReuniao:

          body.proximaReuniao !== undefined

            ? body.proximaReuniao

            : existente.proximaReuniao?.toISOString() ?? null,

        status: body.status ?? existente.status,

      }

 

      const colaborador = await localizarColaborador(

        bodyCompleto.colaboradorId,

        body.colaborador,

      )

 

      if (!colaborador) {

        return reply.status(400).send({ mensagem: 'Colaborador não encontrado' })

      }

 

      const gestor = await localizarColaborador(

        bodyCompleto.gestorId,

        body.gestor,

      )

 

      if (!gestor) {

        return reply.status(400).send({ mensagem: 'Gestor não encontrado' })

      }

 

      const dataHora = montarDataHora(bodyCompleto)

 

      if (!dataHora) {

        return reply.status(400).send({ mensagem: 'Data e horário inválidos' })

      }

 

      const atualizada = await prisma.reuniaoUmAUm.update({

 

        where: { id },

 

        data: {

 

          ...montarDados(body),

 

          dataHora,

 

          gestorId: gestor.id,

 

          colaboradorId: colaborador.id,

 

        },

 

        include: incluirRelacionamentos,

 

      })

 

      return reply.send(atualizada)

 

    } catch (erro) {

 

      registrarErro(request, erro, 'PUT /reunioes/:id')

 

      return reply.status(500).send({ erro: 'Erro ao atualizar reunião' })

 

    }

 

  })

 

 

 

  // DELETE /reunioes/:id — exclusão.

 

  app.delete<{ Params: { id: string } }>('/reunioes/:id', {

 

    schema: {

 

      tags: ['Reuniões 1:1'],

 

      summary: 'Excluir reunião 1:1',

 

    },

 

  }, async (request, reply) => {

 

    try {

 

      const id = validarId(request.params.id)

 

      if (!id) return reply.status(400).send({ mensagem: 'ID da reunião inválido' })

 

 

 

      const existente = await prisma.reuniaoUmAUm.findUnique({ where: { id } })

 

      if (!existente) {

 

        return reply.status(404).send({ mensagem: 'Reunião não encontrada' })

 

      }

 

 

 

      await prisma.reuniaoUmAUm.delete({ where: { id } })

 

      return reply.send({ mensagem: 'Reunião excluída com sucesso' })

 

    } catch (erro) {

 

      registrarErro(request, erro, 'DELETE /reunioes/:id')

 

      return reply.status(500).send({ erro: 'Erro ao excluir reunião' })

 

    }

 

  })

 

}