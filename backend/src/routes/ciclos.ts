import type { FastifyInstance } from 'fastify'

 

import { prisma } from '../prisma'

 

type CicloBody = {

 

  nome?: string

 

  descricao?: string | null

 

  dataInicio?: string

 

  dataFim?: string

 

  status?: string

 

  criadorId?: number | null

 

  modeloId?: number | null

 

  participantes?: ParticipanteBody[]

 

}

 

type ParticipanteBody = {

 

  colaboradorId: number

 

  avaliadorId?: number | null

 

}

 

async function validarParticipantes(participantes: ParticipanteBody[] | undefined): Promise<string[]> {

 

  if (participantes === undefined) return []

 

  const erros: string[] = []

 

  const ids = participantes.map((item) => item.colaboradorId)

 

  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) erros.push('Todos os colaboradorId devem ser IDs válidos.')

 

  if (new Set(ids).size !== ids.length) erros.push('Não é permitido informar o mesmo participante mais de uma vez.')

 

  if (participantes.some((item) => item.avaliadorId != null && (!Number.isInteger(item.avaliadorId) || item.avaliadorId <= 0))) erros.push('Todos os avaliadorId devem ser IDs válidos ou null.')

 

  if (erros.length || participantes.length === 0) return erros

 

  const relacionados = [...new Set(participantes.flatMap((item) => item.avaliadorId == null ? [item.colaboradorId] : [item.colaboradorId, item.avaliadorId]))]

 

  const encontrados = await prisma.colaborador.findMany({ where: { id: { in: relacionados } }, select: { id: true } })

 

  const encontradosSet = new Set(encontrados.map((item) => item.id))

 

  const inexistentes = relacionados.filter((id) => !encontradosSet.has(id))

 

  if (inexistentes.length) erros.push(`Colaborador(es) ou avaliador(es) não encontrado(s): ${inexistentes.join(', ')}.`)

 

  return erros

 

}

 

const statusPermitidos = [

 

  'Planejado',

 

  'Em andamento',

 

  'Concluído',

 

  'Cancelado',

 

]

 

function validarCiclo(dados: CicloBody): string[] {

 

  const erros: string[] = []

 

  if (!dados.nome?.trim()) {

 

    erros.push('O nome do ciclo é obrigatório.')

 

  }

 

  if (!dados.dataInicio || Number.isNaN(Date.parse(dados.dataInicio))) {

 

    erros.push('Informe uma data de início válida.')

 

  }

 

  if (!dados.dataFim || Number.isNaN(Date.parse(dados.dataFim))) {

 

    erros.push('Informe uma data de término válida.')

 

  }

 

  if (

 

    dados.dataInicio &&

 

    dados.dataFim &&

 

    !Number.isNaN(Date.parse(dados.dataInicio)) &&

 

    !Number.isNaN(Date.parse(dados.dataFim)) &&

 

    Date.parse(dados.dataFim) < Date.parse(dados.dataInicio)

 

  ) {

 

    erros.push('A data de término não pode ser anterior à data de início.')

 

  }

 

  if (dados.status && !statusPermitidos.includes(dados.status)) {

 

    erros.push(

 

      `Status inválido. Utilize: ${statusPermitidos.join(', ')}.`,

 

    )

 

  }

 

  if (

 

    dados.criadorId !== undefined &&

 

    dados.criadorId !== null &&

 

    (!Number.isInteger(dados.criadorId) || dados.criadorId <= 0)

 

  ) {

 

    erros.push('O criadorId deve ser um ID válido.')

 

  }

 

  if (

 

    dados.modeloId !== undefined &&

 

    dados.modeloId !== null &&

 

    (!Number.isInteger(dados.modeloId) || dados.modeloId <= 0)

 

  ) {

 

    erros.push('O modeloId deve ser um ID válido.')

 

  }

 

  return erros

 

}

 

function schemaErro() {

 

  return {

 

    type: 'object',

 

    properties: {

 

      mensagem: { type: 'string' },

 

      erros: {

 

        type: 'array',

 

        items: { type: 'string' },

 

      },

 

    },

 

    additionalProperties: true,

 

  }

 

}

 

