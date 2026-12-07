
import type { FastifyInstance } from 'fastify'
import { prisma } from '../lib/prisma'

type EquipeBody = {
  nome: string
  descricao?: string | null
  status?: string
  coordenadorId?: number | null
  supervisorId?: number | null
}

type MembroBody = {
  colaboradorId: number
}

function validarId(valor: string) {
  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function equipesRoutes(app: FastifyInstance) {
  // Listar todas as equipes com responsáveis e membros
  app.get('/equipes', async (_request, reply) => {
    try {
      const equipes = await prisma.equipe.findMany({
        include: {
          coordenador: true,
          supervisor: true,
          membros: {
            include: {
              colaborador: true,
            },
          },
        },
        orderBy: {
          nome: 'asc',
        },
      })

      return reply.status(200).send(equipes)
    } catch (error) {
      app.log.error(error, 'Erro ao listar equipes')

      return reply.status(500).send({
        erro: 'Erro ao listar equipes',
        mensagem: 'Não foi possível carregar as equipes.',
      })
    }
  })

  // Buscar equipe por ID
  app.get<{ Params: { id: string } }>(
    '/equipes/:id',
    async (request, reply) => {
      try {
        const id = validarId(request.params.id)

        if (!id) {
          return reply.status(400).send({
            erro: 'ID inválido',
            mensagem: 'Informe um ID numérico válido.',
          })
        }

        const equipe = await prisma.equipe.findUnique({
          where: { id },
          include: {
            coordenador: true,
            supervisor: true,
            membros: {
              include: {
                colaborador: true,
              },
            },
          },
        })

        if (!equipe) {
          return reply.status(404).send({
            erro: 'Equipe não encontrada',
            mensagem: `Não existe equipe cadastrada com o ID ${id}.`,
          })
        }

        return reply.status(200).send(equipe)
      } catch (error) {
        app.log.error(error, 'Erro ao buscar equipe')

        return reply.status(500).send({
          erro: 'Erro ao buscar equipe',
          mensagem: 'Não foi possível consultar a equipe.',
        })
      }
    },
  )

  // Criar equipe
  app.post<{ Body: EquipeBody }>(
    '/equipes',
    async (request, reply) => {
      try {
        const {
          nome,
          descricao,
          status,
          coordenadorId,
          supervisorId,
        } = request.body

        if (!nome || !nome.trim()) {
          return reply.status(400).send({
            erro: 'Nome obrigatório',
            mensagem: 'Informe o nome da equipe.',
          })
        }

        if (coordenadorId != null) {
          const coordenador = await prisma.colaborador.findUnique({
            where: { id: coordenadorId },
          })

          if (!coordenador) {
            return reply.status(404).send({
              erro: 'Coordenador não encontrado',
              mensagem: 'O coordenador informado não existe.',
            })
          }
        }

        if (supervisorId != null) {
          const supervisor = await prisma.colaborador.findUnique({
            where: { id: supervisorId },
          })

          if (!supervisor) {
            return reply.status(404).send({
              erro: 'Supervisor não encontrado',
              mensagem: 'O supervisor informado não existe.',
            })
          }
        }

        const equipe = await prisma.equipe.create({
          data: {
            nome: nome.trim(),
            descricao: descricao ?? null,
            status: status ?? 'Ativa',
            coordenadorId: coordenadorId ?? null,
            supervisorId: supervisorId ?? null,
          },
          include: {
            coordenador: true,
            supervisor: true,
            membros: true,
          },
        })

        return reply.status(201).send(equipe)
      } catch (error) {
        app.log.error(error, 'Erro ao criar equipe')

        return reply.status(500).send({
          erro: 'Erro ao criar equipe',
          mensagem: 'Não foi possível cadastrar a equipe.',
        })
      }
    },
  )

  // Atualizar equipe
  app.put<{
    Params: { id: string }
    Body: Partial<EquipeBody>
  }>('/equipes/:id', async (request, reply) => {
    try {
      const id = validarId(request.params.id)

      if (!id) {
        return reply.status(400).send({
          erro: 'ID inválido',
          mensagem: 'Informe um ID numérico válido.',
        })
      }

      const equipeExistente = await prisma.equipe.findUnique({
        where: { id },
      })

      if (!equipeExistente) {
        return reply.status(404).send({
          erro: 'Equipe não encontrada',
          mensagem: 'Não existe equipe cadastrada com esse ID.',
        })
      }

      const {
        nome,
        descricao,
        status,
        coordenadorId,
        supervisorId,
      } = request.body

      if (nome !== undefined && !nome.trim()) {
        return reply.status(400).send({
          erro: 'Nome inválido',
          mensagem: 'O nome da equipe não pode ficar vazio.',
        })
      }

      if (coordenadorId !== undefined && coordenadorId !== null) {
        const coordenador = await prisma.colaborador.findUnique({
          where: { id: coordenadorId },
        })

        if (!coordenador) {
          return reply.status(404).send({
            erro: 'Coordenador não encontrado',
            mensagem: 'O coordenador informado não existe.',
          })
        }
      }

      if (supervisorId !== undefined && supervisorId !== null) {
        const supervisor = await prisma.colaborador.findUnique({
          where: { id: supervisorId },
        })

        if (!supervisor) {
          return reply.status(404).send({
            erro: 'Supervisor não encontrado',
            mensagem: 'O supervisor informado não existe.',
          })
        }
      }

      const equipe = await prisma.equipe.update({
        where: { id },
        data: {
          ...(nome !== undefined && { nome: nome.trim() }),
          ...(descricao !== undefined && { descricao }),
          ...(status !== undefined && { status }),
          ...(coordenadorId !== undefined && { coordenadorId }),
          ...(supervisorId !== undefined && { supervisorId }),
        },
        include: {
          coordenador: true,
          supervisor: true,
          membros: {
            include: {
              colaborador: true,
            },
          },
        },
      })

      return reply.status(200).send(equipe)
    } catch (error) {
      app.log.error(error, 'Erro ao atualizar equipe')

      return reply.status(500).send({
        erro: 'Erro ao atualizar equipe',
        mensagem: 'Não foi possível atualizar a equipe.',
      })
    }
  })

  // Excluir equipe
  app.delete<{ Params: { id: string } }>(
    '/equipes/:id',
    async (request, reply) => {
      try {
        const id = validarId(request.params.id)

        if (!id) {
          return reply.status(400).send({
            erro: 'ID inválido',
            mensagem: 'Informe um ID numérico válido.',
          })
        }

        const equipe = await prisma.equipe.findUnique({
          where: { id },
        })

        if (!equipe) {
          return reply.status(404).send({
            erro: 'Equipe não encontrada',
            mensagem: 'Não existe equipe cadastrada com esse ID.',
          })
        }

        await prisma.equipe.delete({
          where: { id },
        })

        return reply.status(200).send({
          mensagem: 'Equipe excluída com sucesso.',
        })
      } catch (error) {
        app.log.error(error, 'Erro ao excluir equipe')

        return reply.status(500).send({
          erro: 'Erro ao excluir equipe',
          mensagem: 'Não foi possível excluir a equipe.',
        })
      }
    },
  )

  // Adicionar colaborador à equipe
  app.post<{
    Params: { id: string }
    Body: MembroBody
  }>('/equipes/:id/membros', async (request, reply) => {
    try {
      const equipeId = validarId(request.params.id)
      const { colaboradorId } = request.body

      if (!equipeId) {
        return reply.status(400).send({
          erro: 'ID inválido',
          mensagem: 'Informe um ID de equipe válido.',
        })
      }

      if (!Number.isInteger(colaboradorId) || colaboradorId <= 0) {
        return reply.status(400).send({
          erro: 'Colaborador inválido',
          mensagem: 'Informe um ID de colaborador válido.',
        })
      }

      const equipe = await prisma.equipe.findUnique({
        where: { id: equipeId },
      })

      if (!equipe) {
        return reply.status(404).send({
          erro: 'Equipe não encontrada',
          mensagem: 'A equipe informada não existe.',
        })
      }

      const colaborador = await prisma.colaborador.findUnique({
        where: { id: colaboradorId },
      })

      if (!colaborador) {
        return reply.status(404).send({
          erro: 'Colaborador não encontrado',
          mensagem: 'O colaborador informado não existe.',
        })
      }

      const vinculoExistente = await prisma.membroEquipe.findUnique({
        where: {
          equipeId_colaboradorId: {
            equipeId,
            colaboradorId,
          },
        },
      })

      if (vinculoExistente) {
        return reply.status(409).send({
          erro: 'Vínculo existente',
          mensagem: 'Esse colaborador já pertence à equipe.',
        })
      }

      const membro = await prisma.membroEquipe.create({
        data: {
          equipeId,
          colaboradorId,
        },
        include: {
          colaborador: true,
          equipe: true,
        },
      })

      return reply.status(201).send(membro)
    } catch (error) {
      app.log.error(error, 'Erro ao adicionar membro')

      return reply.status(500).send({
        erro: 'Erro ao adicionar membro',
        mensagem: 'Não foi possível adicionar o colaborador à equipe.',
      })
    }
  })

  // Remover colaborador da equipe
  app.delete<{
    Params: {
      id: string
      colaboradorId: string
    }
  }>(
    '/equipes/:id/membros/:colaboradorId',
    async (request, reply) => {
      try {
        const equipeId = validarId(request.params.id)
        const colaboradorId = validarId(request.params.colaboradorId)

        if (!equipeId || !colaboradorId) {
          return reply.status(400).send({
            erro: 'ID inválido',
            mensagem: 'Informe IDs numéricos válidos.',
          })
        }

        const vinculo = await prisma.membroEquipe.findUnique({
          where: {
            equipeId_colaboradorId: {
              equipeId,
              colaboradorId,
            },
          },
        })

        if (!vinculo) {
          return reply.status(404).send({
            erro: 'Vínculo não encontrado',
            mensagem: 'Esse colaborador não pertence à equipe informada.',
          })
        }

        await prisma.membroEquipe.delete({
          where: {
            equipeId_colaboradorId: {
              equipeId,
              colaboradorId,
            },
          },
        })

        return reply.status(200).send({
          mensagem: 'Colaborador removido da equipe com sucesso.',
        })
      } catch (error) {
        app.log.error(error, 'Erro ao remover membro')

        return reply.status(500).send({
          erro: 'Erro ao remover membro',
          mensagem: 'Não foi possível remover o colaborador da equipe.',
        })
      }
    },
  )
}
