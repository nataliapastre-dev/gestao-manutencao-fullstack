import type { FastifyInstance } from 'fastify'

 

import { prisma } from '../prisma'

 

type RespostaBody = {

 

  criterioId?: number

 

  nota?: number | null

 

  comentario?: string | null

 

}

 

type AvaliacaoBody = {

 

  cicloId?: number

 

  colaboradorId?: number

 

  avaliadorId?: number | null

 

  modeloId?: number | null

 

  respostas?: RespostaBody[]

 

  comentarioGeral?: string | null

 

}

 

type StatusBody = {

 

  status?: string

 

}

 

const statusPermitidos = ['Pendente', 'Em andamento', 'Concluída', 'Cancelada']

 

function erro(mensagem: string, erros?: string[]) {

 

  return { mensagem, ...(erros ? { erros } : {}) }

 

}

 

function validarId(valor: unknown): valor is number {

 

  return Number.isInteger(valor) && Number(valor) > 0

 

}

 

function validarRespostas(respostas: RespostaBody[]): string[] {

 

  const erros: string[] = []

 

  const ids = new Set<number>()

 

  respostas.forEach((resposta, indice) => {

 

    if (!validarId(resposta.criterioId)) {

 

      erros.push(`A resposta ${indice + 1} precisa informar um criterioId válido.`)

 

      return

 

    }

 

    if (ids.has(resposta.criterioId)) {

 

      erros.push(`O critério ${resposta.criterioId} foi enviado mais de uma vez.`)

 

    }

 

    ids.add(resposta.criterioId)

 

    if (

 

      resposta.nota !== undefined &&

 

      resposta.nota !== null &&

 

      (typeof resposta.nota !== 'number' || !Number.isFinite(resposta.nota))

 

    ) {

 

      erros.push(`A nota da resposta ${indice + 1} deve ser numérica ou nula.`)

 

    }

 

    if (

 

      resposta.comentario !== undefined &&

 

      resposta.comentario !== null &&

 

      typeof resposta.comentario !== 'string'

 

    ) {

 

      erros.push(`O comentário da resposta ${indice + 1} deve ser um texto.`)

 

    }

 

  })

 

  return erros

 

}

 

function calcularNotaFinal(

 

  criterios: Array<{ id: number; peso: number }>,

 

  respostas: RespostaBody[],

 

): number | null {

 

  const criteriosPorId = new Map(criterios.map((criterio) => [criterio.id, criterio]))

 

  let somaPonderada = 0

 

  let somaPesos = 0

 

  for (const resposta of respostas) {

 

    if (resposta.nota === undefined || resposta.nota === null) continue

 

    const criterio = criteriosPorId.get(resposta.criterioId!)

 

    if (!criterio) continue

 

    somaPonderada += resposta.nota * criterio.peso

 

    somaPesos += criterio.peso

 

  }

 

  if (somaPesos === 0) return null

 

  return Number((somaPonderada / somaPesos).toFixed(2))

 

}

 

async function validarVinculos(dados: AvaliacaoBody) {

 

  if (!validarId(dados.cicloId)) {

 

    return 'Informe um cicloId válido.'

 

  }

 

  if (!validarId(dados.colaboradorId)) {

 

    return 'Informe um colaboradorId válido.'

 

  }

 

  if (dados.avaliadorId != null && !validarId(dados.avaliadorId)) {

 

    return 'Informe um avaliadorId válido ou nulo.'

 

  }

 

  if (dados.modeloId != null && !validarId(dados.modeloId)) {

 

    return 'Informe um modeloId válido ou nulo.'

 

  }

 

  const [ciclo, colaborador, avaliador, modelo] = await Promise.all([

 

    prisma.cicloAvaliacao.findUnique({ where: { id: dados.cicloId } }),

 

    prisma.colaborador.findUnique({ where: { id: dados.colaboradorId } }),

 

    dados.avaliadorId

 

      ? prisma.colaborador.findUnique({ where: { id: dados.avaliadorId } })

 

      : Promise.resolve(null),

 

    dados.modeloId

 

      ? prisma.modeloAvaliacao.findUnique({

 

          where: { id: dados.modeloId },

 

          include: { criterios: true },

 

        })

 

      : Promise.resolve(null),

 

  ])

 

  if (!ciclo) return 'O ciclo informado não existe.'

 

  if (!colaborador) return 'O colaborador avaliado não existe.'

 

  if (dados.avaliadorId && !avaliador) return 'O avaliador informado não existe.'

 

  if (dados.modeloId && !modelo) return 'O modelo informado não existe.'

 

  if (modelo && !modelo.ativo) return 'O modelo selecionado está inativo.'

 

  if (modelo && Array.isArray(dados.respostas)) {

 

    const idsCriteriosModelo = new Set(modelo.criterios.map((criterio) => criterio.id))

 

    const criterioInvalido = dados.respostas.find(

 

      (resposta) => !idsCriteriosModelo.has(resposta.criterioId!),

 

    )

 

    if (criterioInvalido) {

 

      return `O critério ${criterioInvalido.criterioId} não pertence ao modelo selecionado.`

 

    }

 

  }

 

  if (dados.modeloId == null && (dados.respostas?.length ?? 0) > 0) {

 

    return 'Não é possível registrar respostas sem selecionar um modelo.'

 

  }

 

  return null

 

}

 