export async function ciclosRoutes(app: FastifyInstance) {

 

  // GET /ciclos — listar ciclos

 

  app.get(

 

    '/ciclos',

 

    {

 

      schema: {

 

        tags: ['Ciclos'],

 

        summary: 'Listar ciclos de avaliação',

 

        response: {

 

          200: {

 

            type: 'array',

 

            items: { type: 'object', additionalProperties: true },

 

          },

 

        },

 

      },

 

    },

 

    async () => {

 

      return prisma.cicloAvaliacao.findMany({

 

        include: {

 

          criador: {

 

            select: { id: true, nome: true },

 

          },

 

          modelo: {

 

            select: {

 

              id: true,

 

              nome: true,

 

              descricao: true,

 

              ativo: true,

 

            },

 

          },

 

          avaliacoes: {

 

            select: {

 

              id: true, cicloId: true, modeloId: true, colaboradorId: true, avaliadorId: true, status: true,

 

              colaborador: { select: { id: true, nome: true } },

 

              avaliador: { select: { id: true, nome: true } },

 

            },

 

          },

 

          _count: {

 

            select: { avaliacoes: true },

 

          },

 

        },

 

        orderBy: { dataInicio: 'desc' },

 

      })

 

    },

 

  )

 

  // GET /ciclos/:id — consultar ciclo

 

  app.get(

 

    '/ciclos/:id',

 

    {

 

      schema: {

 

        tags: ['Ciclos'],

 

        summary: 'Consultar ciclo por ID',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: { id: { type: 'string' } },

 

        },

 

        response: {

 

          400: schemaErro(),

 

          404: schemaErro(),

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const cicloId = Number(id)

 

      if (!Number.isInteger(cicloId) || cicloId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID do ciclo inválido.',

 

        })

 

      }

 

      const ciclo = await prisma.cicloAvaliacao.findUnique({

 

        where: { id: cicloId },

 

        include: {

 

          criador: {

 

            select: { id: true, nome: true },

 

          },

 

          modelo: {

 

            select: {

 

              id: true,

 

              nome: true,

 

              descricao: true,

 

              ativo: true,

 

            },

 

          },

 

          avaliacoes: {

 

            select: {

 

              id: true, cicloId: true, modeloId: true, colaboradorId: true, avaliadorId: true, status: true,

 

              colaborador: { select: { id: true, nome: true } },

 

              avaliador: { select: { id: true, nome: true } },

 

            },

 

          },

 

          _count: {

 

            select: { avaliacoes: true },

 

          },

 

        },

 

      })

 

      if (!ciclo) {

 

        return reply.status(404).send({

 

          mensagem: 'Ciclo de avaliação não encontrado.',

 

        })

 

      }

 

      return ciclo

 

    },

 

  )

 

  // POST /ciclos — criar ciclo

 

  app.post(

 

    '/ciclos',

 

    {

 

      schema: {

 

        tags: ['Ciclos'],

 

        summary: 'Criar ciclo de avaliação',

 

        body: {

 

          type: 'object',

 

          required: ['nome', 'dataInicio', 'dataFim'],

 

          properties: {

 

            nome: { type: 'string' },

 

            descricao: { type: ['string', 'null'] },

 

            dataInicio: { type: 'string', format: 'date-time' },

 

            dataFim: { type: 'string', format: 'date-time' },

 

            status: {

 

              type: 'string',

 

              enum: statusPermitidos,

 

            },

 

            criadorId: { type: ['integer', 'null'] },

 

            modeloId: {

 

              type: ['integer', 'null'],

 

              description: 'ID do Modelo de Avaliação vinculado ao ciclo.',

 

            },

 

            participantes: {

 

              type: 'array',

 

              items: {

 

                type: 'object',

 

                required: ['colaboradorId'],

 

                properties: {

 

                  colaboradorId: { type: 'integer' },

 

                  avaliadorId: { type: ['integer', 'null'] },

 

                },

 

                additionalProperties: false,

 

              },

 

            },

 

          },

 

          additionalProperties: false,

 

        },

 

        response: {

 

          201: { type: 'object', additionalProperties: true },

 

          400: schemaErro(),

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const dados = request.body as CicloBody

 

      const erros = validarCiclo(dados)

 

      if (erros.length > 0) {

 

        return reply.status(400).send({

 

          mensagem: 'Dados inválidos.',

 

          erros,

 

        })

 

      }

 

      const errosParticipantes = await validarParticipantes(dados.participantes)

 

      if (errosParticipantes.length > 0) {

 

        return reply.status(400).send({ mensagem: 'Participantes inválidos.', erros: errosParticipantes })

 

      }

 

      if (dados.criadorId != null) {

 

        const criador = await prisma.colaborador.findUnique({

 

          where: { id: dados.criadorId },

 

          select: { id: true },

 

        })

 

        if (!criador) {

 

          return reply.status(400).send({

 

            mensagem: 'O colaborador informado como criador não existe.',

 

          })

 

        }

 

      }

 

      if (dados.modeloId != null) {

 

        const modelo = await prisma.modeloAvaliacao.findUnique({

 

          where: { id: dados.modeloId },

 

          select: { id: true },

 

        })

 

        if (!modelo) {

 

          return reply.status(400).send({

 

            mensagem: 'O Modelo de Avaliação informado não existe.',

 

          })

 

        }

 

      }

 

      const ciclo = await prisma.$transaction(async (tx) => {

 

        const novoCiclo = await tx.cicloAvaliacao.create({

 

          data: {

 

            nome: dados.nome!.trim(),

 

            descricao: dados.descricao?.trim() || null,

 

            dataInicio: new Date(dados.dataInicio!),

 

            dataFim: new Date(dados.dataFim!),

 

            status: dados.status ?? 'Planejado',

 

            criadorId: dados.criadorId ?? null,

 

            modeloId: dados.modeloId ?? null,

 

          },

 

        })

 

        for (const participante of dados.participantes ?? []) {

 

          await tx.avaliacao.create({

 

            data: {

 

              cicloId: novoCiclo.id,

 

              modeloId: novoCiclo.modeloId,

 

              colaboradorId: participante.colaboradorId,

 

              avaliadorId: participante.avaliadorId ?? null,

 

              status: 'Pendente',

 

            },

 

          })

 

        }

 

        return tx.cicloAvaliacao.findUniqueOrThrow({

 

          where: { id: novoCiclo.id },

 

          include: {

 

            criador: { select: { id: true, nome: true } },

 

            modelo: { select: { id: true, nome: true, descricao: true, ativo: true } },

 

            avaliacoes: {

 

              select: {

 

                id: true, cicloId: true, modeloId: true, colaboradorId: true, avaliadorId: true, status: true,

 

                colaborador: { select: { id: true, nome: true } },

 

                avaliador: { select: { id: true, nome: true } },

 

              },

 

            },

 

            _count: { select: { avaliacoes: true } },

 

          },

 

        })

 

      })

 

      return reply.status(201).send(ciclo)

 

    },

 

  )

 

  // PUT /ciclos/:id — atualizar ciclo

 

  app.put(

 

    '/ciclos/:id',

 

    {

 

      schema: {

 

        tags: ['Ciclos'],

 

        summary: 'Atualizar ciclo de avaliação',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: { id: { type: 'string' } },

 

        },

 

        body: {

 

          type: 'object',

 

          required: ['nome', 'dataInicio', 'dataFim'],

 

          properties: {

 

            nome: { type: 'string' },

 

            descricao: { type: ['string', 'null'] },

 

            dataInicio: { type: 'string', format: 'date-time' },

 

            dataFim: { type: 'string', format: 'date-time' },

 

            status: {

 

              type: 'string',

 

              enum: statusPermitidos,

 

            },

 

            criadorId: { type: ['integer', 'null'] },

 

            modeloId: {

 

              type: ['integer', 'null'],

 

              description:

 

                'ID do Modelo de Avaliação. Envie null para remover o vínculo.',

 

            },

 

            participantes: {

 

              type: 'array',

 

              items: {

 

                type: 'object',

 

                required: ['colaboradorId'],

 

                properties: {

 

                  colaboradorId: { type: 'integer' },

 

                  avaliadorId: { type: ['integer', 'null'] },

 

                },

 

                additionalProperties: false,

 

              },

 

            },

 

          },

 

          additionalProperties: false,

 

        },

 

        response: {

 

          200: { type: 'object', additionalProperties: true },

 

          400: schemaErro(),

 

          404: schemaErro(),

 

          409: schemaErro(),

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const cicloId = Number(id)

 

      const dados = request.body as CicloBody

 

      if (!Number.isInteger(cicloId) || cicloId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID do ciclo inválido.',

 

        })

 

      }

 

      const existente = await prisma.cicloAvaliacao.findUnique({

 

        where: { id: cicloId },

 

      })

 

      if (!existente) {

 

        return reply.status(404).send({

 

          mensagem: 'Ciclo de avaliação não encontrado.',

 

        })

 

      }

 

      const erros = validarCiclo(dados)

 

      if (erros.length > 0) {

 

        return reply.status(400).send({

 

          mensagem: 'Dados inválidos.',

 

          erros,

 

        })

 

      }

 

      const errosParticipantes = await validarParticipantes(dados.participantes)

 

      if (errosParticipantes.length > 0) {

 

        return reply.status(400).send({ mensagem: 'Participantes inválidos.', erros: errosParticipantes })

 

      }

 

      // Se o criadorId não for enviado, mantém o criador atual.

 

      // Se for enviado como null, remove o vínculo intencionalmente.

 

      const criadorId =

 

        dados.criadorId !== undefined

 

          ? dados.criadorId

 

          : existente.criadorId

 

      if (criadorId != null) {

 

        const criador = await prisma.colaborador.findUnique({

 

          where: { id: criadorId },

 

          select: { id: true },

 

        })

 

        if (!criador) {

 

          return reply.status(400).send({

 

            mensagem: 'O colaborador informado como criador não existe.',

 

          })

 

        }

 

      }

 

      // Se modeloId não for enviado, mantém o modelo atual.

 

      // Se for enviado como null, remove o vínculo intencionalmente.

 

      const modeloId =

 

        dados.modeloId !== undefined

 

          ? dados.modeloId

 

          : existente.modeloId

 

      if (modeloId != null) {

 

        const modelo = await prisma.modeloAvaliacao.findUnique({

 

          where: { id: modeloId },

 

          select: { id: true },

 

        })

 

        if (!modelo) {

 

          return reply.status(400).send({

 

            mensagem: 'O Modelo de Avaliação informado não existe.',

 

          })

 

        }

 

      }

 

      let ciclo

 

      try {

 

        ciclo = await prisma.$transaction(async (tx) => {

 

          await tx.cicloAvaliacao.update({

 

            where: { id: cicloId },

 

            data: {

 

              nome: dados.nome!.trim(),

 

              descricao: dados.descricao?.trim() || null,

 

              dataInicio: new Date(dados.dataInicio!),

 

              dataFim: new Date(dados.dataFim!),

 

              status: dados.status ?? existente.status,

 

              criadorId,

 

              modeloId,

 

            },

 

          })

 

          if (dados.participantes !== undefined) {

 

            const selecionados = new Set(dados.participantes.map((item) => item.colaboradorId))

 

            const atuais = await tx.avaliacao.findMany({

 

              where: { cicloId },

 

              include: { respostas: { select: { id: true } } },

 

            })

 

            const removidas = atuais.filter((item) => !selecionados.has(item.colaboradorId))

 

            const protegidas = removidas.filter((item) => item.respostas.length > 0 || item.status !== 'Pendente')

 

            if (protegidas.length > 0) throw new Error('Não é possível remover participantes que já possuem respostas ou avaliação iniciada/concluída.')

 

            if (removidas.length > 0) {

 

              await tx.avaliacao.deleteMany({ where: { id: { in: removidas.map((item) => item.id) } } })

 

            }

 

            for (const participante of dados.participantes) {

 

              await tx.avaliacao.upsert({

 

                where: { cicloId_colaboradorId: { cicloId, colaboradorId: participante.colaboradorId } },

 

                create: {

 

                  cicloId,

 

                  modeloId,

 

                  colaboradorId: participante.colaboradorId,

 

                  avaliadorId: participante.avaliadorId ?? null,

 

                  status: 'Pendente',

 

                },

 

                update: {

 

                  avaliadorId: participante.avaliadorId ?? null,

 

                  ...(atuais.find((item) => item.colaboradorId === participante.colaboradorId)?.status === 'Pendente'

 

                    ? { modeloId }

 

                    : {}),

 

                },

 

              })

 

            }

 

          }

 

          return tx.cicloAvaliacao.findUniqueOrThrow({

 

            where: { id: cicloId },

 

            include: {

 

              criador: { select: { id: true, nome: true } },

 

              modelo: { select: { id: true, nome: true, descricao: true, ativo: true } },

 

              avaliacoes: {

 

                select: {

 

                  id: true, cicloId: true, modeloId: true, colaboradorId: true, avaliadorId: true, status: true,

 

                  colaborador: { select: { id: true, nome: true } },

 

                  avaliador: { select: { id: true, nome: true } },

 

                },

 

              },

 

              _count: { select: { avaliacoes: true } },

 

            },

 

          })

 

        })

 

      } catch (falha) {

 

        if (falha instanceof Error && falha.message.includes('Não é possível remover participantes')) {

 

          return reply.status(409).send({ mensagem: falha.message })

 

        }

 

        throw falha

 

      }

 

      return reply.send(ciclo)

 

    },

 

  )

 

  // DELETE /ciclos/:id — excluir ciclo

 

  app.delete(

    '/ciclos/:id',

    {

      schema: {

        tags: ['Ciclos'],

        summary: 'Excluir ciclo de avaliação',

        params: {

          type: 'object',

          required: ['id'],

          properties: { id: { type: 'string' } },

        },

        response: {

          200: { type: 'object', additionalProperties: true },

          400: schemaErro(),

          404: schemaErro(),

          409: schemaErro(),

        },

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const cicloId = Number(id)

 

      if (!Number.isInteger(cicloId) || cicloId <= 0) {

        return reply.status(400).send({

          mensagem: 'ID do ciclo inválido.',

        })

      }

 

      const ciclo = await prisma.cicloAvaliacao.findUnique({

        where: { id: cicloId },

        include: {

          avaliacoes: {

            include: {

              respostas: {

                select: { id: true },

              },

            },

          },

        },

      })

 

      if (!ciclo) {

        return reply.status(404).send({

          mensagem: 'Ciclo de avaliação não encontrado.',

        })

      }

 

      // Só remove avaliações pendentes e sem respostas.

      // Avaliações iniciadas/concluídas ou com respostas são protegidas.

      const avaliacoesProtegidas = ciclo.avaliacoes.filter(

        (avaliacao) =>

          avaliacao.status !== 'Pendente' || avaliacao.respostas.length > 0,

      )

 

      if (avaliacoesProtegidas.length > 0) {

        return reply.status(409).send({

          mensagem:

            'Não é possível excluir este ciclo porque existem avaliações iniciadas, concluídas ou com respostas.',

        })

      }

 

      await prisma.$transaction(async (tx) => {

        if (ciclo.avaliacoes.length > 0) {

          await tx.avaliacao.deleteMany({

            where: { cicloId },

          })

        }

 

        await tx.cicloAvaliacao.delete({

          where: { id: cicloId },

        })

      })

 

      return reply.send({

        mensagem:

          'Ciclo de avaliação excluído com sucesso. As avaliações pendentes vinculadas também foram removidas.',

      })

    },

  )

}