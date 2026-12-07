import type { FastifyInstance } from 'fastify'

import { prisma } from '../prisma'

 

const tiposModeloPermitidos = [

  'Desempenho',

  'Autoavaliação',

  'Avaliação do gestor',

  'Avaliação do gestor pelo colaborador',

  'Feedback',

  '1:1',

]

 

const tiposRespostaPermitidos = [

  'Escala',

  'Texto',

  'SimNao',

  'Selecao',

]

 

type OpcaoBody = {

  id?: number

  rotulo?: string

  valor?: number | null

  descricao?: string | null

  ordem?: number

}

 

type CriterioBody = {

  id?: number

  nome?: string

  descricao?: string | null

  tipoResposta?: string

  obrigatorio?: boolean

  peso?: number

  ordem?: number

  opcoes?: OpcaoBody[]

}

 

type ModeloBody = {

  nome?: string

  descricao?: string | null

  tipo?: string

  ativo?: boolean

  criterios?: CriterioBody[]

}

 

function validarOpcao(opcao: OpcaoBody, indice: number): string[] {

  const erros: string[] = []

 

  if (!opcao.rotulo?.trim()) {

    erros.push(`A opção ${indice + 1} precisa ter um rótulo.`)

  }

 

  if (

    opcao.valor !== undefined &&

    opcao.valor !== null &&

    !Number.isFinite(opcao.valor)

  ) {

    erros.push(`O valor da opção ${indice + 1} deve ser numérico.`)

  }

 

  if (

    opcao.ordem !== undefined &&

    (!Number.isInteger(opcao.ordem) || opcao.ordem < 0)

  ) {

    erros.push(

      `A ordem da opção ${indice + 1} deve ser um inteiro não negativo.`,

    )

  }

 

  return erros

}

 

function validarCriterio(

  criterio: CriterioBody,

  indice: number,

): string[] {

  const erros: string[] = []

 

  if (!criterio.nome?.trim()) {

    erros.push(`A pergunta ${indice + 1} precisa ter um título.`)

  }

 

  if (

    criterio.tipoResposta &&

    !tiposRespostaPermitidos.includes(criterio.tipoResposta)

  ) {

    erros.push(

      `Tipo de resposta inválido na pergunta ${indice + 1}. Utilize: ${tiposRespostaPermitidos.join(', ')}.`,

    )

  }

 

  if (

    criterio.peso !== undefined &&

    (!Number.isFinite(criterio.peso) || criterio.peso <= 0)

  ) {

    erros.push(`O peso da pergunta ${indice + 1} deve ser maior que zero.`)

  }

 

  if (

    criterio.ordem !== undefined &&

    (!Number.isInteger(criterio.ordem) || criterio.ordem < 0)

  ) {

    erros.push(

      `A ordem da pergunta ${indice + 1} deve ser um inteiro não negativo.`,

    )

  }

 

  if (

    criterio.obrigatorio !== undefined &&

    typeof criterio.obrigatorio !== 'boolean'

  ) {

    erros.push(

      `O campo obrigatório da pergunta ${indice + 1} deve ser booleano.`,

    )

  }

 

  if (criterio.opcoes !== undefined && !Array.isArray(criterio.opcoes)) {

    erros.push(`As opções da pergunta ${indice + 1} devem ser uma lista.`)

    return erros

  }

 

  const opcoes = criterio.opcoes ?? []

 

  opcoes.forEach((opcao, indiceOpcao) => {

    erros.push(...validarOpcao(opcao, indiceOpcao))

  })

 

  const tipo = criterio.tipoResposta ?? 'Escala'

 

  if (

    ['Escala', 'Selecao'].includes(tipo) &&

    opcoes.length === 0

  ) {

    erros.push(

      `A pergunta ${indice + 1} precisa ter opções para o tipo ${tipo}.`,

    )

  }

 

  if (tipo === 'SimNao' && opcoes.length > 0) {

    erros.push(

      `A pergunta ${indice + 1} do tipo SimNao não deve receber opções personalizadas.`,

    )

  }

 

  if (tipo === 'Texto' && opcoes.length > 0) {

    erros.push(

      `A pergunta ${indice + 1} do tipo Texto não deve receber opções.`,

    )

  }

 

  return erros

}

 

