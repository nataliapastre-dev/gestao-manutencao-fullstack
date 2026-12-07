import type { FastifyInstance } from 'fastify'
import { prisma } from '../prisma.js'

const PERFIS = [
  'Administrador',
  'Gerente',
  'Coordenador',
  'Supervisor',
  'Colaborador',
] as const

const MODULOS = [
  'Dashboard',
  'Colaboradores',
  'Estrutura',
  'Avaliações',
  'Feedbacks',
  'Reuniões 1:1',
  'Relatórios',
  'Configurações',
] as const

type Perfil = (typeof PERFIS)[number]
type Modulo = (typeof MODULOS)[number]

const PERMISSOES_PADRAO: Record<Perfil, Modulo[]> = {
  Administrador: [...MODULOS],
  Gerente: [
    'Dashboard',
    'Colaboradores',
    'Estrutura',
    'Avaliações',
    'Feedbacks',
    'Reuniões 1:1',
    'Relatórios',
  ],
  Coordenador: [
    'Dashboard',
    'Colaboradores',
    'Estrutura',
    'Avaliações',
    'Feedbacks',
    'Reuniões 1:1',
    'Relatórios',
  ],
  Supervisor: [
    'Dashboard',
    'Colaboradores',
    'Avaliações',
    'Feedbacks',
    'Reuniões 1:1',
  ],
  Colaborador: [
    'Dashboard',
    'Avaliações',
    'Feedbacks',
    'Reuniões 1:1',
  ],
}

const ERRO_SCHEMA = {
  type: 'object',
  properties: {
    mensagem: { type: 'string' },
  },
  required: ['mensagem'],
} as const

function perfilValido(valor: unknown): valor is Perfil {
  return typeof valor === 'string' &&
    (PERFIS as readonly string[]).includes(valor)
}

function moduloValido(valor: unknown): valor is Modulo {
  return typeof valor === 'string' &&
    (MODULOS as readonly string[]).includes(valor)
}

/**
 * Cria apenas as permissões que ainda não existem.
 * Não sobrescreve configurações personalizadas já salvas.
 */
async function garantirPermissoesIniciais() {
  for (const perfil of PERFIS) {
    for (const modulo of MODULOS) {
      await prisma.permissaoPerfil.upsert({
        where: {
          perfil_modulo: {
            perfil,
            modulo,
          },
        },
        create: {
          perfil,
          modulo,
          habilitado: PERMISSOES_PADRAO[perfil].includes(modulo),
        },
        update: {},
      })
    }
  }
}

async function listarPermissoes() {
  await garantirPermissoesIniciais()

  const registros = await prisma.permissaoPerfil.findMany({
    orderBy: [
      { perfil: 'asc' },
      { id: 'asc' },
    ],
  })

  return PERFIS.map((perfil) => ({
    perfil,
    modulos: MODULOS.map((modulo) => {
      const permissao = registros.find(
        (item) => item.perfil === perfil && item.modulo === modulo,
      )

      return {
        modulo,
        habilitado: perfil === 'Administrador'
          ? true
          : (permissao?.habilitado ?? PERMISSOES_PADRAO[perfil].includes(modulo)),
      }
    }),
  }))
}

async function salvarPermissoesDoPerfil(
  perfil: Perfil,
  modulosHabilitados: Modulo[],
) {
  if (perfil === 'Administrador') {
    throw new Error('As permissões do Administrador não podem ser alteradas.')
  }

  await garantirPermissoesIniciais()

  await prisma.$transaction(
    MODULOS.map((modulo) =>
      prisma.permissaoPerfil.upsert({
        where: {
          perfil_modulo: {
            perfil,
            modulo,
          },
        },
        create: {
          perfil,
          modulo,
          habilitado: modulosHabilitados.includes(modulo),
        },
        update: {
          habilitado: modulosHabilitados.includes(modulo),
        },
      }),
    ),
  )

  const registros = await prisma.permissaoPerfil.findMany({
    where: { perfil },
    orderBy: { id: 'asc' },
  })

  return {
    perfil,
    modulos: MODULOS.map((modulo) => ({
      modulo,
      habilitado: registros.find((item) => item.modulo === modulo)?.habilitado ?? false,
    })),
  }
}

