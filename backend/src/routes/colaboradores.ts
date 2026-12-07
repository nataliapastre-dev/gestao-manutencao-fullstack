import { FastifyInstance } from 'fastify'

 

import { prisma } from '../prisma'

 

type ColaboradorBody = {

 

  nome?: string

 

  cargo?: string

 

  nivel?: string | null

 

  email?: string | null

 

  setor?: string

 

  centroCusto?: string | null

 

  unidade?: string | null

 

  status?: string

 

  gestorId?: number | null

 

}

 

type FiltrosColaboradores = {

 

  nome?: string

 

  cargo?: string

 

  setor?: string

 

  centroCusto?: string

 

  unidade?: string

 

  status?: string

 

  gestorId?: string

 

  pagina?: string

 

  limite?: string

 

  page?: string

 

  limit?: string

 

  ordenarPor?: string

 

  ordem?: string

 

}

 

type GestorConsulta = {

 

  gestorId: number | null

 

}

 

const camposColaboradorSchema = {

 

  nome: {

 

    type: 'string',

 

    description: 'Nome completo do colaborador.',

 

  },

 

  cargo: {

 

    type: 'string',

 

    description: 'Cargo do colaborador.',

 

  },

 

  nivel: {

 

    type: ['string', 'null'],

 

    description: 'Nível do colaborador.',

 

  },

 

  email: {

 

    type: ['string', 'null'],

 

    description: 'E-mail do colaborador.',

 

  },

 

  setor: {

 

    type: 'string',

 

    description: 'Setor do colaborador.',

 

  },

 

  centroCusto: {

 

    type: ['string', 'null'],

 

    description: 'Centro de custo do colaborador.',

 

  },

 

  unidade: {

 

    type: ['string', 'null'],

 

    description: 'Unidade do colaborador.',

 

  },

 

  status: {

 

    type: 'string',

 

    enum: ['Ativo', 'Inativo'],

 

    description: 'Status do colaborador.',

 

  },

 

  gestorId: {

 

    type: ['integer', 'null'],

 

    description: 'ID do gestor ou null para não definir um gestor.',

 

  },

 

}

 

const schemaErro = {

 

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

 

const schemaColaboradorResposta = {

 

  type: 'object',

 

  additionalProperties: true,

 

}

 

function validarColaborador(dados: ColaboradorBody): string[] {

 

  const erros: string[] = []

 

  if (!dados.nome || dados.nome.trim() === '') {

 

    erros.push('O nome é obrigatório')

 

  }

 

  if (!dados.cargo || dados.cargo.trim() === '') {

 

    erros.push('O cargo é obrigatório')

 

  }

 

  if (!dados.setor || dados.setor.trim() === '') {

 

    erros.push('O setor é obrigatório')

 

  }

 

  if (

 

    dados.email &&

 

    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)

 

  ) {

 

    erros.push('O e-mail informado é inválido')

 

  }

 

  if (

 

    dados.status &&

 

    !['Ativo', 'Inativo'].includes(dados.status)

 

  ) {

 

    erros.push('O status deve ser "Ativo" ou "Inativo"')

 

  }

 

  if (

 

    dados.gestorId !== undefined &&

 

    dados.gestorId !== null &&

 

    (!Number.isInteger(dados.gestorId) || dados.gestorId <= 0)

 

  ) {

 

    erros.push('O gestorId deve ser um ID válido')

 

  }

 

  return erros

 

}

 

// Identifica violações de unicidade do Prisma.

 

function isEmailDuplicado(erro: unknown): boolean {

 

  if (

 

    typeof erro === 'object' &&

 

    erro !== null &&

 

    'code' in erro

 

  ) {

 

    return erro.code === 'P2002'

 

  }

 

  return false

 

}

 

// Impede ciclos diretos ou indiretos na hierarquia.

 

async function validarHierarquia(

 

  colaboradorId: number,

 

  novoGestorId: number,

 

): Promise<boolean> {

 

  let gestorAtualId: number | null = novoGestorId

 

  const visitados = new Set<number>()

 

  while (gestorAtualId !== null) {

 

    if (gestorAtualId === colaboradorId) {

 

      return false

 

    }

 

    if (visitados.has(gestorAtualId)) {

 

      return false

 

    }

 

    visitados.add(gestorAtualId)

 

    const resultado: GestorConsulta | null =

 

      await prisma.colaborador.findUnique({

 

        where: {

 

          id: gestorAtualId,

 

        },

 

        select: {

 

          gestorId: true,

 

        },

 

      })

 

    if (resultado === null) {

 

      return false

 

    }

 

    gestorAtualId = resultado.gestorId

 

  }

 

  return true

 

}

 

