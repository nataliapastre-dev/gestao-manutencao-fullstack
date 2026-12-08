import { useCallback, useEffect, useMemo, useState } from 'react'

 

import './Estrutura.css'

 

type Colaborador = {

 

  id: number

 

  nome: string

 

  cargo?: string | null

 

  nivel?: string | null

 

  email?: string | null

 

  setor?: string | null

 

  status?: string | null

 

  gestorId?: number | null

 

}

 

type MembroEquipe = {

 

  colaboradorId: number

 

  colaborador?: Colaborador

 

}

 

type Equipe = {

 

  id: number

 

  nome: string

 

  descricao?: string | null

 

  status?: string

 

  coordenadorId?: number | null

 

  supervisorId?: number | null

 

  membros: MembroEquipe[]

 

}

 

type RespostaLista<T> = {

 

  dados?: T[]

 

  data?: T[]

 

  paginacao?: {

 

    totalPaginas?: number

 

    total?: number

 

  }

 

}

 

type FormularioColaborador = {

 

  nome: string

 

  cargo: string

 

  nivel: string

 

  email: string

 

  setor: string

 

}

 

const API_URL = (

 

  (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://gestao-manutencao-fullstack.onrender.com'

 

).replace(/\/$/, '')

 

const API_COLABORADORES = `${API_URL}/colaboradores`

 

const API_EQUIPES = `${API_URL}/equipes`

 

const LIMITE_POR_PAGINA = 100

 

const CHAVE_NOMES_EQUIPES = 'gestao-manutencao:nomes-equipes'

 

const FORMULARIO_VAZIO: FormularioColaborador = {

 

  nome: '',

 

  cargo: '',

 

  nivel: '',

 

  email: '',

 

  setor: '',

 

}

 

function normalizar(valor?: string | null): string {

 

  return (valor ?? '').trim().toLocaleLowerCase('pt-BR')

 

}

 

function cargoNormalizado(pessoa: Colaborador): string {

 

  return `${normalizar(pessoa.cargo)} ${normalizar(pessoa.nivel)}`

 

}

 

function ehCoordenador(pessoa: Colaborador): boolean {

 

  return cargoNormalizado(pessoa).includes('coordenador')

 

}

 

function ehSupervisor(pessoa: Colaborador): boolean {

 

  return cargoNormalizado(pessoa).includes('supervisor')

 

}

 

function ehGestor(pessoa: Colaborador): boolean {

 

  const cargo = cargoNormalizado(pessoa)

 

  return (

 

    cargo.includes('coordenador') ||

 

    cargo.includes('supervisor') ||

 

    cargo.includes('gerente') ||

 

    cargo.includes('admin/master') ||

 

    cargo.includes('admin / master')

 

  )

 

}

 

function estaAtivo(pessoa: Colaborador): boolean {

 

  const status = normalizar(pessoa.status)

 

  return !status || status === 'ativo'

 

}

 

function extrairRegistros<T>(resposta: unknown): T[] {

 

  if (Array.isArray(resposta)) return resposta as T[]

 

  if (resposta && typeof resposta === 'object') {

 

    const payload = resposta as RespostaLista<T>

 

    if (Array.isArray(payload.dados)) return payload.dados

 

    if (Array.isArray(payload.data)) return payload.data

 

  }

 

  return []

 

}

 

async function lerJson(resposta: Response): Promise<unknown> {

 

  return resposta.json().catch(() => null)

 

}

 

function mensagemApi(dados: unknown, padrao: string): string {

 

  if (dados && typeof dados === 'object') {

 

    const objeto = dados as Record<string, unknown>

 

    for (const chave of ['mensagem', 'message', 'error']) {

 

      if (typeof objeto[chave] === 'string') {

 

        return objeto[chave] as string

 

      }

 

    }

 

  }

 

  return padrao

 

}

 

async function requisicao(

 

  url: string,

 

  metodo = 'GET',

 

  corpo?: unknown,

 

): Promise<unknown> {

 

  const resposta = await fetch(url, {

 

    method: metodo,

 

    cache: 'no-store',

 

    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,

 

    body: corpo ? JSON.stringify(corpo) : undefined,

 

  })

 

  const dados = await lerJson(resposta)

 

  if (!resposta.ok) {

 

    throw new Error(

 

      mensagemApi(dados, `Erro na requisiÃ§Ã£o (HTTP ${resposta.status}).`),

 

    )

 

  }

 

  return dados

 

}

 

async function buscarTodosColaboradores(): Promise<Colaborador[]> {

 

  const registros: Colaborador[] = []

 

  let pagina = 1

 

  let totalPaginas = 1

 

  do {

 

    const dados = await requisicao(

 

      `${API_COLABORADORES}?pagina=${pagina}&limite=${LIMITE_POR_PAGINA}`,

 

    )

 

    if (Array.isArray(dados)) {

 

      registros.push(...(dados as Colaborador[]))

 

      totalPaginas = pagina

 

    } else if (dados && typeof dados === 'object') {

 

      const payload = dados as RespostaLista<Colaborador>

 

      const itens = extrairRegistros<Colaborador>(payload)

 

      registros.push(...itens)

 

      if (typeof payload.paginacao?.totalPaginas === 'number') {

 

        totalPaginas = Math.max(1, payload.paginacao.totalPaginas)

 

      } else if (typeof payload.paginacao?.total === 'number') {

 

        totalPaginas = Math.max(

 

          1,

 

          Math.ceil(payload.paginacao.total / LIMITE_POR_PAGINA),

 

        )

 

      } else {

 

        totalPaginas = itens.length < LIMITE_POR_PAGINA ? pagina : pagina + 1

 

      }

 

    } else {

 

      totalPaginas = pagina

 

    }

 

    pagina += 1

 

  } while (pagina <= totalPaginas)

 

  const unicos = new Map<number, Colaborador>()

 

  for (const pessoa of registros) {

 

    const id = Number(pessoa.id)

 

    if (Number.isFinite(id) && id > 0) {

 

      unicos.set(id, { ...pessoa, id })

 

    }

 

  }

 

  return [...unicos.values()]

 

}

 

function lerNomesEquipes(): Record<string, string> {

 

  try {

 

    const salvo = localStorage.getItem(CHAVE_NOMES_EQUIPES)

 

    return salvo ? (JSON.parse(salvo) as Record<string, string>) : {}

 

  } catch {

 

    return {}

 

  }

 

}

 

function formularioDoColaborador(pessoa: Colaborador): FormularioColaborador {

 

  return {

 

    nome: pessoa.nome ?? '',

 

    cargo: pessoa.cargo ?? '',

 

    nivel: pessoa.nivel ?? '',

 

    email: pessoa.email ?? '',

 

    setor: pessoa.setor ?? '',

 

  }

 

}

 

export default function Estrutura() {

 

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

 

  const [equipes, setEquipes] = useState<Equipe[]>([])

 

  const [nomesAntigos, setNomesAntigos] = useState<Record<string, string>>({})

 

  const [coordenadorSelecionado, setCoordenadorSelecionado] = useState('')

 

  const [supervisorSelecionado, setSupervisorSelecionado] = useState('')

 

  const [busca, setBusca] = useState('')

 

  const [buscaGeral, setBuscaGeral] = useState('')

 

  const [colaboradorParaVincular, setColaboradorParaVincular] = useState('')

 

  const [nomeEquipeEdicao, setNomeEquipeEdicao] = useState('')

 

  const [carregando, setCarregando] = useState(true)

 

  const [salvando, setSalvando] = useState(false)

 

  const [erro, setErro] = useState('')

 

  const [mensagem, setMensagem] = useState('')

 

  const [confirmacao, setConfirmacao] = useState<number | null>(null)

 

  const [colaboradorEmEdicao, setColaboradorEmEdicao] = useState<number | null>(null)

 

  const [formulario, setFormulario] = useState<FormularioColaborador>(FORMULARIO_VAZIO)

 

  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState<number | null>(null)

 

  const carregar = useCallback(async () => {

 

    setCarregando(true)

 

    setErro('')

 

    try {

 

      const [lista, equipesSalvas] = await Promise.all([

 

        buscarTodosColaboradores(),

 

        requisicao(API_EQUIPES),

 

      ])

 

      // MantÃ©m os inativos fora da estrutura operacional, mas nÃ£o os exclui do banco.

 

      setColaboradores(lista.filter(estaAtivo))

 

      setEquipes(extrairRegistros<Equipe>(equipesSalvas))

 

      setNomesAntigos(lerNomesEquipes())

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel carregar a estrutura.',

 

      )

 

    } finally {

 

      setCarregando(false)

 

    }

 

  }, [])

 

  useEffect(() => {

 

    void carregar()

 

  }, [carregar])

 

  const coordenadores = useMemo(

 

    () => colaboradores.filter(ehCoordenador),

 

    [colaboradores],

 

  )

 

  const supervisores = useMemo(

 

    () => colaboradores.filter(ehSupervisor),

 

    [colaboradores],

 

  )

 

  // Considera tambÃ©m os vÃ­nculos registrados na tabela de membros das equipes.

 

  // Assim, uma pessoa que jÃ¡ estÃ¡ em uma equipe nÃ£o aparece indevidamente como pendente

 

  // apenas porque o campo gestorId ainda nÃ£o foi sincronizado.

 

  const idsVinculadosEmEquipes = useMemo(() => {

 

    const ids = new Set<number>()

 

    equipes.forEach((equipe) => {

 

      equipe.membros?.forEach((membro) => {

 

        const id = Number(membro.colaboradorId)

 

        if (Number.isFinite(id) && id > 0) ids.add(id)

 

      })

 

    })

 

    return ids

 

  }, [equipes])

 

  const pessoasSemGestor = useMemo(

 

    () =>

 

      colaboradores.filter(

 

        (pessoa) =>

 

          !ehGestor(pessoa) &&

 

          !pessoa.gestorId &&

 

          !idsVinculadosEmEquipes.has(pessoa.id),

 

      ),

 

    [colaboradores, idsVinculadosEmEquipes],

 

  )

 

  const supervisoresDoCoordenador = useMemo(() => {

 

    if (!coordenadorSelecionado) return []

 

    return supervisores.filter(

 

      (pessoa) => Number(pessoa.gestorId) === Number(coordenadorSelecionado),

 

    )

 

  }, [supervisores, coordenadorSelecionado])

 

  const equipeAtual = useMemo(

 

    () =>

 

      equipes.find(

 

        (equipe) => Number(equipe.supervisorId) === Number(supervisorSelecionado),

 

      ),

 

    [equipes, supervisorSelecionado],

 

  )

 

  const colaboradorSelecionadoParaVinculo = useMemo(

 

    () => colaboradores.find((pessoa) => pessoa.id === Number(colaboradorParaVincular)),

 

    [colaboradores, colaboradorParaVincular],

 

  )

 

  const supervisorAtualDoColaborador = useMemo(

 

    () =>

 

      colaboradores.find(

 

        (pessoa) => pessoa.id === Number(colaboradorSelecionadoParaVinculo?.gestorId),

 

      ),

 

    [colaboradores, colaboradorSelecionadoParaVinculo],

 

  )

 

  const equipeAnteriorDoColaborador = useMemo(

 

    () =>

 

      equipes.find((equipe) =>

 

        equipe.membros?.some(

 

          (membro) =>

 

            Number(membro.colaboradorId) === colaboradorSelecionadoParaVinculo?.id &&

 

            equipe.id !== equipeAtual?.id,

 

        ),

 

      ),

 

    [equipes, colaboradorSelecionadoParaVinculo, equipeAtual],

 

  )

 

  const idsMembrosEquipe = useMemo(() => {

 

    if (!supervisorSelecionado) return new Set<number>()

 

    const ids = new Set<number>()

 

    colaboradores.forEach((pessoa) => {

 

      if (

 

        !ehGestor(pessoa) &&

 

        Number(pessoa.gestorId) === Number(supervisorSelecionado)

 

      ) {

 

        ids.add(pessoa.id)

 

      }

 

    })

 

    equipeAtual?.membros?.forEach((membro) => {

 

      ids.add(Number(membro.colaboradorId))

 

    })

 

    return ids

 

  }, [colaboradores, equipeAtual, supervisorSelecionado])

 

  const equipeDoSupervisor = useMemo(

 

    () => colaboradores.filter((pessoa) => idsMembrosEquipe.has(pessoa.id)),

 

    [colaboradores, idsMembrosEquipe],

 

  )

 

  const equipeFiltrada = useMemo(() => {

 

    const termo = normalizar(busca)

 

    if (!termo) return equipeDoSupervisor

 

    return equipeDoSupervisor.filter((pessoa) =>

 

      [pessoa.nome, pessoa.cargo ?? '', pessoa.setor ?? ''].some((valor) =>

 

        normalizar(valor).includes(termo),

 

      ),

 

    )

 

  }, [equipeDoSupervisor, busca])

 

  const colaboradoresFiltrados = useMemo(() => {

 

    const termo = normalizar(buscaGeral)

 

    if (!termo) return colaboradores

 

    return colaboradores.filter((pessoa) =>

 

      [pessoa.nome, pessoa.cargo ?? '', pessoa.setor ?? '', pessoa.email ?? ''].some(

 

        (valor) => normalizar(valor).includes(termo),

 

      ),

 

    )

 

  }, [colaboradores, buscaGeral])

 

  // Conta colaboradores vinculados sem duplicar quem aparece simultaneamente

 

  // em gestorId e na relaÃ§Ã£o de membros da equipe. Coordenadores e supervisores

 

  // nÃ£o entram nessa mÃ©trica.

 

  const totalVinculados = useMemo(

 

    () =>

 

      colaboradores.filter(

 

        (pessoa) =>

 

          !ehGestor(pessoa) &&

 

          (Boolean(pessoa.gestorId) || idsVinculadosEmEquipes.has(pessoa.id)),

 

      ).length,

 

    [colaboradores, idsVinculadosEmEquipes],

 

  )

 

  function iniciarEdicao(pessoa: Colaborador) {

 

    setColaboradorEmEdicao(pessoa.id)

 

    setFormulario(formularioDoColaborador(pessoa))

 

    setErro('')

 

    setMensagem('')

 

  }

 

  function cancelarEdicao() {

 

    setColaboradorEmEdicao(null)

 

    setFormulario(FORMULARIO_VAZIO)

 

  }

 

  async function salvarEdicaoColaborador(colaboradorId: number) {

 

    if (!formulario.nome.trim()) {

 

      setErro('O nome do colaborador Ã© obrigatÃ³rio.')

 

      return

 

    }

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'PATCH', {

 

        nome: formulario.nome.trim(),

 

        cargo: formulario.cargo.trim(),

 

        nivel: formulario.nivel.trim() || null,

 

        email: formulario.email.trim() || null,

 

        setor: formulario.setor.trim(),

 

      })

 

      setMensagem('Dados do colaborador atualizados com sucesso.')

 

      cancelarEdicao()

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel atualizar os dados do colaborador.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function inativarColaborador(colaboradorId: number) {

 

    const pessoa = colaboradores.find((item) => item.id === colaboradorId)

 

    if (!pessoa) return

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      // A rota especÃ­fica de status mantÃ©m o histÃ³rico do cadastro.

 

      await requisicao(

 

        `${API_COLABORADORES}/${colaboradorId}/status`,

 

        'PATCH',

 

        { status: 'Inativo' },

 

      )

 

      setMensagem(`${pessoa.nome} foi inativado(a). O cadastro permanece no banco de dados.`)

 

      setConfirmacaoExclusao(null)

 

      cancelarEdicao()

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel inativar o colaborador.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function excluirColaborador(colaboradorId: number) {

 

    const pessoa = colaboradores.find((item) => item.id === colaboradorId)

 

    if (!pessoa) return

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'DELETE')

 

      setMensagem(`${pessoa.nome} foi excluÃ­do(a) do cadastro.`)

 

      setConfirmacaoExclusao(null)

 

      cancelarEdicao()

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? `${falha.message} Se houver subordinados ou vÃ­nculos, inative o cadastro em vez de excluÃ­-lo.`

 

          : 'NÃ£o foi possÃ­vel excluir o colaborador. Verifique se existem subordinados ou vÃ­nculos.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function atualizarGestor(

 

    colaboradorId: number,

 

    gestorId: number | null,

 

  ) {

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'PATCH', {

 

        gestorId,

 

      })

 

      const pessoa = colaboradores.find((item) => item.id === colaboradorId)

 

      if (pessoa && ehSupervisor(pessoa)) {

 

        const equipe = equipes.find(

 

          (item) => Number(item.supervisorId) === colaboradorId,

 

        )

 

        if (equipe) {

 

          await requisicao(`${API_EQUIPES}/${equipe.id}`, 'PUT', {

 

            coordenadorId: gestorId,

 

          })

 

        }

 

      }

 

      setMensagem('Estrutura atualizada com sucesso.')

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'Erro ao atualizar o vÃ­nculo.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

      setConfirmacao(null)

 

    }

 

  }

 

  async function salvarNomeEquipe() {

 

    if (!supervisorSelecionado) return

 

    const nome = nomeEquipeEdicao.trim()

 

    if (!nome) {

 

      setErro('Informe um nome para a equipe.')

 

      return

 

    }

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      const supervisorId = Number(supervisorSelecionado)

 

      const supervisor = colaboradores.find((pessoa) => pessoa.id === supervisorId)

 

      if (!supervisor) {

 

        throw new Error('Supervisor nÃ£o encontrado.')

 

      }

 

      const dadosEquipe = {

 

        nome,

 

        status: 'Ativa',

 

        supervisorId,

 

        coordenadorId: supervisor.gestorId ?? null,

 

      }

 

      if (equipeAtual) {

 

        await requisicao(

 

          `${API_EQUIPES}/${equipeAtual.id}`,

 

          'PUT',

 

          dadosEquipe,

 

        )

 

      } else {

 

        await requisicao(API_EQUIPES, 'POST', dadosEquipe)

 

      }

 

      setMensagem('Nome da equipe salvo no banco de dados.')

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel salvar a equipe.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function garantirEquipe(): Promise<Equipe> {

 

    if (!supervisorSelecionado) {

 

      throw new Error('Selecione um supervisor.')

 

    }

 

    if (!equipeAtual) {

 

      throw new Error(

 

        'Antes de adicionar colaboradores, informe o nome da equipe e clique em "Salvar nome".',

 

      )

 

    }

 

    if (!equipeAtual.nome?.trim()) {

 

      throw new Error(

 

        'A equipe ainda nÃ£o possui um nome cadastrado. Informe e salve o nome antes de adicionar colaboradores.',

 

      )

 

    }

 

    return equipeAtual

 

  }

 

  async function confirmarVinculacaoColaborador() {

 

    if (!supervisorSelecionado || !colaboradorSelecionadoParaVinculo) return

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    const colaboradorId = colaboradorSelecionadoParaVinculo.id

 

    const supervisorId = Number(supervisorSelecionado)

 

    const equipeAnterior = equipes.filter(

 

      (equipe) =>

 

        equipe.id !== equipeAtual?.id &&

 

        equipe.membros?.some(

 

          (membro) => Number(membro.colaboradorId) === colaboradorId,

 

        ),

 

    )

 

    const gestorAnteriorId = colaboradorSelecionadoParaVinculo.gestorId ?? null

 

    const equipesRemovidas: Equipe[] = []

 

    try {

 

      const equipeDestino = await garantirEquipe()

 

      const jaEstaNaEquipeDestino = equipeDestino.membros?.some(

 

        (membro) => Number(membro.colaboradorId) === colaboradorId,

 

      )

 

      // Remove os vÃ­nculos antigos antes de criar o novo, evitando duplicidade.

 

      for (const equipe of equipeAnterior) {

 

        await requisicao(

 

          `${API_EQUIPES}/${equipe.id}/membros/${colaboradorId}`,

 

          'DELETE',

 

        )

 

        equipesRemovidas.push(equipe)

 

      }

 

      await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'PATCH', {

 

        gestorId: supervisorId,

 

      })

 

      if (!jaEstaNaEquipeDestino) {

 

        await requisicao(`${API_EQUIPES}/${equipeDestino.id}/membros`, 'POST', {

 

          colaboradorId,

 

        })

 

      }

 

      setColaboradorParaVincular('')

 

      setMensagem(

 

        (gestorAnteriorId && gestorAnteriorId !== supervisorId) || equipeAnterior.length > 0

 

          ? `${colaboradorSelecionadoParaVinculo.nome} foi transferido(a) para a equipe com sucesso.`

 

          : `${colaboradorSelecionadoParaVinculo.nome} foi vinculado(a) Ã  equipe com sucesso.`,

 

      )

 

      await carregar()

 

    } catch (falha) {

 

      // Se a transferÃªncia falhar, tenta restaurar os vÃ­nculos anteriores.

 

      try {

 

        for (const equipe of equipesRemovidas) {

 

          await requisicao(`${API_EQUIPES}/${equipe.id}/membros`, 'POST', {

 

            colaboradorId,

 

          })

 

        }

 

        await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'PATCH', {

 

          gestorId: gestorAnteriorId,

 

        })

 

      } catch {

 

        setErro(

 

          'A transferÃªncia nÃ£o foi concluÃ­da e a restauraÃ§Ã£o automÃ¡tica nÃ£o foi confirmada. Atualize a tela e confira os vÃ­nculos antes de tentar novamente.',

 

        )

 

        await carregar()

 

        setSalvando(false)

 

        return

 

      }

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel vincular o colaborador Ã  equipe.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function removerColaborador(colaboradorId: number) {

 

    if (!supervisorSelecionado) return

 

    setErro('')

 

    setMensagem('')

 

    setSalvando(true)

 

    try {

 

      const equipe = equipeAtual

 

      const possuiVinculoNaTabela = equipe?.membros?.some(

 

        (membro) => Number(membro.colaboradorId) === colaboradorId,

 

      )

 

      if (equipe && possuiVinculoNaTabela) {

 

        await requisicao(

 

          `${API_EQUIPES}/${equipe.id}/membros/${colaboradorId}`,

 

          'DELETE',

 

        )

 

      }

 

      const pessoa = colaboradores.find((item) => item.id === colaboradorId)

 

      if (Number(pessoa?.gestorId) === Number(supervisorSelecionado)) {

 

        await requisicao(`${API_COLABORADORES}/${colaboradorId}`, 'PATCH', {

 

          gestorId: null,

 

        })

 

      }

 

      setMensagem('Colaborador removido da equipe com sucesso.')

 

      await carregar()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel remover o colaborador.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

      setConfirmacao(null)

 

    }

 

  }

 

  function selecionarSupervisor(id: string) {

 

    setSupervisorSelecionado(id)

 

    setBusca('')

 

    setColaboradorParaVincular('')

 

    const equipe = equipes.find(

 

      (item) => Number(item.supervisorId) === Number(id),

 

    )

 

    setNomeEquipeEdicao(

 

      equipe?.nome || (id ? nomesAntigos[id] ?? '' : ''),

 

    )

 

  }

 

  useEffect(() => {

 

    if (!supervisorSelecionado) {

 

      setNomeEquipeEdicao('')

 

      return

 

    }

 

    const equipe = equipes.find(

 

      (item) => Number(item.supervisorId) === Number(supervisorSelecionado),

 

    )

 

    setNomeEquipeEdicao(

 

      equipe?.nome || nomesAntigos[supervisorSelecionado] || '',

 

    )

 

  }, [supervisorSelecionado, equipes, nomesAntigos])

 

  return (

 

    <main className="estrutura-page">

 

      <header className="estrutura-heading">

 

        <div>

 

          <span className="estrutura-eyebrow">ORGANIZAÃ‡ÃƒO</span>

 

          <h1>Estrutura organizacional</h1>

 

          <p>Visualize a hierarquia, organize as equipes e confirme os vÃ­nculos dos colaboradores.</p>

 

        </div>

 

        <div className="estrutura-heading-actions">

 

          <button

 

            type="button"

 

            className="estrutura-button-secondary"

 

            onClick={() => void carregar()}

 

            disabled={carregando || salvando}

 

          >

 

            {carregando ? 'Atualizando...' : 'â†» Atualizar'}

 

          </button>

 

        </div>

 

      </header>

 

      {erro && (

 

        <div className="estrutura-alerta erro" role="alert">

 

          {erro}

 

        </div>

 

      )}

 

      {mensagem && (

 

        <div className="estrutura-alerta sucesso" role="status">

 

          {mensagem}

 

        </div>

 

      )}

 

      <section className="estrutura-summary">

 

        <article>

 

          <span>Coordenadores</span>

 

          <strong>{coordenadores.length}</strong>

 

        </article>

 

        <article>

 

          <span>Supervisores</span>

 

          <strong>{supervisores.length}</strong>

 

        </article>

 

        <article>

 

          <span>Colaboradores ativos</span>

 

          <strong>{colaboradores.filter((p) => !ehGestor(p)).length}</strong>

 

        </article>

 

        <article>

 

          <span>VÃ­nculos cadastrados</span>

 

          <strong>{totalVinculados}</strong>

 

        </article>

 

      </section>

 

      {carregando ? (

 

        <div className="estrutura-loading">

 

          Carregando estrutura organizacional...

 

        </div>

 

      ) : (

 

        <>

 

          <section className="estrutura-container">

 

            <div className="estrutura-section-heading">

 

              <div>

 

                <h2>Coordenadores e supervisores</h2>

 

                <p>

 

                  Selecione um coordenador para visualizar e vincular seus

 

                  supervisores.

 

                </p>

 

              </div>

 

              <label className="estrutura-select-field">

 

                Coordenador

 

                <select

 

                  value={coordenadorSelecionado}

 

                  onChange={(e) => setCoordenadorSelecionado(e.target.value)}

 

                >

 

                  <option value="">Selecione um coordenador</option>

 

                  {coordenadores.map((pessoa) => (

 

                    <option key={pessoa.id} value={pessoa.id}>

 

                      {pessoa.nome} â€” {pessoa.cargo}

 

                    </option>

 

                  ))}

 

                </select>

 

              </label>

 

            </div>

 

            {coordenadorSelecionado ? (

 

              <div className="estrutura-level">

 

                <div className="estrutura-level-title">

 

                  <h3>Supervisores vinculados</h3>

 

                  <span>{supervisoresDoCoordenador.length} supervisor(es)</span>

 

                </div>

 

                <div className="estrutura-assignment">

 

                  <label>

 

                    Adicionar supervisor

 

                    <select

 

                      value=""

 

                      onChange={(e) => {

 

                        if (e.target.value) {

 

                          void atualizarGestor(

 

                            Number(e.target.value),

 

                            Number(coordenadorSelecionado),

 

                          )

 

                        }

 

                      }}

 

                      disabled={salvando}

 

                    >

 

                      <option value="">Selecione um supervisor disponÃ­vel</option>

 

                      {supervisores

 

                        .filter(

 

                          (pessoa) =>

 

                            Number(pessoa.gestorId) !==

 

                            Number(coordenadorSelecionado),

 

                        )

 

                        .map((pessoa) => (

 

                          <option key={pessoa.id} value={pessoa.id}>

 

                            {pessoa.nome} â€” {pessoa.cargo}

 

                          </option>

 

                        ))}

 

                    </select>

 

                  </label>

 

                </div>

 

                {supervisoresDoCoordenador.length ? (

 

                  <div className="gestores-grid">

 

                    {supervisoresDoCoordenador.map((supervisor) => (

 

                      <article className="gestor-card" key={supervisor.id}>

 

                        <div className="gestor-avatar">

 

                          {supervisor.nome.slice(0, 1).toLocaleUpperCase('pt-BR')}

 

                        </div>

 

                        <div className="gestor-info">

 

                          <strong>{supervisor.nome}</strong>

 

                          <span>{supervisor.cargo || 'Supervisor'}</span>

 

                          <small>

 

                            {

 

                              colaboradores.filter(

 

                                (p) =>

 

                                  Number(p.gestorId) === supervisor.id &&

 

                                  !ehGestor(p),

 

                              ).length

 

                            }{' '}

 

                            colaborador(es)

 

                          </small>

 

                        </div>

 

                        <button

 

                          type="button"

 

                          className="estrutura-link-button"

 

                          onClick={() =>

 

                            selecionarSupervisor(String(supervisor.id))

 

                          }

 

                        >

 

                          Ver equipe

 

                        </button>

 

                        <button

 

                          type="button"

 

                          className="estrutura-text-button"

 

                          onClick={() => void atualizarGestor(supervisor.id, null)}

 

                          disabled={salvando}

 

                        >

 

                          Desvincular

 

                        </button>

 

                      </article>

 

                    ))}

 

                  </div>

 

                ) : (

 

                  <div className="estrutura-team-placeholder">

 

                    Nenhum supervisor vinculado a este coordenador.

 

                  </div>

 

                )}

 

              </div>

 

            ) : (

 

              <div className="estrutura-team-placeholder">

 

                Selecione um coordenador para gerenciar os supervisores

 

                responsÃ¡veis.

 

              </div>

 

            )}

 

          </section>

 

          <section className="estrutura-container">

 

            <div className="estrutura-section-heading">

 

              <div>

 

                <h2>Equipes dos supervisores</h2>

 

                <p>Escolha um supervisor para montar sua equipe e definir o nome.</p>

 

              </div>

 

              <label className="estrutura-select-field">

 

                Supervisor

 

                <select

 

                  value={supervisorSelecionado}

 

                  onChange={(e) => selecionarSupervisor(e.target.value)}

 

                >

 

                  <option value="">Selecione um supervisor</option>

 

                  {supervisores.map((pessoa) => (

 

                    <option key={pessoa.id} value={pessoa.id}>

 

                      {pessoa.nome} â€” {pessoa.cargo}

 

                    </option>

 

                  ))}

 

                </select>

 

              </label>

 

            </div>

 

            {supervisorSelecionado ? (

 

              <>

 

                <div className="estrutura-team-name">

 

                  <label>

 

                    Nome da equipe

 

                    <input

 

                      value={nomeEquipeEdicao}

 

                      onChange={(e) => setNomeEquipeEdicao(e.target.value)}

 

                      placeholder="Ex.: Equipe de ManutenÃ§Ã£o"

 

                      maxLength={100}

 

                    />

 

                  </label>

 

                  <button

 

                    type="button"

 

                    className="estrutura-button-primary"

 

                    onClick={() => void salvarNomeEquipe()}

 

                    disabled={salvando}

 

                  >

 

                    {salvando ? 'Salvando...' : 'Salvar nome'}

 

                  </button>

 

                </div>

 

                <div className="estrutura-level">

 

                  <div className="estrutura-level-title">

 

                    <h3>

 

                      {equipeAtual?.nome ||

 

                        nomeEquipeEdicao ||

 

                        'Equipe do supervisor'}

 

                    </h3>

 

                    <span>{equipeDoSupervisor.length} colaborador(es)</span>

 

                  </div>

 

                  <div className="estrutura-vinculo-box">

 

                    <div className="estrutura-vinculo-heading">

 

                      <div>

 

                        <h4>Adicionar colaborador</h4>

 

                        <p>Selecione uma pessoa e revise o vÃ­nculo antes de confirmar.</p>

 

                      </div>

 

                    </div>

 

                    <div className="estrutura-vinculo-controls">

 

                      <label className="estrutura-select-field">

 

                        Colaborador

 

                        <select

 

                          value={colaboradorParaVincular}

 

                          onChange={(e) => setColaboradorParaVincular(e.target.value)}

 

                          disabled={salvando}

 

                        >

 

                          <option value="">Selecione um colaborador</option>

 

                          {colaboradores

 

                            .filter(

 

                              (pessoa) =>

 

                                !ehGestor(pessoa) &&

 

                                !idsMembrosEquipe.has(pessoa.id),

 

                            )

 

                            .map((pessoa) => {

 

                              const gestor = colaboradores.find(

 

                                (item) => item.id === Number(pessoa.gestorId),

 

                              )

 

                              const equipeAnterior = equipes.find((equipe) =>

 

                                equipe.membros?.some(

 

                                  (membro) => Number(membro.colaboradorId) === pessoa.id,

 

                                ),

 

                              )

 

                              const origem = gestor?.nome || equipeAnterior?.nome

 

                              return (

 

                                <option key={pessoa.id} value={pessoa.id}>

 

                                  {pessoa.nome}{origem ? ` â€” atualmente: ${origem}` : ''}

 

                                </option>

 

                              )

 

                            })}

 

                        </select>

 

                      </label>

 

                    </div>

 

                    {colaboradorSelecionadoParaVinculo && (

 

                      <div className="estrutura-vinculo-confirmacao" role="status">

 

                        <div className="estrutura-vinculo-resumo">

 

                          <span className="estrutura-vinculo-etiqueta">CONFIRMAÃ‡ÃƒO DE VÃNCULO</span>

 

                          <strong>{colaboradorSelecionadoParaVinculo.nome}</strong>

 

                          <p>

 

                            {supervisorAtualDoColaborador || equipeAnteriorDoColaborador

 

                              ? `VÃ­nculo atual: ${supervisorAtualDoColaborador?.nome || equipeAnteriorDoColaborador?.nome}. A pessoa serÃ¡ transferida para ${colaboradores.find((pessoa) => pessoa.id === Number(supervisorSelecionado))?.nome ?? 'o supervisor selecionado'}.`

 

                              : `SerÃ¡ vinculado(a) Ã  equipe ${equipeAtual?.nome || nomeEquipeEdicao || 'selecionada'}.`}

 

                          </p>

 

                        </div>

 

                        <div className="estrutura-vinculo-actions">

 

                          <button

 

                            type="button"

 

                            className="estrutura-button-primary"

 

                            onClick={() => void confirmarVinculacaoColaborador()}

 

                            disabled={salvando || !equipeAtual}

 

                          >

 

                            {salvando ? 'Processando...' : 'Confirmar vÃ­nculo'}

 

                          </button>

 

                          <button

 

                            type="button"

 

                            className="estrutura-button-secondary"

 

                            onClick={() => setColaboradorParaVincular('')}

 

                            disabled={salvando}

 

                          >

 

                            Cancelar

 

                          </button>

 

                        </div>

 

                        {!equipeAtual && (

 

                          <small className="estrutura-vinculo-aviso">

 

                            Salve primeiro o nome da equipe para liberar a vinculaÃ§Ã£o.

 

                          </small>

 

                        )}

 

                      </div>

 

                    )}

 

                  </div>

 

                  <input

 

                    className="estrutura-search"

 

                    type="search"

 

                    value={busca}

 

                    onChange={(e) => setBusca(e.target.value)}

 

                    placeholder="Buscar colaborador por nome, cargo ou setor..."

 

                    aria-label="Buscar colaborador na equipe"

 

                  />

 

                  {equipeFiltrada.length ? (

 

                    <div className="estrutura-team-list">

 

                      {equipeFiltrada.map((pessoa) => (

 

                        <article className="estrutura-team-person" key={pessoa.id}>

 

                          <div>

 

                            <strong>{pessoa.nome}</strong>

 

                            <small>

 

                              {[pessoa.cargo, pessoa.setor]

 

                                .filter(Boolean)

 

                                .join(' â€¢ ') ||

 

                                'Dados complementares nÃ£o informados'}

 

                            </small>

 

                          </div>

 

                          <div className="estrutura-actions">

 

                            <button

 

                              type="button"

 

                              className="estrutura-action-button"

 

                              onClick={() => iniciarEdicao(pessoa)}

 

                              disabled={salvando}

 

                            >

 

                              Editar cadastro

 

                            </button>

 

                            <button

 

                              type="button"

 

                              className="estrutura-action-button estrutura-action-danger"

 

                              onClick={() => setConfirmacao(pessoa.id)}

 

                              disabled={salvando}

 

                            >

 

                              Desvincular

 

                            </button>

 

                            <button

 

                              type="button"

 

                              className="estrutura-action-button estrutura-action-muted"

 

                              onClick={() => setConfirmacaoExclusao(pessoa.id)}

 

                              disabled={salvando}

 

                            >

 

                              Mais aÃ§Ãµes

 

                            </button>

 

                          </div>

 

                          {confirmacao === pessoa.id && (

 

                            <div className="estrutura-confirm">

 

                              <span>Deseja retirar {pessoa.nome} desta equipe?</span>

 

                              <button

 

                                type="button"

 

                                onClick={() => void removerColaborador(pessoa.id)}

 

                                disabled={salvando}

 

                              >

 

                                Confirmar

 

                              </button>

 

                              <button

 

                                type="button"

 

                                onClick={() => setConfirmacao(null)}

 

                              >

 

                                Cancelar

 

                              </button>

 

                            </div>

 

                          )}

 

                          {confirmacaoExclusao === pessoa.id && (

 

                            <div className="estrutura-confirm">

 

                              <span>

 

                                Para preservar o histÃ³rico, prefira inativar. A exclusÃ£o Ã© permanente e pode ser bloqueada se houver subordinados.

 

                              </span>

 

                              <button

 

                                type="button"

 

                                onClick={() => void inativarColaborador(pessoa.id)}

 

                                disabled={salvando}

 

                              >

 

                                Confirmar inativaÃ§Ã£o

 

                              </button>

 

                              <button

 

                                type="button"

 

                                onClick={() => void excluirColaborador(pessoa.id)}

 

                                disabled={salvando}

 

                              >

 

                                Excluir definitivamente

 

                              </button>

 

                              <button

 

                                type="button"

 

                                onClick={() => setConfirmacaoExclusao(null)}

 

                              >

 

                                Cancelar

 

                              </button>

 

                            </div>

 

                          )}

 

                          {colaboradorEmEdicao === pessoa.id && (

 

                            <div className="estrutura-confirm estrutura-edicao">

 

                              <strong>Editar cadastro</strong>

 

                              <label>

 

                                Nome

 

                                <input

 

                                  value={formulario.nome}

 

                                  onChange={(e) =>

 

                                    setFormulario((atual) => ({ ...atual, nome: e.target.value }))

 

                                  }

 

                                />

 

                              </label>

 

                              <label>

 

                                Cargo

 

                                <input

 

                                  value={formulario.cargo}

 

                                  onChange={(e) =>

 

                                    setFormulario((atual) => ({ ...atual, cargo: e.target.value }))

 

                                  }

 

                                />

 

                              </label>

 

                              <label>

 

                                NÃ­vel

 

                                <input

 

                                  value={formulario.nivel}

 

                                  onChange={(e) =>

 

                                    setFormulario((atual) => ({ ...atual, nivel: e.target.value }))

 

                                  }

 

                                />

 

                              </label>

 

                              <label>

 

                                E-mail

 

                                <input

 

                                  type="email"

 

                                  value={formulario.email}

 

                                  onChange={(e) =>

 

                                    setFormulario((atual) => ({ ...atual, email: e.target.value }))

 

                                  }

 

                                />

 

                              </label>

 

                              <label>

 

                                Setor

 

                                <input

 

                                  value={formulario.setor}

 

                                  onChange={(e) =>

 

                                    setFormulario((atual) => ({ ...atual, setor: e.target.value }))

 

                                  }

 

                                />

 

                              </label>

 

                              <div className="estrutura-edicao-actions">

 

                                <button

 

                                  type="button"

 

                                  onClick={() => void salvarEdicaoColaborador(pessoa.id)}

 

                                  disabled={salvando}

 

                                >

 

                                  {salvando ? 'Salvando...' : 'Salvar alteraÃ§Ãµes'}

 

                                </button>

 

                                <button type="button" onClick={cancelarEdicao} disabled={salvando}>

 

                                  Cancelar

 

                                </button>

 

                              </div>

 

                            </div>

 

                          )}

 

                        </article>

 

                      ))}

 

                    </div>

 

                  ) : (

 

                    <div className="estrutura-team-placeholder">

 

                      {equipeDoSupervisor.length

 

                        ? 'Nenhum colaborador corresponde Ã  busca.'

 

                        : 'Esta equipe ainda nÃ£o possui colaboradores vinculados.'}

 

                    </div>

 

                  )}

 

                </div>

 

              </>

 

            ) : (

 

              <div className="estrutura-team-placeholder">

 

                Selecione um supervisor para visualizar e organizar os

 

                colaboradores da equipe.

 

              </div>

 

            )}

 

          </section>

 

          <section className="estrutura-container">

 

            <div className="estrutura-section-heading">

 

              <div>

 

                <h2>Colaboradores sem equipe</h2>

 

                <p>

 

                  Pessoas ativas que ainda precisam ser vinculadas a um supervisor.

 

                </p>

 

              </div>

 

              <strong>{pessoasSemGestor.length}</strong>

 

            </div>

 

            {pessoasSemGestor.length ? (

 

              <div className="estrutura-pendentes-list">

 

                {pessoasSemGestor.map((pessoa) => (

 

                  <div className="estrutura-pendente-item" key={pessoa.id}>

 

                    <div>

 

                      <strong>{pessoa.nome}</strong>

 

                      <small>

 

                        {[pessoa.cargo, pessoa.setor]

 

                          .filter(Boolean)

 

                          .join(' â€¢ ') || 'Dados complementares nÃ£o informados'}

 

                      </small>

 

                    </div>

 

                    <span>Sem vÃ­nculo</span>

 

                  </div>

 

                ))}

 

              </div>

 

            ) : (

 

              <div className="estrutura-team-placeholder">

 

                Todos os colaboradores ativos estÃ£o vinculados.

 

              </div>

 

            )}

 

          </section>

 

          <section className="estrutura-container">

 

            <div className="estrutura-section-heading">

 

              <div>

 

                <h2>Gerenciar colaboradores ativos</h2>

 

                <p>Pesquise qualquer cadastro ativo para editar, inativar ou excluir.</p>

 

              </div>

 

              <strong>{colaboradoresFiltrados.length}</strong>

 

            </div>

 

            <input

 

              className="estrutura-search"

 

              type="search"

 

              value={buscaGeral}

 

              onChange={(e) => setBuscaGeral(e.target.value)}

 

              placeholder="Buscar por nome, cargo, setor ou e-mail..."

 

              aria-label="Buscar colaboradores ativos"

 

            />

 

            <div className="estrutura-pendentes-list">

 

              {colaboradoresFiltrados.map((pessoa) => (

 

                <div className="estrutura-pendente-item" key={pessoa.id}>

 

                  <div>

 

                    <strong>{pessoa.nome}</strong>

 

                    <small>{[pessoa.cargo, pessoa.setor, pessoa.email].filter(Boolean).join(' â€¢ ')}</small>

 

                  </div>

 

                  <div className="estrutura-actions">

 

                    <button type="button" className="estrutura-action-button" onClick={() => iniciarEdicao(pessoa)} disabled={salvando}>Editar cadastro</button>

 

                    <button type="button" className="estrutura-action-button estrutura-action-muted" onClick={() => setConfirmacaoExclusao(pessoa.id)} disabled={salvando}>Mais aÃ§Ãµes</button>

 

                  </div>

 

                  {confirmacaoExclusao === pessoa.id && (

 

                    <div className="estrutura-confirm">

 

                      <span>Prefira inativar para preservar o histÃ³rico. A exclusÃ£o pode ser bloqueada se houver subordinados.</span>

 

                      <button type="button" onClick={() => void inativarColaborador(pessoa.id)} disabled={salvando}>Inativar</button>

 

                      <button type="button" onClick={() => void excluirColaborador(pessoa.id)} disabled={salvando}>Excluir definitivamente</button>

 

                      <button type="button" onClick={() => setConfirmacaoExclusao(null)}>Cancelar</button>

 

                    </div>

 

                  )}

 

                  {colaboradorEmEdicao === pessoa.id && (

 

                    <div className="estrutura-confirm estrutura-edicao">

 

                      <strong>Editar cadastro de {pessoa.nome}</strong>

 

                      <label>Nome<input value={formulario.nome} onChange={(e) => setFormulario((atual) => ({ ...atual, nome: e.target.value }))} /></label>

 

                      <label>Cargo<input value={formulario.cargo} onChange={(e) => setFormulario((atual) => ({ ...atual, cargo: e.target.value }))} /></label>

 

                      <label>NÃ­vel<input value={formulario.nivel} onChange={(e) => setFormulario((atual) => ({ ...atual, nivel: e.target.value }))} /></label>

 

                      <label>E-mail<input type="email" value={formulario.email} onChange={(e) => setFormulario((atual) => ({ ...atual, email: e.target.value }))} /></label>

 

                      <label>Setor<input value={formulario.setor} onChange={(e) => setFormulario((atual) => ({ ...atual, setor: e.target.value }))} /></label>

 

                      <div className="estrutura-edicao-actions">

 

                        <button type="button" onClick={() => void salvarEdicaoColaborador(pessoa.id)} disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alteraÃ§Ãµes'}</button>

 

                        <button type="button" onClick={cancelarEdicao} disabled={salvando}>Cancelar</button>

 

                      </div>

 

                    </div>

 

                  )}

 

                </div>

 

              ))}

 

              {!colaboradoresFiltrados.length && (

 

                <div className="estrutura-team-placeholder">Nenhum colaborador encontrado para essa busca.</div>

 

              )}

 

            </div>

 

          </section>

 

        </>

 

      )}

 

    </main>

 

  )

 

}