function validarModelo(dados: ModeloBody): string[] {

  const erros: string[] = []

 

  if (!dados.nome?.trim()) {

    erros.push('O nome do modelo é obrigatório.')

  }

 

  if (dados.tipo && !tiposModeloPermitidos.includes(dados.tipo)) {

    erros.push(

      `Tipo de modelo inválido. Utilize: ${tiposModeloPermitidos.join(', ')}.`,

    )

  }

 

  if (

    dados.ativo !== undefined &&

    typeof dados.ativo !== 'boolean'

  ) {

    erros.push('O campo ativo deve ser booleano.')

  }

 

  if (

    dados.criterios !== undefined &&

    !Array.isArray(dados.criterios)

  ) {

    erros.push('Os critérios devem ser enviados em uma lista.')

    return erros

  }

 

  dados.criterios?.forEach((criterio, indice) => {

    erros.push(...validarCriterio(criterio, indice))

  })

 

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

 

const schemaOpcao = {

  type: 'object',

  properties: {

    id: { type: 'integer' },

    rotulo: { type: 'string' },

    valor: { type: ['number', 'null'] },

    descricao: { type: ['string', 'null'] },

    ordem: { type: 'integer' },

  },

  additionalProperties: false,

}

 

const schemaCriterio = {

  type: 'object',

  properties: {

    id: { type: 'integer' },

    nome: { type: 'string' },

    descricao: { type: ['string', 'null'] },

    tipoResposta: {

      type: 'string',

      enum: tiposRespostaPermitidos,

    },

    obrigatorio: { type: 'boolean' },

    peso: { type: 'number' },

    ordem: { type: 'integer' },

    opcoes: {

      type: 'array',

      items: schemaOpcao,

    },

  },

  additionalProperties: false,

}

 

const schemaModelo = {

  type: 'object',

  required: ['nome'],

  properties: {

    nome: { type: 'string' },

    descricao: { type: ['string', 'null'] },

    tipo: {

      type: 'string',

      enum: tiposModeloPermitidos,

    },

    ativo: { type: 'boolean' },

    criterios: {

      type: 'array',

      items: schemaCriterio,

    },

  },

  additionalProperties: false,

}

 

export async function modelosAvaliacaoRoutes(app: FastifyInstance) {

  // GET /modelos-avaliacao — listar modelos

  app.get(

    '/modelos-avaliacao',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Listar modelos de avaliação',

      },

    },

    async () => {

      return prisma.modeloAvaliacao.findMany({

        include: {

          _count: {

            select: {

              criterios: true,

              avaliacoes: true,

            },

          },

        },

        orderBy: { criadoEm: 'desc' },

      })

    },

  )

 

  // GET /modelos-avaliacao/:id — consultar modelo

  app.get(

    '/modelos-avaliacao/:id',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Consultar modelo por ID',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: { type: 'string' },

          },

        },

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const modeloId = Number(id)

 

      if (!Number.isInteger(modeloId) || modeloId <= 0) {

        return reply.status(400).send({

          mensagem: 'ID do modelo inválido.',

        })

      }

 

      const modelo = await prisma.modeloAvaliacao.findUnique({

        where: { id: modeloId },

        include: {

          criterios: {

            include: {

              opcoes: {

                orderBy: { ordem: 'asc' },

              },

            },

            orderBy: { ordem: 'asc' },

          },

          _count: {

            select: { avaliacoes: true },

          },

        },

      })

 

      if (!modelo) {

        return reply.status(404).send({

          mensagem: 'Modelo de avaliação não encontrado.',

        })

      }

 

      return modelo

    },

  )

 

  // POST /modelos-avaliacao — criar modelo com critérios e opções

  app.post(

    '/modelos-avaliacao',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Criar modelo de avaliação',

        body: schemaModelo,

        response: {

          201: {

            type: 'object',

            additionalProperties: true,

          },

          400: schemaErro(),

        },

      },

    },

    async (request, reply) => {

      const dados = request.body as ModeloBody

      const erros = validarModelo(dados)

 

      if (erros.length > 0) {

        return reply.status(400).send({

          mensagem: 'Dados inválidos.',

          erros,

        })

      }

 

      const modelo = await prisma.modeloAvaliacao.create({

        data: {

          nome: dados.nome!.trim(),

          descricao: dados.descricao?.trim() || null,

          tipo: dados.tipo ?? 'Desempenho',

          ativo: dados.ativo ?? true,

          criterios: {

            create: (dados.criterios ?? []).map((criterio, indice) => ({

              nome: criterio.nome!.trim(),

              descricao: criterio.descricao?.trim() || null,

              tipoResposta: criterio.tipoResposta ?? 'Escala',

              obrigatorio: criterio.obrigatorio ?? true,

              peso: criterio.peso ?? 1,

              ordem: criterio.ordem ?? indice,

              opcoes: {

                create: (criterio.opcoes ?? []).map(

                  (opcao, indiceOpcao) => ({

                    rotulo: opcao.rotulo!.trim(),

                    valor: opcao.valor ?? null,

                    descricao: opcao.descricao?.trim() || null,

                    ordem: opcao.ordem ?? indiceOpcao,

                  }),

                ),

              },

            })),

          },

        },

        include: {

          criterios: {

            include: {

              opcoes: {

                orderBy: { ordem: 'asc' },

              },

            },

            orderBy: { ordem: 'asc' },

          },

        },

      })

 

      return reply.status(201).send(modelo)

    },

  )

 

  // PUT /modelos-avaliacao/:id — atualizar modelo e, quando enviado, substituir critérios

  app.put(

    '/modelos-avaliacao/:id',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Atualizar modelo de avaliação',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: { type: 'string' },

          },

        },

        body: schemaModelo,

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const modeloId = Number(id)

      const dados = request.body as ModeloBody

 

      if (!Number.isInteger(modeloId) || modeloId <= 0) {

        return reply.status(400).send({

          mensagem: 'ID do modelo inválido.',

        })

      }

 

      const existente = await prisma.modeloAvaliacao.findUnique({

        where: { id: modeloId },

        include: {

          _count: {

            select: { avaliacoes: true },

          },

        },

      })

 

      if (!existente) {

        return reply.status(404).send({

          mensagem: 'Modelo de avaliação não encontrado.',

        })

      }

 

      const erros = validarModelo(dados)

 

      if (erros.length > 0) {

        return reply.status(400).send({

          mensagem: 'Dados inválidos.',

          erros,

        })

      }

 

      if (dados.criterios !== undefined && existente._count.avaliacoes > 0) {

        return reply.status(409).send({

          mensagem:

            'Não é possível alterar os critérios de um modelo já utilizado em avaliações. Crie uma nova versão do modelo.',

        })

      }

 

      const modelo = await prisma.$transaction(async (tx) => {

        if (dados.criterios !== undefined) {

          // O modelo ainda não possui avaliações vinculadas (validado acima).

          // Substitui os critérios e suas opções dentro da mesma transação,

          // evitando deixar o modelo parcialmente atualizado.

          await tx.criterioAvaliacao.deleteMany({

            where: { modeloId },

          })

        }

 

        return tx.modeloAvaliacao.update({

          where: { id: modeloId },

          data: {

            nome: dados.nome?.trim() || existente.nome,

            descricao:

              dados.descricao === undefined

                ? existente.descricao

                : dados.descricao?.trim() || null,

            tipo: dados.tipo ?? existente.tipo,

            ativo: dados.ativo ?? existente.ativo,

            ...(dados.criterios !== undefined

              ? {

                  criterios: {

                    create: dados.criterios.map((criterio, indice) => ({

                      nome: criterio.nome!.trim(),

                      descricao: criterio.descricao?.trim() || null,

                      tipoResposta: criterio.tipoResposta ?? 'Escala',

                      obrigatorio: criterio.obrigatorio ?? true,

                      peso: criterio.peso ?? 1,

                      ordem: criterio.ordem ?? indice,

                      opcoes: {

                        create: (criterio.opcoes ?? []).map(

                          (opcao, indiceOpcao) => ({

                            rotulo: opcao.rotulo!.trim(),

                            valor: opcao.valor ?? null,

                            descricao: opcao.descricao?.trim() || null,

                            ordem: opcao.ordem ?? indiceOpcao,

                          }),

                        ),

                      },

                    })),

                  },

                }

              : {}),

          },

          include: {

            criterios: {

              include: {

                opcoes: {

                  orderBy: { ordem: 'asc' },

                },

              },

              orderBy: { ordem: 'asc' },

            },

          },

        })

      })

 

      return reply.send(modelo)

    },

  )

 

  // PATCH /modelos-avaliacao/:id/inativar — inativar modelo

  app.patch(

    '/modelos-avaliacao/:id/inativar',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Inativar modelo de avaliação',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: { type: 'string' },

          },

        },

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const modeloId = Number(id)

 

      if (!Number.isInteger(modeloId) || modeloId <= 0) {

        return reply.status(400).send({

          mensagem: 'ID do modelo inválido.',

        })

      }

 

      const existente = await prisma.modeloAvaliacao.findUnique({

        where: { id: modeloId },

      })

 

      if (!existente) {

        return reply.status(404).send({

          mensagem: 'Modelo de avaliação não encontrado.',

        })

      }

 

      if (!existente.ativo) {

        return reply.send({

          mensagem: 'O modelo já está inativo.',

          modelo: existente,

        })

      }

 

      const modelo = await prisma.modeloAvaliacao.update({

        where: { id: modeloId },

        data: { ativo: false },

      })

 

      return reply.send({

        mensagem: 'Modelo de avaliação inativado com sucesso.',

        modelo,

      })

    },

  )

 

  // DELETE /modelos-avaliacao/:id — excluir modelo sem avaliações vinculadas

  app.delete(

    '/modelos-avaliacao/:id',

    {

      schema: {

        tags: ['Modelos de Avaliação'],

        summary: 'Excluir modelo de avaliação',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: { type: 'string' },

          },

        },

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const modeloId = Number(id)

 

      if (!Number.isInteger(modeloId) || modeloId <= 0) {

        return reply.status(400).send({

          mensagem: 'ID do modelo inválido.',

        })

      }

 

      const modelo = await prisma.modeloAvaliacao.findUnique({

        where: { id: modeloId },

        include: {

          _count: {

            select: { avaliacoes: true },

          },

        },

      })

 

      if (!modelo) {

        return reply.status(404).send({

          mensagem: 'Modelo de avaliação não encontrado.',

        })

      }

 

      if (modelo._count.avaliacoes > 0) {

        return reply.status(409).send({

          mensagem:

            'Não é possível excluir um modelo que já possui avaliações vinculadas. Inative o modelo para preservar o histórico.',

        })

      }

 

      await prisma.modeloAvaliacao.delete({

        where: { id: modeloId },

      })

 

      return reply.send({

        mensagem: 'Modelo de avaliação excluído com sucesso.',

      })

    },

  )

}