export async function permissoesRoutes(app: FastifyInstance) {
  app.get('/permissoes', {
    schema: {
      tags: ['Permissões'],
      summary: 'Listar permissões de todos os perfis',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              perfil: { type: 'string' },
              modulos: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    modulo: { type: 'string' },
                    habilitado: { type: 'boolean' },
                  },
                  required: ['modulo', 'habilitado'],
                },
              },
            },
            required: ['perfil', 'modulos'],
          },
        },
        500: ERRO_SCHEMA,
      },
    },
  }, async (_request, reply) => {
    try {
      const permissoes = await listarPermissoes()
      return reply.code(200).send(permissoes)
    } catch (erro) {
      app.log.error(erro)
      return reply.code(500).send({
        mensagem: 'Não foi possível carregar as permissões.',
      })
    }
  })

  app.get<{ Params: { perfil: string } }>('/permissoes/:perfil', {
    schema: {
      tags: ['Permissões'],
      summary: 'Consultar permissões de um perfil',
      params: {
        type: 'object',
        properties: {
          perfil: { type: 'string' },
        },
        required: ['perfil'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            perfil: { type: 'string' },
            modulos: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  modulo: { type: 'string' },
                  habilitado: { type: 'boolean' },
                },
                required: ['modulo', 'habilitado'],
              },
            },
          },
          required: ['perfil', 'modulos'],
        },
        400: ERRO_SCHEMA,
        500: ERRO_SCHEMA,
      },
    },
  }, async (request, reply) => {
    const { perfil } = request.params

    if (!perfilValido(perfil)) {
      return reply.code(400).send({
        mensagem: 'Perfil inválido.',
        perfisPermitidos: PERFIS,
      })
    }

    try {
      const todas = await listarPermissoes()
      const resultado = todas.find((item) => item.perfil === perfil)

      return reply.code(200).send(resultado)
    } catch (erro) {
      app.log.error(erro)
      return reply.code(500).send({
        mensagem: 'Não foi possível carregar as permissões do perfil.',
      })
    }
  })

  app.put<{
    Params: { perfil: string }
    Body: { modulos?: unknown }
  }>('/permissoes/:perfil', {
    schema: {
      tags: ['Permissões'],
      summary: 'Atualizar permissões de um perfil',
      params: {
        type: 'object',
        properties: {
          perfil: { type: 'string' },
        },
        required: ['perfil'],
      },
      body: {
        type: 'object',
        properties: {
          modulos: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['modulos'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            mensagem: { type: 'string' },
            perfil: { type: 'string' },
            modulos: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  modulo: { type: 'string' },
                  habilitado: { type: 'boolean' },
                },
                required: ['modulo', 'habilitado'],
              },
            },
          },
          required: ['mensagem', 'perfil', 'modulos'],
        },
        400: ERRO_SCHEMA,
        403: ERRO_SCHEMA,
        500: ERRO_SCHEMA,
      },
    },
  }, async (request, reply) => {
    const { perfil } = request.params
    const { modulos } = request.body ?? {}

    if (!perfilValido(perfil)) {
      return reply.code(400).send({
        mensagem: 'Perfil inválido.',
        perfisPermitidos: PERFIS,
      })
    }

    if (perfil === 'Administrador') {
      return reply.code(403).send({
        mensagem: 'As permissões do Administrador não podem ser alteradas.',
      })
    }

    if (!Array.isArray(modulos) || !modulos.every(moduloValido)) {
      return reply.code(400).send({
        mensagem: 'Informe uma lista válida de módulos.',
        modulosPermitidos: MODULOS,
      })
    }

    try {
      const resultado = await salvarPermissoesDoPerfil(perfil, modulos)

      return reply.code(200).send({
        mensagem: 'Permissões atualizadas com sucesso.',
        ...resultado,
      })
    } catch (erro) {
      app.log.error(erro)
      return reply.code(500).send({
        mensagem: 'Não foi possível atualizar as permissões.',
      })
    }
  })

  app.post('/permissoes/restaurar-padrao', {
    schema: {
      tags: ['Permissões'],
      summary: 'Restaurar permissões padrão de todos os perfis',
      response: {
        200: {
          type: 'object',
          properties: {
            mensagem: { type: 'string' },
            permissoes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  perfil: { type: 'string' },
                  modulos: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        modulo: { type: 'string' },
                        habilitado: { type: 'boolean' },
                      },
                      required: ['modulo', 'habilitado'],
                    },
                  },
                },
                required: ['perfil', 'modulos'],
              },
            },
          },
          required: ['mensagem', 'permissoes'],
        },
        500: ERRO_SCHEMA,
      },
    },
  }, async (_request, reply) => {
    try {
      await prisma.$transaction(
        PERFIS.flatMap((perfil) =>
          MODULOS.map((modulo) =>
            prisma.permissaoPerfil.upsert({
              where: {
                perfil_modulo: {
                  perfil,
                  modulo,
                },
              },
              create: {
                perfil,
                modulo,
                habilitado: PERMISSOES_PADRAO[perfil].includes(modulo),
              },
              update: {
                habilitado: perfil === 'Administrador'
                  ? true
                  : PERMISSOES_PADRAO[perfil].includes(modulo),
              },
            }),
          ),
        ),
      )

      const permissoes = await listarPermissoes()

      return reply.code(200).send({
        mensagem: 'Permissões padrão restauradas com sucesso.',
        permissoes,
      })
    } catch (erro) {
      app.log.error(erro)
      return reply.code(500).send({
        mensagem: 'Não foi possível restaurar as permissões padrão.',
      })
    }
  })
}