export async function colaboradoresRoutes(app: FastifyInstance) {

 

  // =========================================================

 

  // GET /colaboradores

 

  // Listar colaboradores com filtros, paginação e ordenação

 

  // =========================================================

 

  app.get(

 

    '/colaboradores',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Listar colaboradores',

 

        description:

 

          'Lista colaboradores com filtros, paginação e ordenação. pagina/page e limite/limit são aliases.',

 

        querystring: {

 

          type: 'object',

 

          properties: {

 

            nome: {

 

              type: 'string',

 

              description: 'Filtra por parte do nome.',

 

            },

 

            cargo: {

 

              type: 'string',

 

              description: 'Filtra por parte do cargo.',

 

            },

 

            setor: {

 

              type: 'string',

 

              description: 'Filtra pelo setor exato.',

 

            },

 

            centroCusto: {

 

              type: 'string',

 

              description: 'Filtra pelo centro de custo exato.',

 

            },

 

            unidade: {

 

              type: 'string',

 

              description: 'Filtra pela unidade exata.',

 

            },

 

            status: {

 

              type: 'string',

 

              enum: ['Ativo', 'Inativo'],

 

              description: 'Filtra pelo status.',

 

            },

 

            gestorId: {

 

              type: 'string',

 

              description: 'ID numérico do gestor.',

 

            },

 

            pagina: {

 

              type: 'string',

 

              description: 'Número da página, a partir de 1.',

 

            },

 

            page: {

 

              type: 'string',

 

              description: 'Alias em inglês para pagina.',

 

            },

 

            limite: {

 

              type: 'string',

 

              description: 'Quantidade de registros por página, de 1 a 100.',

 

            },

 

            limit: {

 

              type: 'string',

 

              description: 'Alias em inglês para limite.',

 

            },

 

            ordenarPor: {

 

              type: 'string',

 

              enum: ['nome', 'cargo', 'criadoEm'],

 

              description: 'Campo utilizado para ordenar os resultados.',

 

            },

 

            ordem: {

 

              type: 'string',

 

              enum: ['asc', 'desc'],

 

              description: 'Sentido da ordenação.',

 

            },

 

          },

 

        },

 

        response: {

 

          200: {

 

            description: 'Lista de colaboradores e dados da paginação.',

 

            type: 'object',

 

            properties: {

 

              dados: {

 

                type: 'array',

 

                items: {

 

                  type: 'object',

 

                  additionalProperties: true,

 

                },

 

              },

 

              paginacao: {

 

                type: 'object',

 

                properties: {

 

                  pagina: { type: 'integer' },

 

                  limite: { type: 'integer' },

 

                  total: { type: 'integer' },

 

                  totalPaginas: { type: 'integer' },

 

                  temPaginaAnterior: { type: 'boolean' },

 

                  temProximaPagina: { type: 'boolean' },

 

                },

 

              },

 

            },

 

          },

 

          400: {

 

            ...schemaErro,

 

            description: 'Parâmetro de consulta inválido.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const filtros = request.query as FiltrosColaboradores

 

      const where: any = {}

 

      // Aceita os parâmetros em português e inglês.

 

      const valorPagina = filtros.pagina ?? filtros.page

 

      const pagina =

 

        valorPagina === undefined ? 1 : Number(valorPagina)

 

      if (!Number.isInteger(pagina) || pagina < 1) {

 

        return reply.status(400).send({

 

          mensagem:

 

            'O parâmetro pagina (ou page) deve ser um inteiro maior ou igual a 1',

 

        })

 

      }

 

      // Validar quantidade de registros por página.

 

      const valorLimite = filtros.limite ?? filtros.limit

 

      const limite =

 

        valorLimite === undefined ? 10 : Number(valorLimite)

 

      if (

 

        !Number.isInteger(limite) ||

 

        limite < 1 ||

 

        limite > 100

 

      ) {

 

        return reply.status(400).send({

 

          mensagem:

 

            'O parâmetro limite (ou limit) deve ser um inteiro entre 1 e 100',

 

        })

 

      }

 

      // Validar campo de ordenação.

 

      const camposPermitidos = [

 

        'nome',

 

        'cargo',

 

        'criadoEm',

 

      ] as const

 

      const ordenarPor = filtros.ordenarPor ?? 'nome'

 

      if (

 

        !camposPermitidos.includes(

 

          ordenarPor as (typeof camposPermitidos)[number],

 

        )

 

      ) {

 

        return reply.status(400).send({

 

          mensagem:

 

            'Campo de ordenação inválido. Utilize nome, cargo ou criadoEm.',

 

        })

 

      }

 

      // Validar sentido da ordenação.

 

      const ordem = filtros.ordem ?? 'asc'

 

      if (!['asc', 'desc'].includes(ordem)) {

 

        return reply.status(400).send({

 

          mensagem: 'A ordem deve ser "asc" ou "desc"',

 

        })

 

      }

 

      const direcao = ordem as 'asc' | 'desc'

 

      const orderBy =

 

        ordenarPor === 'cargo'

 

          ? { cargo: direcao }

 

          : ordenarPor === 'criadoEm'

 

            ? { criadoEm: direcao }

 

            : { nome: direcao }

 

      // Filtro por nome.

 

      if (filtros.nome?.trim()) {

 

        where.nome = {

 

          contains: filtros.nome.trim(),

 

        }

 

      }

 

      // Filtro por cargo.

 

      if (filtros.cargo?.trim()) {

 

        where.cargo = {

 

          contains: filtros.cargo.trim(),

 

        }

 

      }

 

      // Filtro por setor.

 

      if (filtros.setor?.trim()) {

 

        where.setor = {

 

          equals: filtros.setor.trim(),

 

        }

 

      }

 

      // Filtro por centro de custo.

 

      if (filtros.centroCusto?.trim()) {

 

        where.centroCusto = {

 

          equals: filtros.centroCusto.trim(),

 

        }

 

      }

 

      // Filtro por unidade.

 

      if (filtros.unidade?.trim()) {

 

        where.unidade = {

 

          equals: filtros.unidade.trim(),

 

        }

 

      }

 

      // Filtro por status.

 

      if (filtros.status?.trim()) {

 

        const status = filtros.status.trim()

 

        if (!['Ativo', 'Inativo'].includes(status)) {

 

          return reply.status(400).send({

 

            mensagem: 'O status deve ser "Ativo" ou "Inativo"',

 

          })

 

        }

 

        where.status = status

 

      }

 

      // Filtro por gestor.

 

      if (filtros.gestorId !== undefined) {

 

        const gestorId = Number(filtros.gestorId)

 

        if (!Number.isInteger(gestorId) || gestorId <= 0) {

 

          return reply.status(400).send({

 

            mensagem: 'O gestorId deve ser um ID válido',

 

          })

 

        }

 

        where.gestorId = gestorId

 

      }

 

      const skip = (pagina - 1) * limite

 

      const [colaboradores, total] = await Promise.all([

 

        prisma.colaborador.findMany({

 

          where,

 

          skip,

 

          take: limite,

 

          include: {

 

            gestor: {

 

              select: {

 

                id: true,

 

                nome: true,

 

                cargo: true,

 

              },

 

            },

 

          },

 

          orderBy,

 

        }),

 

        prisma.colaborador.count({

 

          where,

 

        }),

 

      ])

 

      const totalPaginas = Math.ceil(total / limite)

 

      return reply.send({

 

        dados: colaboradores,

 

        paginacao: {

 

          pagina,

 

          limite,

 

          total,

 

          totalPaginas,

 

          temPaginaAnterior: pagina > 1,

 

          temProximaPagina: pagina < totalPaginas,

 

        },

 

      })

 

    },

 

  )

 

  // =========================================================

 

  // GET /colaboradores/:id

 

  // Buscar colaborador por ID

 

  // =========================================================

 

  app.get(

 

    '/colaboradores/:id',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Buscar colaborador por ID',

 

        description:

 

          'Busca um colaborador pelo identificador, incluindo gestor e subordinados.',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: {

 

            id: {

 

              type: 'string',

 

              description: 'ID numérico do colaborador.',

 

            },

 

          },

 

        },

 

        response: {

 

          200: {

 

            ...schemaColaboradorResposta,

 

            description: 'Colaborador encontrado.',

 

          },

 

          400: {

 

            ...schemaErro,

 

            description: 'ID inválido.',

 

          },

 

          404: {

 

            ...schemaErro,

 

            description: 'Colaborador não encontrado.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const colaboradorId = Number(id)

 

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID inválido',

 

        })

 

      }

 

      const colaborador = await prisma.colaborador.findUnique({

 

        where: {

 

          id: colaboradorId,

 

        },

 

        include: {

 

          gestor: {

 

            select: {

 

              id: true,

 

              nome: true,

 

              cargo: true,

 

            },

 

          },

 

          subordinados: {

 

            select: {

 

              id: true,

 

              nome: true,

 

              cargo: true,

 

              setor: true,

 

              status: true,

 

            },

 

          },

 

        },

 

      })

 

      if (!colaborador) {

 

        return reply.status(404).send({

 

          mensagem: 'Colaborador não encontrado',

 

        })

 

      }

 

      return colaborador

 

    },

 

  )

 

  // =========================================================

 

  // POST /colaboradores

 

  // Cadastrar colaborador

 

  // =========================================================

 

  app.post(

 

    '/colaboradores',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Cadastrar colaborador',

 

        description:

 

          'Cadastra um colaborador. Nome, cargo e setor são obrigatórios. O status padrão é Ativo.',

 

        body: {

 

          type: 'object',

 

          properties: camposColaboradorSchema,

 

          additionalProperties: true,

 

        },

 

        response: {

 

          201: {

 

            ...schemaColaboradorResposta,

 

            description: 'Colaborador cadastrado com sucesso.',

 

          },

 

          400: {

 

            ...schemaErro,

 

            description:

 

              'Dados inválidos ou gestor informado inexistente.',

 

          },

 

          409: {

 

            ...schemaErro,

 

            description: 'Já existe um colaborador com este e-mail.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const dados = request.body as ColaboradorBody

 

      const erros = validarColaborador(dados)

 

      if (erros.length > 0) {

 

        return reply.status(400).send({

 

          mensagem: 'Dados inválidos',

 

          erros,

 

        })

 

      }

 

      if (dados.gestorId != null) {

 

        const gestor = await prisma.colaborador.findUnique({

 

          where: {

 

            id: dados.gestorId,

 

          },

 

          select: {

 

            id: true,

 

          },

 

        })

 

        if (!gestor) {

 

          return reply.status(400).send({

 

            mensagem: 'O gestor informado não existe',

 

          })

 

        }

 

      }

 

      try {

 

        const colaborador = await prisma.colaborador.create({

 

          data: {

 

            nome: dados.nome!.trim(),

 

            cargo: dados.cargo!.trim(),

 

            nivel: dados.nivel?.trim() || null,

 

            email: dados.email?.trim() || null,

 

            setor: dados.setor!.trim(),

 

            centroCusto: dados.centroCusto?.trim() || null,

 

            unidade: dados.unidade?.trim() || null,

 

            status: dados.status?.trim() || 'Ativo',

 

            gestorId: dados.gestorId ?? null,

 

          },

 

          include: {

 

            gestor: {

 

              select: {

 

                id: true,

 

                nome: true,

 

                cargo: true,

 

              },

 

            },

 

          },

 

        })

 

        return reply.status(201).send(colaborador)

 

      } catch (erro: unknown) {

 

        if (isEmailDuplicado(erro)) {

 

          return reply.status(409).send({

 

            mensagem:

 

              'Já existe um colaborador cadastrado com este e-mail',

 

          })

 

        }

 

        throw erro

 

      }

 

    },

 

  )

 

  // =========================================================

 

  // POST /colaboradores/importar

 

  // Importar vários colaboradores sem duplicar nomes já cadastrados

 

  // Body esperado: { "colaboradores": [ { nome, cargo, setor, ... } ] }

 

  // =========================================================

 

  app.post(

 

    '/colaboradores/importar',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Importar colaboradores em lote',

 

        description:

 

          'Importa uma lista de colaboradores. Registros com nome já cadastrado são ignorados. E-mail pode ser null ou vazio.',

 

        body: {

 

          type: 'object',

 

          required: ['colaboradores'],

 

          properties: {

 

            colaboradores: {

 

              type: 'array',

 

              minItems: 1,

 

              items: {

 

                type: 'object',

 

                properties: camposColaboradorSchema,

 

                additionalProperties: true,

 

              },

 

            },

 

          },

 

          additionalProperties: false,

 

        },

 

        response: {

 

          200: {

 

            type: 'object',

 

            properties: {

 

              mensagem: { type: 'string' },

 

              criados: { type: 'integer' },

 

              ignorados: { type: 'integer' },

 

              erros: {

 

                type: 'array',

 

                items: {

 

                  type: 'object',

 

                  properties: {

 

                    nome: { type: 'string' },

 

                    mensagem: { type: 'string' },

 

                  },

 

                  required: ['nome', 'mensagem'],

 

                },

 

              },

 

            },

 

          },

 

          400: schemaErro,

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const body = request.body as { colaboradores?: ColaboradorBody[] }

 

      if (!Array.isArray(body.colaboradores) || body.colaboradores.length === 0) {

 

        return reply.status(400).send({

 

          mensagem: 'Envie uma lista não vazia no campo colaboradores.',

 

        })

 

      }

 

      if (body.colaboradores.length > 500) {

 

        return reply.status(400).send({

 

          mensagem: 'A importação aceita no máximo 500 registros por vez.',

 

        })

 

      }

 

      const existentes = await prisma.colaborador.findMany({

 

        select: { nome: true, email: true },

 

      })

 

      const normalizar = (valor: string) =>

 

        valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

 

      const nomesExistentes = new Set(existentes.map((item) => normalizar(item.nome)))

 

      const emailsExistentes = new Set(

 

        existentes

 

          .map((item) => item.email?.trim().toLowerCase())

 

          .filter((email): email is string => Boolean(email)),

 

      )

 

      let criados = 0

 

      let ignorados = 0

 

      const erros: { nome: string; mensagem: string }[] = []

 

      for (const dados of body.colaboradores) {

 

        const nome = dados.nome?.trim() ?? ''

 

        if (!nome) {

 

          ignorados += 1

 

          erros.push({ nome: '(sem nome)', mensagem: 'O nome é obrigatório.' })

 

          continue

 

        }

 

        const nomeNormalizado = normalizar(nome)

 

        if (nomesExistentes.has(nomeNormalizado)) {

 

          ignorados += 1

 

          continue

 

        }

 

        const validacao = validarColaborador(dados)

 

        if (validacao.length > 0) {

 

          ignorados += 1

 

          erros.push({ nome, mensagem: validacao.join('; ') })

 

          continue

 

        }

 

        const email = dados.email?.trim().toLowerCase() || null

 

        if (email && emailsExistentes.has(email)) {

 

          ignorados += 1

 

          erros.push({

 

            nome,

 

            mensagem: 'Este e-mail já está vinculado a outro colaborador.',

 

          })

 

          continue

 

        }

 

        if (dados.gestorId != null) {

 

          const gestor = await prisma.colaborador.findUnique({

 

            where: { id: dados.gestorId },

 

            select: { id: true },

 

          })

 

          if (!gestor) {

 

            ignorados += 1

 

            erros.push({ nome, mensagem: 'O gestor informado não existe.' })

 

            continue

 

          }

 

        }

 

        try {

 

          await prisma.colaborador.create({

 

            data: {

 

              nome,

 

              cargo: dados.cargo!.trim(),

 

              nivel: dados.nivel?.trim() || null,

 

              email,

 

              setor: dados.setor!.trim(),

 

              centroCusto: dados.centroCusto?.trim() || null,

 

              unidade: dados.unidade?.trim() || null,

 

              status: dados.status?.trim() || 'Ativo',

 

              gestorId: dados.gestorId ?? null,

 

            },

 

          })

 

          criados += 1

 

          nomesExistentes.add(nomeNormalizado)

 

          if (email) emailsExistentes.add(email)

 

        } catch (erro: unknown) {

 

          ignorados += 1

 

          if (isEmailDuplicado(erro)) {

 

            erros.push({

 

              nome,

 

              mensagem: 'Este e-mail já está vinculado a outro colaborador.',

 

            })

 

          } else {

 

            erros.push({

 

              nome,

 

              mensagem: 'Não foi possível salvar este registro.',

 

            })

 

          }

 

        }

 

      }

 

      return reply.send({

 

        mensagem: 'Importação processada.',

 

        criados,

 

        ignorados,

 

        erros,

 

      })

 

    },

 

  )

 

  // =========================================================

 

  // PUT /colaboradores/:id

 

  // Atualizar colaborador

 

  // =========================================================

 

  app.put(

 

    '/colaboradores/:id',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Atualizar colaborador',

 

        description:

 

          'Atualiza os dados de um colaborador existente. Valida campos obrigatórios, e-mail e hierarquia.',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: {

 

            id: {

 

              type: 'string',

 

              description: 'ID numérico do colaborador que será atualizado.',

 

            },

 

          },

 

        },

 

        body: {

 

          type: 'object',

 

          properties: camposColaboradorSchema,

 

          additionalProperties: true,

 

        },

 

        response: {

 

          200: {

 

            ...schemaColaboradorResposta,

 

            description: 'Colaborador atualizado com sucesso.',

 

          },

 

          400: {

 

            ...schemaErro,

 

            description:

 

              'ID inválido, dados inválidos ou problema na hierarquia.',

 

          },

 

          404: {

 

            ...schemaErro,

 

            description: 'Colaborador não encontrado.',

 

          },

 

          409: {

 

            ...schemaErro,

 

            description: 'Já existe um colaborador com este e-mail.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const colaboradorId = Number(id)

 

      const dados = request.body as ColaboradorBody

 

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID inválido',

 

        })

 

      }

 

      const colaboradorExistente =

 

        await prisma.colaborador.findUnique({

 

          where: {

 

            id: colaboradorId,

 

          },

 

          select: {

 

            id: true,

 

          },

 

        })

 

      if (!colaboradorExistente) {

 

        return reply.status(404).send({

 

          mensagem: 'Colaborador não encontrado',

 

        })

 

      }

 

      const erros = validarColaborador(dados)

 

      if (erros.length > 0) {

 

        return reply.status(400).send({

 

          mensagem: 'Dados inválidos',

 

          erros,

 

        })

 

      }

 

      if (dados.gestorId != null) {

 

        if (dados.gestorId === colaboradorId) {

 

          return reply.status(400).send({

 

            mensagem: 'O colaborador não pode ser seu próprio gestor',

 

          })

 

        }

 

        const gestor = await prisma.colaborador.findUnique({

 

          where: {

 

            id: dados.gestorId,

 

          },

 

          select: {

 

            id: true,

 

          },

 

        })

 

        if (!gestor) {

 

          return reply.status(400).send({

 

            mensagem: 'O gestor informado não existe',

 

          })

 

        }

 

        const hierarquiaValida = await validarHierarquia(

 

          colaboradorId,

 

          dados.gestorId,

 

        )

 

        if (!hierarquiaValida) {

 

          return reply.status(400).send({

 

            mensagem:

 

              'Não é possível definir este gestor, pois isso criaria um ciclo na hierarquia',

 

          })

 

        }

 

      }

 

      try {

 

        const colaboradorAtualizado =

 

          await prisma.colaborador.update({

 

            where: {

 

              id: colaboradorId,

 

            },

 

            data: {

 

              nome: dados.nome!.trim(),

 

              cargo: dados.cargo!.trim(),

 

              nivel: dados.nivel?.trim() || null,

 

              email: dados.email?.trim() || null,

 

              setor: dados.setor!.trim(),

 

              centroCusto: dados.centroCusto?.trim() || null,

 

              unidade: dados.unidade?.trim() || null,

 

              status: dados.status?.trim() || 'Ativo',

 

              gestorId: dados.gestorId ?? null,

 

            },

 

            include: {

 

              gestor: {

 

                select: {

 

                  id: true,

 

                  nome: true,

 

                  cargo: true,

 

                },

 

              },

 

            },

 

          })

 

        return reply.send(colaboradorAtualizado)

 

      } catch (erro: unknown) {

 

        if (isEmailDuplicado(erro)) {

 

          return reply.status(409).send({

 

            mensagem:

 

              'Já existe um colaborador cadastrado com este e-mail',

 

          })

 

        }

 

        throw erro

 

      }

 

    },

 

  )

 

  // =========================================================

  // PATCH /colaboradores/:id

  // Atualizar parcialmente um colaborador (inclui gestorId)

  // =========================================================

 

  app.patch(

    '/colaboradores/:id',

    {

      schema: {

        tags: ['Colaboradores'],

        summary: 'Atualizar parcialmente um colaborador',

        description:

          'Atualiza apenas os campos enviados. Usado também para vincular ou remover um gestor.',

        params: {

          type: 'object',

          required: ['id'],

          properties: {

            id: {

              type: 'string',

              description: 'ID numérico do colaborador.',

            },

          },

        },

        body: {

          type: 'object',

          properties: camposColaboradorSchema,

          additionalProperties: false,

        },

        response: {

          200: {

            ...schemaColaboradorResposta,

            description: 'Colaborador atualizado com sucesso.',

          },

          400: {

            ...schemaErro,

            description: 'ID ou dados enviados inválidos.',

          },

          404: {

            ...schemaErro,

            description: 'Colaborador não encontrado.',

          },

          409: {

            ...schemaErro,

            description: 'Já existe um colaborador com este e-mail.',

          },

        },

      },

    },

    async (request, reply) => {

      const { id } = request.params as { id: string }

      const colaboradorId = Number(id)

      const dados = request.body as ColaboradorBody

 

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {

        return reply.status(400).send({ mensagem: 'ID inválido' })

      }

 

      if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {

        return reply.status(400).send({

          mensagem: 'O corpo da requisição deve ser um objeto',

        })

      }

 

      const colaboradorExistente = await prisma.colaborador.findUnique({

        where: { id: colaboradorId },

        select: { id: true },

      })

 

      if (!colaboradorExistente) {

        return reply.status(404).send({

          mensagem: 'Colaborador não encontrado',

        })

      }

 

      const camposPermitidos: (keyof ColaboradorBody)[] = [

        'nome',

        'cargo',

        'nivel',

        'email',

        'setor',

        'centroCusto',

        'unidade',

        'status',

        'gestorId',

      ]

 

      const camposEnviados = camposPermitidos.filter((campo) =>

        Object.prototype.hasOwnProperty.call(dados, campo),

      )

 

      if (camposEnviados.length === 0) {

        return reply.status(400).send({

          mensagem: 'Envie ao menos um campo para atualizar',

        })

      }

 

      const erros: string[] = []

 

      if (

        Object.prototype.hasOwnProperty.call(dados, 'nome') &&

        (typeof dados.nome !== 'string' || dados.nome.trim() === '')

      ) {

        erros.push('O nome não pode ficar vazio')

      }

 

      if (

        Object.prototype.hasOwnProperty.call(dados, 'cargo') &&

        (typeof dados.cargo !== 'string' || dados.cargo.trim() === '')

      ) {

        erros.push('O cargo não pode ficar vazio')

      }

 

      if (

        Object.prototype.hasOwnProperty.call(dados, 'setor') &&

        (typeof dados.setor !== 'string' || dados.setor.trim() === '')

      ) {

        erros.push('O setor não pode ficar vazio')

      }

 

      if (

        dados.email &&

        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)

      ) {

        erros.push('O e-mail informado é inválido')

      }

 

      if (

        dados.status !== undefined &&

        !['Ativo', 'Inativo'].includes(dados.status)

      ) {

        erros.push('O status deve ser "Ativo" ou "Inativo"')

      }

 

      if (

        dados.gestorId !== undefined &&

        dados.gestorId !== null &&

        (!Number.isInteger(dados.gestorId) || dados.gestorId <= 0)

      ) {

        erros.push('O gestorId deve ser um ID válido ou null')

      }

 

      if (erros.length > 0) {

        return reply.status(400).send({

          mensagem: 'Dados inválidos',

          erros,

        })

      }

 

      if (dados.gestorId !== undefined && dados.gestorId !== null) {

        if (dados.gestorId === colaboradorId) {

          return reply.status(400).send({

            mensagem: 'O colaborador não pode ser seu próprio gestor',

          })

        }

 

        const gestor = await prisma.colaborador.findUnique({

          where: { id: dados.gestorId },

          select: { id: true },

        })

 

        if (!gestor) {

          return reply.status(400).send({

            mensagem: 'O gestor informado não existe',

          })

        }

 

        const hierarquiaValida = await validarHierarquia(

          colaboradorId,

          dados.gestorId,

        )

 

        if (!hierarquiaValida) {

          return reply.status(400).send({

            mensagem:

              'Não é possível definir este gestor, pois isso criaria um ciclo na hierarquia',

          })

        }

      }

 

      const data: Record<string, unknown> = {}

 

      for (const campo of camposEnviados) {

        const valor = dados[campo]

 

        if (campo === 'nome' || campo === 'cargo' || campo === 'setor') {

          data[campo] = typeof valor === 'string' ? valor.trim() : valor

        } else if (

          campo === 'nivel' ||

          campo === 'email' ||

          campo === 'centroCusto' ||

          campo === 'unidade'

        ) {

          data[campo] =

            typeof valor === 'string' && valor.trim() !== ''

              ? valor.trim()

              : null

        } else {

          data[campo] = valor

        }

      }

 

      try {

        const colaboradorAtualizado = await prisma.colaborador.update({

          where: { id: colaboradorId },

          data,

          include: {

            gestor: {

              select: {

                id: true,

                nome: true,

                cargo: true,

              },

            },

          },

        })

 

        return reply.send(colaboradorAtualizado)

      } catch (erro: unknown) {

        if (isEmailDuplicado(erro)) {

          return reply.status(409).send({

            mensagem: 'Já existe um colaborador cadastrado com este e-mail',

          })

        }

 

        throw erro

      }

    },

  )

 

  // =========================================================

 

  // PATCH /colaboradores/:id/status

 

  // Alterar somente o status do colaborador

 

  // =========================================================

 

  app.patch(

 

    '/colaboradores/:id/status',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Alterar status do colaborador',

 

        description: 'Altera somente o status para Ativo ou Inativo.',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: {

 

            id: {

 

              type: 'string',

 

              description: 'ID numérico do colaborador.',

 

            },

 

          },

 

        },

 

        body: {

 

          type: 'object',

 

          required: ['status'],

 

          properties: {

 

            status: {

 

              type: 'string',

 

              enum: ['Ativo', 'Inativo'],

 

              description: 'Novo status do colaborador.',

 

            },

 

          },

 

          additionalProperties: false,

 

        },

 

        response: {

 

          200: {

 

            ...schemaColaboradorResposta,

 

            description: 'Status atualizado com sucesso.',

 

          },

 

          400: {

 

            ...schemaErro,

 

            description: 'ID ou status inválido.',

 

          },

 

          404: {

 

            ...schemaErro,

 

            description: 'Colaborador não encontrado.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const colaboradorId = Number(id)

 

      const body = request.body as { status?: string }

 

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID inválido',

 

        })

 

      }

 

      if (!body.status || !['Ativo', 'Inativo'].includes(body.status)) {

 

        return reply.status(400).send({

 

          mensagem: 'O status deve ser "Ativo" ou "Inativo"',

 

        })

 

      }

 

      const existente = await prisma.colaborador.findUnique({

 

        where: { id: colaboradorId },

 

        select: { id: true },

 

      })

 

      if (!existente) {

 

        return reply.status(404).send({

 

          mensagem: 'Colaborador não encontrado',

 

        })

 

      }

 

      const colaboradorAtualizado = await prisma.colaborador.update({

 

        where: { id: colaboradorId },

 

        data: { status: body.status },

 

        include: {

 

          gestor: {

 

            select: {

 

              id: true,

 

              nome: true,

 

              cargo: true,

 

            },

 

          },

 

        },

 

      })

 

      return reply.send(colaboradorAtualizado)

 

    },

 

  )

 

  // =========================================================

 

  // DELETE /colaboradores/:id

 

  // Excluir colaborador

 

  // =========================================================

 

  app.delete(

 

    '/colaboradores/:id',

 

    {

 

      schema: {

 

        tags: ['Colaboradores'],

 

        summary: 'Excluir colaborador',

 

        description:

 

          'Exclui um colaborador, desde que ele não possua subordinados vinculados.',

 

        params: {

 

          type: 'object',

 

          required: ['id'],

 

          properties: {

 

            id: {

 

              type: 'string',

 

              description: 'ID numérico do colaborador que será excluído.',

 

            },

 

          },

 

        },

 

        response: {

 

          200: {

 

            description: 'Colaborador excluído com sucesso.',

 

            type: 'object',

 

            properties: {

 

              mensagem: { type: 'string' },

 

            },

 

          },

 

          400: {

 

            ...schemaErro,

 

            description:

 

              'ID inválido ou colaborador com subordinados vinculados.',

 

          },

 

          404: {

 

            ...schemaErro,

 

            description: 'Colaborador não encontrado.',

 

          },

 

        },

 

      },

 

    },

 

    async (request, reply) => {

 

      const { id } = request.params as { id: string }

 

      const colaboradorId = Number(id)

 

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {

 

        return reply.status(400).send({

 

          mensagem: 'ID inválido',

 

        })

 

      }

 

      const colaboradorExistente =

 

        await prisma.colaborador.findUnique({

 

          where: {

 

            id: colaboradorId,

 

          },

 

          include: {

 

            subordinados: true,

 

          },

 

        })

 

      if (!colaboradorExistente) {

 

        return reply.status(404).send({

 

          mensagem: 'Colaborador não encontrado',

 

        })

 

      }

 

      if (colaboradorExistente.subordinados.length > 0) {

 

        return reply.status(400).send({

 

          mensagem:

 

            'Não é possível excluir este colaborador enquanto ele possuir subordinados',

 

        })

 

      }

 

      await prisma.colaborador.delete({

 

        where: {

 

          id: colaboradorId,

 

        },

 

      })

 

      return reply.send({

 

        mensagem: 'Colaborador excluído com sucesso',

 

      })

 

    },

 

  )

 

}