const incluirDetalhes = {

 

  ciclo: true,

 

  colaborador: { select: { id: true, nome: true, cargo: true, setor: true } },

 

  avaliador: { select: { id: true, nome: true, cargo: true, setor: true } },

 

  modelo: {

 

    include: {

 

      criterios: {

 

        include: { opcoes: { orderBy: { ordem: 'asc' as const } } },

 

        orderBy: { ordem: 'asc' as const },

 

      },

 

    },

 

  },

 

  respostas: {

 

    include: { criterio: true },

 

    orderBy: { criterio: { ordem: 'asc' as const } },

 

  },

 

} as const

 

export async function avaliacoesRoutes(app: FastifyInstance) {

 

  // GET /avaliacoes — lista avaliações com os nomes dos envolvidos.

 

  app.get('/avaliacoes', async (request, reply) => {

 

    const query = request.query as {

 

      cicloId?: string

 

      colaboradorId?: string

 

      avaliadorId?: string

 

      status?: string

 

    }

 

    const where: {

 

      cicloId?: number

 

      colaboradorId?: number

 

      avaliadorId?: number

 

      status?: string

 

    } = {}

 

    for (const campo of ['cicloId', 'colaboradorId', 'avaliadorId'] as const) {

 

      const valor = query[campo]

 

      if (valor !== undefined) {

 

        const id = Number(valor)

 

        if (!Number.isInteger(id) || id <= 0) {

 

          return reply.status(400).send(erro(`Filtro ${campo} inválido.`))

 

        }

 

        where[campo] = id

 

      }

 

    }

 

    if (query.status) where.status = query.status

 

    const avaliacoes = await prisma.avaliacao.findMany({

 

      where,

 

      include: incluirDetalhes,

 

      orderBy: { atualizadoEm: 'desc' },

 

    })

 

    return avaliacoes

 

  })

 

  // GET /avaliacoes/:id — detalhe completo de uma avaliação.

 

  app.get('/avaliacoes/:id', async (request, reply) => {

 

    const { id } = request.params as { id: string }

 

    const avaliacaoId = Number(id)

 

    if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {

 

      return reply.status(400).send(erro('ID da avaliação inválido.'))

 

    }

 

    const avaliacao = await prisma.avaliacao.findUnique({

 

      where: { id: avaliacaoId },

 

      include: incluirDetalhes,

 

    })

 

    if (!avaliacao) {

 

      return reply.status(404).send(erro('Avaliação não encontrada.'))

 

    }

 

    return avaliacao

 

  })

 

  // GET /avaliacoes/colaborador/:colaboradorId — histórico individual.

 

  app.get('/avaliacoes/colaborador/:colaboradorId', async (request, reply) => {

 

    const { colaboradorId } = request.params as { colaboradorId: string }

 

    const id = Number(colaboradorId)

 

    if (!Number.isInteger(id) || id <= 0) {

 

      return reply.status(400).send(erro('ID do colaborador inválido.'))

 

    }

 

    const colaborador = await prisma.colaborador.findUnique({

 

      where: { id },

 

      select: { id: true, nome: true },

 

    })

 

    if (!colaborador) {

 

      return reply.status(404).send(erro('Colaborador não encontrado.'))

 

    }

 

    const avaliacoes = await prisma.avaliacao.findMany({

 

      where: { colaboradorId: id },

 

      include: incluirDetalhes,

 

      orderBy: { criadoEm: 'desc' },

 

    })

 

    return { colaborador, avaliacoes }

 

  })

 

  // POST /avaliacoes — cria avaliação individual e registra respostas iniciais.

 

  app.post('/avaliacoes', async (request, reply) => {

 

    const dados = request.body as AvaliacaoBody

 

    if (!Array.isArray(dados.respostas ?? [])) {

 

      return reply.status(400).send(erro('As respostas devem ser enviadas em uma lista.'))

 

    }

 

    const erros = validarRespostas(dados.respostas ?? [])

 

    if (erros.length) {

 

      return reply.status(400).send(erro('Dados inválidos.', erros))

 

    }

 

    const erroVinculos = await validarVinculos(dados)

 

    if (erroVinculos) {

 

      return reply.status(400).send(erro(erroVinculos))

 

    }

 

    // Usa o modelo informado na avaliação; se não houver, utiliza o modelo padrão do ciclo.

 

    const ciclo = await prisma.cicloAvaliacao.findUnique({

 

      where: { id: dados.cicloId! },

 

      select: { id: true, modeloId: true },

 

    })

 

    if (!ciclo) {

 

      return reply.status(404).send(erro('O ciclo informado não existe.'))

 

    }

 

    const modeloIdEfetivo = dados.modeloId ?? ciclo.modeloId

 

    const modelo = modeloIdEfetivo

 

      ? await prisma.modeloAvaliacao.findUnique({

 

          where: { id: modeloIdEfetivo },

 

          include: { criterios: true },

 

        })

 

      : null

 

    if (modeloIdEfetivo && !modelo) {

 

      return reply.status(400).send(erro('O modelo de avaliação vinculado não existe.'))

 

    }

 

    if (modelo && !modelo.ativo) {

 

      return reply.status(400).send(erro('O modelo selecionado está inativo.'))

 

    }

 

    if (!modelo && (dados.respostas?.length ?? 0) > 0) {

 

      return reply.status(400).send(

 

        erro('Vincule um modelo ao ciclo ou informe um modelo na avaliação antes de registrar respostas.'),

 

      )

 

    }

 

    const respostas = dados.respostas ?? []

 

    if (modelo) {

 

      const idsCriteriosModelo = new Set(modelo.criterios.map((criterio) => criterio.id))

 

      const criterioInvalido = respostas.find(

 

        (resposta) => !idsCriteriosModelo.has(resposta.criterioId!),

 

      )

 

      if (criterioInvalido) {

 

        return reply.status(400).send(

 

          erro(`O critério ${criterioInvalido.criterioId} não pertence ao modelo selecionado.`),

 

        )

 

      }

 

    }

 

    if (modelo) {

 

      const criterioObrigatorioSemResposta = modelo.criterios.find(

 

        (criterio) =>

 

          criterio.obrigatorio &&

 

          !respostas.some((resposta) => resposta.criterioId === criterio.id),

 

      )

 

      if (criterioObrigatorioSemResposta) {

 

        return reply.status(400).send(

 

          erro(`Responda ao critério obrigatório "${criterioObrigatorioSemResposta.nome}".`),

 

        )

 

      }

 

    }

 

    try {

 

      const notaFinal = modelo

 

        ? calcularNotaFinal(modelo.criterios, respostas)

 

        : null

 

      // O ciclo já pode ter criado a avaliação do participante.

 

      // Nesse caso, aproveitamos o registro existente em vez de duplicá-lo.

 

      const existente = await prisma.avaliacao.findFirst({

 

        where: {

 

          cicloId: dados.cicloId!,

 

          colaboradorId: dados.colaboradorId!,

 

        },

 

        include: {

 

          respostas: { select: { id: true } },

 

        },

 

      })

 

      if (existente) {

 

        if (existente.respostas.length > 0 || existente.status !== 'Pendente') {

 

          return reply.status(409).send(

 

            erro('Este colaborador já possui uma avaliação iniciada neste ciclo. Utilize a rota de atualização para continuar.'),

 

          )

 

        }

 

        const atualizada = await prisma.avaliacao.update({

 

          where: { id: existente.id },

 

          data: {

 

            avaliadorId: dados.avaliadorId !== undefined ? dados.avaliadorId : existente.avaliadorId,

 

            modeloId: modelo?.id ?? existente.modeloId,

 

            comentarioGeral: dados.comentarioGeral?.trim() || null,

 

            notaFinal,

 

            status: respostas.length > 0 ? 'Em andamento' : 'Pendente',

 

            respostas: {

 

              create: respostas.map((resposta) => ({

 

                criterioId: resposta.criterioId!,

 

                nota: resposta.nota ?? null,

 

                comentario: resposta.comentario?.trim() || null,

 

              })),

 

            },

 

          },

 

          include: incluirDetalhes,

 

        })

 

        return reply.status(200).send(atualizada)

 

      }

 

      const avaliacao = await prisma.avaliacao.create({

 

        data: {

 

          cicloId: dados.cicloId!,

 

          colaboradorId: dados.colaboradorId!,

 

          avaliadorId: dados.avaliadorId ?? null,

 

          modeloId: modelo?.id ?? null,

 

          comentarioGeral: dados.comentarioGeral?.trim() || null,

 

          notaFinal,

 

          status: respostas.length > 0 ? 'Em andamento' : 'Pendente',

 

          respostas: {

 

            create: respostas.map((resposta) => ({

 

              criterioId: resposta.criterioId!,

 

              nota: resposta.nota ?? null,

 

              comentario: resposta.comentario?.trim() || null,

 

            })),

 

          },

 

        },

 

        include: incluirDetalhes,

 

      })

 

      return reply.status(201).send(avaliacao)

 

    } catch (falha) {

 

      const mensagem = falha instanceof Error ? falha.message : ''

 

      if (mensagem.includes('Unique constraint')) {

 

        return reply.status(409).send(

 

          erro('Este colaborador já possui uma avaliação cadastrada neste ciclo. Atualize o registro existente para continuar.'),

 

        )

 

      }

 

      throw falha

 

    }

 

  })

 

  // PUT /avaliacoes/:id/respostas — substitui o conjunto de respostas da avaliação.

 

  app.put(

    '/avaliacoes/:id/respostas',

    {

      schema: {

        tags: ['Avaliações'],

        summary: 'Atualiza as respostas de uma avaliação',

        description:

          'Substitui as respostas da avaliação, recalcula a nota final e atualiza o comentário geral e o status.',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: { type: 'string', description: 'ID da avaliação' },

          },

        },

        body: {

          type: 'object',

          required: ['respostas'],

          properties: {

            respostas: {

              type: 'array',

              description: 'Lista completa de respostas que substituirá as respostas atuais.',

              items: {

                type: 'object',

                required: ['criterioId'],

                properties: {

                  criterioId: { type: 'integer', minimum: 1 },

                  nota: { type: ['number', 'null'] },

 

                  comentario: { type: ['string', 'null'] },

                },

              },

            },

            comentarioGeral: { type: ['string', 'null'] },

            status: {

              type: 'string',

              enum: ['Pendente', 'Em andamento', 'Concluída', 'Cancelada'],

            },

          },

        },

      },

    },

    async (request, reply) => {

 

    const { id } = request.params as { id: string }

 

    const avaliacaoId = Number(id)

 

    const dados = (request.body ?? {}) as {

 

      respostas?: RespostaBody[]

 

      comentarioGeral?: string | null

 

      status?: string

 

    }

 

    if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {

 

      return reply.status(400).send(erro('ID da avaliação inválido.'))

 

    }

 

    if (!Array.isArray(dados.respostas)) {

 

      return reply.status(400).send(erro('Envie a lista de respostas.'))

 

    }

 

    if (dados.status !== undefined && !statusPermitidos.includes(dados.status)) {

 

      return reply.status(400).send(

 

        erro(`Status inválido. Utilize: ${statusPermitidos.join(', ')}.`),

 

      )

 

    }

 

    const erros = validarRespostas(dados.respostas)

 

    if (erros.length) return reply.status(400).send(erro('Dados inválidos.', erros))

 

    const existente = await prisma.avaliacao.findUnique({

 

      where: { id: avaliacaoId },

 

      include: {

 

        modelo: { include: { criterios: true } },

 

        ciclo: { include: { modelo: { include: { criterios: true } } } },

 

      },

 

    })

 

    if (!existente) return reply.status(404).send(erro('Avaliação não encontrada.'))

 

    const modeloDaAvaliacao = existente.modelo ?? existente.ciclo.modelo

 

    if (!modeloDaAvaliacao && dados.respostas.length > 0) {

 

      return reply.status(400).send(

 

        erro('Esta avaliação não possui um modelo vinculado para receber respostas.'),

 

      )

 

    }

 

    if (modeloDaAvaliacao) {

 

      const idsValidos = new Set(modeloDaAvaliacao.criterios.map((criterio) => criterio.id))

 

      if (dados.respostas.some((resposta) => !idsValidos.has(resposta.criterioId!))) {

 

        return reply.status(400).send(

 

          erro('Uma ou mais respostas não pertencem ao modelo desta avaliação.'),

 

        )

 

      }

 

      const obrigatorioSemResposta = modeloDaAvaliacao.criterios.find(

 

        (criterio) =>

 

          criterio.obrigatorio &&

 

          !dados.respostas!.some((resposta) => resposta.criterioId === criterio.id),

 

      )

 

      if (obrigatorioSemResposta) {

 

        return reply.status(400).send(

 

          erro(`Responda ao critério obrigatório "${obrigatorioSemResposta.nome}".`),

 

        )

 

      }

 

    }

 

    const notaFinal = modeloDaAvaliacao

 

      ? calcularNotaFinal(modeloDaAvaliacao.criterios, dados.respostas)

 

      : null

 

    const atualizada = await prisma.$transaction(async (tx) => {

 

      await tx.respostaAvaliacao.deleteMany({ where: { avaliacaoId } })

 

      return tx.avaliacao.update({

 

        where: { id: avaliacaoId },

 

        data: {

 

          comentarioGeral: dados.comentarioGeral?.trim() || null,

 

          notaFinal,

 

          status: dados.status ?? 'Concluída',

 

          respostas: {

 

            create: dados.respostas!.map((resposta) => ({

 

              criterioId: resposta.criterioId!,

 

              nota: resposta.nota ?? null,

 

              comentario: resposta.comentario?.trim() || null,

 

            })),

 

          },

 

        },

 

        include: incluirDetalhes,

 

      })

 

    })

 

    return atualizada

 

    },

  )

 

  // DELETE /avaliacoes/:id — exclui a avaliação e suas respostas em uma transação.

  app.delete('/avaliacoes/:id', async (request, reply) => {

    const { id } = request.params as { id: string }

    const avaliacaoId = Number(id)

 

    if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {

      return reply.status(400).send(erro('ID da avaliação inválido.'))

    }

 

    const existente = await prisma.avaliacao.findUnique({

      where: { id: avaliacaoId },

      select: { id: true },

    })

 

    if (!existente) {

      return reply.status(404).send(erro('Avaliação não encontrada.'))

    }

 

    await prisma.$transaction(async (tx) => {

      // Remove primeiro as respostas para evitar conflito de chave estrangeira.

      await tx.respostaAvaliacao.deleteMany({

        where: { avaliacaoId },

 

      })

 

      await tx.avaliacao.delete({

        where: { id: avaliacaoId },

      })

    })

 

    return reply.status(200).send({

      mensagem: 'Avaliação excluída com sucesso.',

      id: avaliacaoId,

    })

  })

 

  // PATCH /avaliacoes/:id/status — altera o status sem apagar respostas.

 

  app.patch('/avaliacoes/:id/status', async (request, reply) => {

 

    const { id } = request.params as { id: string }

 

    const avaliacaoId = Number(id)

 

    const dados = request.body as StatusBody

 

    if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {

 

      return reply.status(400).send(erro('ID da avaliação inválido.'))

 

    }

 

    if (!dados.status || !statusPermitidos.includes(dados.status)) {

 

      return reply.status(400).send(

 

        erro(`Status inválido. Utilize: ${statusPermitidos.join(', ')}.`),

 

      )

 

    }

 

    const existente = await prisma.avaliacao.findUnique({ where: { id: avaliacaoId } })

 

    if (!existente) return reply.status(404).send(erro('Avaliação não encontrada.'))

 

    return prisma.avaliacao.update({

 

      where: { id: avaliacaoId },

 

      data: { status: dados.status },

 

      include: incluirDetalhes,

 

    })

 

  })

 

}