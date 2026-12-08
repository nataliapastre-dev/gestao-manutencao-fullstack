import {

 

  useCallback,

 

  useEffect,

 

  useMemo,

 

  useState,

 

  type FormEvent,

 

  type ChangeEvent,

 

} from 'react'

 

import './CiclosAvaliacao.css'

 

type ModeloAvaliacao = {

 

  id: number

 

  nome: string

 

  tipo?: string | null

 

  ativo: boolean

 

}

 

type Colaborador = {

 

  id: number

 

  nome: string

 

  cargo?: string | null

 

  nivel?: string | null

 

  setor?: string | null

 

  status?: string | null

 

  gestorId?: number | null

 

}

 

type CicloAvaliacao = {

 

  id: number

 

  nome: string

 

  descricao?: string | null

 

  dataInicio: string

 

  dataFim: string

 

  status: string

 

  modeloId?: number | null

 

  modelo?: {

 

    id: number

 

    nome: string

 

    descricao?: string | null

 

    ativo?: boolean

 

  } | null

 

  avaliacoes?: Array<{

 

    id?: number

 

    colaboradorId: number

 

    avaliadorId?: number | null

 

    colaborador?: { id: number; nome?: string; gestorId?: number | null } | null

 

    avaliador?: { id: number; nome?: string; cargo?: string | null } | null

 

  }>

 

  _count?: {

 

    participantes?: number

 

    avaliacoes?: number

 

  }

 

}

 

type Equipe = {

 

  id: number

 

  nome: string

 

  supervisorId?: number | null

 

  coordenadorId?: number | null

 

  membros?: Array<{ colaboradorId: number; colaborador?: Colaborador }>

 

}

 

type ParticipanteSelecionado = {

 

  colaboradorId: number

 

  avaliadorId: number | null

 

}

 

const API_MODELOS = 'https://gestao-manutencao-fullstack.onrender.com/modelos-avaliacao'

 

const API_COLABORADORES = 'https://gestao-manutencao-fullstack.onrender.com/colaboradores'

 

// A rota ciclos.ts validada no backend estÃ¡ registrada em /ciclos.

 

const API_CICLOS = 'https://gestao-manutencao-fullstack.onrender.com/ciclos'

 

const API_EQUIPES = 'https://gestao-manutencao-fullstack.onrender.com/equipes'

 

function extrairLista<T>(dados: unknown): T[] {

 

  if (Array.isArray(dados)) return dados as T[]

 

  if (!dados || typeof dados !== 'object') {

 

    throw new Error('O backend retornou um formato de lista nÃ£o reconhecido.')

 

  }

 

  const payload = dados as Record<string, unknown>

 

  for (const chave of ['dados', 'data', 'colaboradores', 'items', 'results']) {

 

    if (Array.isArray(payload[chave])) return payload[chave] as T[]

 

  }

 

  throw new Error('O backend retornou um formato de lista nÃ£o reconhecido.')

 

}

 

type RespostaPaginada<T> = {

 

  dados?: T[]

 

  data?: T[]

 

  colaboradores?: T[]

 

  items?: T[]

 

  results?: T[]

 

  paginacao?: { totalPaginas?: number; total?: number; pagina?: number; limite?: number }

 

  pagination?: { totalPages?: number; total?: number; page?: number; limit?: number }

 

  totalPages?: number

 

  total?: number

 

  page?: number

 

  limit?: number

 

}

 

/** Carrega a lista completa, respeitando diferentes formatos de paginaÃ§Ã£o do backend. */

 

async function buscarTodosColaboradores(): Promise<Colaborador[]> {

 

  const registros = new Map<number, Colaborador>()

 

  const limite = 100

 

  let pagina = 1

 

  let continuar = true

 

  const maxPaginas = 100

 

  while (continuar && pagina <= maxPaginas) {

 

    const parametros = new URLSearchParams({

 

      pagina: String(pagina),

 

      limite: String(limite),

 

      page: String(pagina),

 

      limit: String(limite),

 

    })

 

    const resposta = await fetch(`${API_COLABORADORES}?${parametros.toString()}`, {

 

      cache: 'no-store',

 

    })

 

    const dados: unknown = await resposta.json().catch(() => null)

 

    if (!resposta.ok) {

 

      throw new Error(mensagemDaApi(dados, 'NÃ£o foi possÃ­vel carregar os colaboradores.'))

 

    }

 

    let itens: Colaborador[] = []

 

    let totalPaginas: number | undefined

 

    let totalRegistros: number | undefined

 

    let temMais: boolean | undefined

 

    if (Array.isArray(dados)) {

 

      itens = dados as Colaborador[]

 

      // Uma resposta em array sem metadados normalmente representa a lista inteira.

 

      continuar = false

 

    } else if (dados && typeof dados === 'object') {

 

      const payload = dados as RespostaPaginada<Colaborador>

 

      itens = extrairLista<Colaborador>(dados)

 

      totalPaginas =

 

        payload.paginacao?.totalPaginas ??

 

        payload.pagination?.totalPages ??

 

        payload.totalPages

 

      totalRegistros =

 

        payload.paginacao?.total ??

 

        payload.pagination?.total ??

 

        payload.total

 

      temMais =

 

        (dados as Record<string, unknown>).hasNextPage as boolean | undefined ??

 

        (dados as Record<string, unknown>).hasMore as boolean | undefined

 

      if (totalPaginas == null && totalRegistros != null) {

 

        const limiteResposta =

 

          payload.paginacao?.limite ??

 

          payload.pagination?.limit ??

 

          payload.limit ??

 

          limite

 

        totalPaginas = Math.ceil(totalRegistros / limiteResposta)

 

      }

 

    } else {

 

      continuar = false

 

    }

 

    let novosRegistros = 0

 

    for (const pessoa of itens) {

 

      const id = Number(pessoa?.id)

 

      if (!Number.isFinite(id) || id <= 0) continue

 

      if (!registros.has(id)) novosRegistros += 1

 

      registros.set(id, {

 

        ...pessoa,

 

        id,

 

        nome: String(pessoa.nome ?? '').trim() || `Colaborador #${id}`,

 

      })

 

    }

 

    if (Array.isArray(dados)) {

 

      continuar = false

 

    } else if (totalPaginas != null) {

 

      continuar = pagina < totalPaginas

 

    } else if (temMais != null) {

 

      continuar = temMais

 

    } else {

 

      // Continua atÃ© a API devolver uma pÃ¡gina vazia ou repetida.

 

      continuar = itens.length > 0

 

    }

 

    // Evita loop se a API ignorar os parÃ¢metros e repetir a mesma pÃ¡gina.

 

    if (itens.length === 0 || novosRegistros === 0) continuar = false

 

    pagina += 1

 

  }

 

  return [...registros.values()].sort((a, b) =>

 

    a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }),

 

  )

 

}

 

function mensagemDaApi(dados: unknown, padrao: string): string {

 

  if (dados && typeof dados === 'object') {

 

    if ('mensagem' in dados && typeof dados.mensagem === 'string') {

 

      return dados.mensagem

 

    }

 

    if ('error' in dados && typeof dados.error === 'string') {

 

      return dados.error

 

    }

 

    if ('message' in dados && typeof dados.message === 'string') {

 

      return dados.message

 

    }

 

  }

 

  return padrao

 

}

 

function formatarData(data?: string | null): string {

 

  if (!data) return 'â€”'

 

  const valor = data.slice(0, 10)

 

  const [ano, mes, dia] = valor.split('-')

 

  return ano && mes && dia ? `${dia}/${mes}/${ano}` : data

 

}

 

function dataParaInput(data?: string | null): string {

 

  return data ? data.slice(0, 10) : ''

 

}

 

function ehSupervisor(colaborador: Colaborador): boolean {

 

  return /supervisor/i.test(

 

    `${colaborador.cargo ?? ''} ${colaborador.nivel ?? ''}`,

 

  )

 

}

 

function CiclosAvaliacao() {

 

  const [modelos, setModelos] = useState<ModeloAvaliacao[]>([])

 

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

 

  const [equipes, setEquipes] = useState<Equipe[]>([])

 

  const [ciclos, setCiclos] = useState<CicloAvaliacao[]>([])

 

  const [carregando, setCarregando] = useState(true)

 

  const [salvando, setSalvando] = useState(false)

  const [excluindoId, setExcluindoId] = useState<number | null>(null)

 

  const [formularioAberto, setFormularioAberto] = useState(false)

 

  const [cicloEmEdicao, setCicloEmEdicao] = useState<number | null>(null)

 

  const [erro, setErro] = useState('')

 

  const [mensagem, setMensagem] = useState('')

 

  const [busca, setBusca] = useState('')

 

  const [nome, setNome] = useState('')

 

  const [descricao, setDescricao] = useState('')

 

  const [modeloId, setModeloId] = useState('')

 

  const [dataInicio, setDataInicio] = useState('')

 

  const [dataFim, setDataFim] = useState('')

 

  const [supervisorId, setSupervisorId] = useState('')

 

  const [participantes, setParticipantes] = useState<ParticipanteSelecionado[]>([])

 

  const carregarDados = useCallback(async () => {

 

    setCarregando(true)

 

    setErro('')

 

    try {

 

      const [resModelos, resCiclos, resEquipes, listaCompletaColaboradores] =

 

        await Promise.all([

 

          fetch(API_MODELOS, { cache: 'no-store' }),

 

          fetch(API_CICLOS, { cache: 'no-store' }),

 

          fetch(API_EQUIPES, { cache: 'no-store' }),

 

          buscarTodosColaboradores(),

 

        ])

 

      const [dadosModelos, dadosCiclos, dadosEquipes] = await Promise.all([

 

        resModelos.json().catch(() => null),

 

        resCiclos.json().catch(() => null),

 

        resEquipes.json().catch(() => null),

 

      ])

 

      if (!resModelos.ok) {

 

        throw new Error(

 

          mensagemDaApi(

 

            dadosModelos,

 

            'NÃ£o foi possÃ­vel carregar os modelos de avaliaÃ§Ã£o.',

 

          ),

 

        )

 

      }

 

      if (!resCiclos.ok) {

 

        throw new Error(

 

          mensagemDaApi(

 

            dadosCiclos,

 

            'NÃ£o foi possÃ­vel carregar os ciclos de avaliaÃ§Ã£o.',

 

          ),

 

        )

 

      }

 

      if (!resEquipes.ok) {

 

        throw new Error(

 

          mensagemDaApi(

 

            dadosEquipes,

 

            'NÃ£o foi possÃ­vel carregar as equipes da Estrutura Organizacional.',

 

          ),

 

        )

 

      }

 

      // MantÃ©m todos os modelos na lista. Assim, um ciclo que jÃ¡ esteja

 

      // vinculado a um modelo inativo tambÃ©m pode ser exibido/editado.

 

      setModelos(extrairLista<ModeloAvaliacao>(dadosModelos))

 

      setColaboradores(listaCompletaColaboradores)

 

      setCiclos(extrairLista<CicloAvaliacao>(dadosCiclos))

 

      setEquipes(extrairLista<Equipe>(dadosEquipes))

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'NÃ£o foi possÃ­vel carregar os dados da tela.',

 

      )

 

    } finally {

 

      setCarregando(false)

 

    }

 

  }, [])

 

  useEffect(() => {

 

    void carregarDados()

 

  }, [carregarDados])

 

  const supervisores = useMemo(() => {

 

    const idsSupervisoresDasEquipes = new Set(

 

      equipes

 

        .map((equipe) => Number(equipe.supervisorId))

 

        .filter((id) => Number.isFinite(id) && id > 0),

 

    )

 

    return colaboradores.filter(

 

      (pessoa) => ehSupervisor(pessoa) || idsSupervisoresDasEquipes.has(pessoa.id),

 

    )

 

  }, [colaboradores, equipes])

 

  // Exibe somente os colaboradores vinculados ao supervisor selecionado.

 

  // O vÃ­nculo Ã© identificado pelo gestorId cadastrado na Estrutura Organizacional.

 

  const equipeDoSupervisor = useMemo(() => {

 

    if (!supervisorId) return []

 

    const idSupervisor = Number(supervisorId)

 

    return colaboradores.filter(

 

      (colaborador) =>

 

        colaborador.gestorId != null &&

 

        Number(colaborador.gestorId) === idSupervisor,

 

    )

 

  }, [colaboradores, supervisorId])

 

  const equipeFiltrada = useMemo(() => {

 

    const termo = busca.trim().toLocaleLowerCase('pt-BR')

 

    if (!termo) return equipeDoSupervisor

 

    return equipeDoSupervisor.filter((colaborador) =>

 

      [colaborador.nome, colaborador.cargo ?? '', colaborador.setor ?? ''].some(

 

        (valor) => valor.toLocaleLowerCase('pt-BR').includes(termo),

 

      ),

 

    )

 

  }, [equipeDoSupervisor, busca])

 

  function selecionarSupervisor(novoSupervisorId: string) {

 

    setSupervisorId(novoSupervisorId)

 

    setBusca('')

 

    // MantÃ©m somente participantes da equipe escolhida e define o supervisor

 

    // selecionado como avaliador responsÃ¡vel de todos eles.

 

    const idNovoSupervisor = novoSupervisorId ? Number(novoSupervisorId) : null

 

    const idsDaEquipe = new Set(

 

      colaboradores

 

        .filter((colaborador) =>

 

          idNovoSupervisor != null &&

 

          colaborador.gestorId != null &&

 

          Number(colaborador.gestorId) === idNovoSupervisor,

 

        )

 

        .map((colaborador) => colaborador.id),

 

    )

 

    setParticipantes((atuais) =>

 

      idNovoSupervisor == null

 

        ? []

 

        : atuais

 

            .filter((item) => idsDaEquipe.has(item.colaboradorId))

 

            .map((item) => ({ ...item, avaliadorId: idNovoSupervisor })),

 

    )

 

  }

 

  function alternarParticipante(id: number) {

 

    setParticipantes((atuais) =>

 

      atuais.some((item) => item.colaboradorId === id)

 

        ? atuais.filter((item) => item.colaboradorId !== id)

 

        : [

 

            ...atuais,

 

            {

 

              colaboradorId: id,

 

              avaliadorId: supervisorId ? Number(supervisorId) : null,

 

            },

 

          ],

 

    )

 

  }

 

  function limparFormulario() {

 

    setNome('')

 

    setDescricao('')

 

    setModeloId('')

 

    setDataInicio('')

 

    setDataFim('')

 

    setSupervisorId('')

 

    setParticipantes([])

 

    setBusca('')

 

    setCicloEmEdicao(null)

 

  }

 

  function abrirNovoCiclo() {

 

    limparFormulario()

 

    setErro('')

 

    setMensagem('')

 

    setFormularioAberto(true)

 

  }

 

  function abrirEdicao(ciclo: CicloAvaliacao) {

 

    setErro('')

 

    setMensagem('')

 

    setCicloEmEdicao(ciclo.id)

 

    setNome(ciclo.nome)

 

    setDescricao(ciclo.descricao ?? '')

 

    setModeloId(

 

      ciclo.modeloId != null

 

        ? String(ciclo.modeloId)

 

        : ciclo.modelo?.id != null

 

          ? String(ciclo.modelo.id)

 

          : '',

 

    )

 

    setDataInicio(dataParaInput(ciclo.dataInicio))

 

    setDataFim(dataParaInput(ciclo.dataFim))

 

    // Recupera participantes e avaliadores das avaliaÃ§Ãµes vinculadas ao ciclo.

 

    const participantesDoCiclo: ParticipanteSelecionado[] = (

 

      ciclo.avaliacoes ?? []

 

    ).map((avaliacao) => ({

 

      colaboradorId: Number(avaliacao.colaboradorId),

 

      avaliadorId:

 

        avaliacao.avaliadorId != null ? Number(avaliacao.avaliadorId) : null,

 

    }))

 

    setParticipantes(participantesDoCiclo)

 

    // Tenta abrir a equipe do primeiro participante pelo gestor ou avaliador.

 

    const primeiro = ciclo.avaliacoes?.[0]

 

    const gestorId = primeiro?.colaborador?.gestorId

 

    const supervisor = supervisores.find(

 

      (item) =>

 

        item.id === Number(gestorId) ||

 

        item.id === Number(primeiro?.avaliadorId),

 

    )

 

    setSupervisorId(supervisor ? String(supervisor.id) : '')

 

    setBusca('')

 

    setFormularioAberto(true)

 

    window.scrollTo({ top: 0, behavior: 'smooth' })

 

  }

 

  async function salvarCiclo(evento: FormEvent<HTMLFormElement>) {

 

    evento.preventDefault()

 

    setErro('')

 

    setMensagem('')

 

    if (!nome.trim()) {

 

      setErro('Informe o nome do ciclo.')

 

      return

 

    }

 

    if (!modeloId) {

 

      setErro('Selecione um modelo de avaliaÃ§Ã£o.')

 

      return

 

    }

 

    if (!dataInicio || !dataFim) {

 

      setErro('Informe as datas de inÃ­cio e encerramento.')

 

      return

 

    }

 

    if (dataFim < dataInicio) {

 

      setErro('A data de encerramento nÃ£o pode ser anterior Ã  data de inÃ­cio.')

 

      return

 

    }

 

    if (!supervisorId && participantes.length > 0) {

 

      setErro('Selecione o supervisor responsÃ¡vel pelos participantes.')

 

      return

 

    }

 

    const idSupervisorResponsavel = supervisorId ? Number(supervisorId) : null

 

    const participantesForaDaEquipe = participantes.filter((item) => {

 

      const pessoa = colaboradores.find(

 

        (colaborador) => colaborador.id === item.colaboradorId,

 

      )

 

      return (

 

        !pessoa ||

 

        pessoa.gestorId == null ||

 

        Number(pessoa.gestorId) !== idSupervisorResponsavel

 

      )

 

    })

 

    if (participantesForaDaEquipe.length > 0) {

 

      setErro(

 

        'HÃ¡ participantes que nÃ£o pertencem Ã  equipe do supervisor selecionado. Revise a seleÃ§Ã£o antes de salvar.',

 

      )

 

      return

 

    }

 

    const corpo = {

 

      nome: nome.trim(),

 

      descricao: descricao.trim() || null,

 

      modeloId: Number(modeloId),

 

      dataInicio: new Date(`${dataInicio}T00:00:00.000Z`).toISOString(),

 

      dataFim: new Date(`${dataFim}T23:59:59.000Z`).toISOString(),

 

      status: cicloEmEdicao

 

        ? ciclos.find((ciclo) => ciclo.id === cicloEmEdicao)?.status ??

 

          'Planejado'

 

        : 'Planejado',

 

      // O supervisor selecionado Ã© sempre o avaliador responsÃ¡vel.

 

      participantes: participantes.map((item) => ({

 

        colaboradorId: item.colaboradorId,

 

        avaliadorId: idSupervisorResponsavel,

 

      })),

 

    }

 

    try {

 

      setSalvando(true)

 

      const resposta = await fetch(

 

        cicloEmEdicao

 

          ? `${API_CICLOS}/${cicloEmEdicao}`

 

          : API_CICLOS,

 

        {

 

          method: cicloEmEdicao ? 'PUT' : 'POST',

 

          headers: { 'Content-Type': 'application/json' },

 

          body: JSON.stringify(corpo),

 

        },

 

      )

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) {

 

        throw new Error(

 

          mensagemDaApi(

 

            dados,

 

            cicloEmEdicao

 

              ? 'NÃ£o foi possÃ­vel atualizar o ciclo de avaliaÃ§Ã£o.'

 

              : 'NÃ£o foi possÃ­vel cadastrar o ciclo de avaliaÃ§Ã£o.',

 

          ),

 

        )

 

      }

 

      limparFormulario()

 

      setFormularioAberto(false)

 

      setMensagem(

 

        cicloEmEdicao

 

          ? 'Ciclo de avaliaÃ§Ã£o atualizado com sucesso!'

 

          : 'Ciclo de avaliaÃ§Ã£o cadastrado com sucesso!',

 

      )

 

      await carregarDados()

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'Ocorreu um erro ao salvar o ciclo.',

 

      )

 

    } finally {

 

      setSalvando(false)

 

    }

 

  }

 

  async function excluirCiclo(ciclo: CicloAvaliacao) {

    const confirmado = window.confirm(

      `Tem certeza de que deseja excluir o ciclo "${ciclo.nome}"? Esta aÃ§Ã£o nÃ£o poderÃ¡ ser desfeita.`,

    )

 

    if (!confirmado) return

 

    setErro('')

    setMensagem('')

 

    try {

      setExcluindoId(ciclo.id)

 

      const resposta = await fetch(`${API_CICLOS}/${ciclo.id}`, {

        method: 'DELETE',

      })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) {

        throw new Error(

          mensagemDaApi(dados, 'NÃ£o foi possÃ­vel excluir o ciclo de avaliaÃ§Ã£o.'),

        )

      }

 

      if (cicloEmEdicao === ciclo.id) {

        limparFormulario()

        setFormularioAberto(false)

      }

 

      setMensagem('Ciclo de avaliaÃ§Ã£o excluÃ­do com sucesso!')

      await carregarDados()

    } catch (falha) {

      setErro(

        falha instanceof Error

          ? falha.message

          : 'Ocorreu um erro ao excluir o ciclo.',

      )

    } finally {

      setExcluindoId(null)

    }

  }

 

  const totalPlanejados = ciclos.filter(

 

    (ciclo) => ciclo.status === 'Planejado',

 

  ).length

 

  const totalAndamento = ciclos.filter(

 

    (ciclo) => ciclo.status === 'Em andamento',

 

  ).length

 

  const totalConcluidos = ciclos.filter(

 

    (ciclo) => ciclo.status === 'ConcluÃ­do',

 

  ).length

 

  return (

 

    <section className="ciclos-avaliacao">

 

      <header className="ciclos-header">

 

        <div>

 

          <span className="ciclos-eyebrow">DESEMPENHO</span>

 

          <h1>Ciclos de avaliaÃ§Ã£o</h1>

 

          <p>

 

            Organize os perÃ­odos de avaliaÃ§Ã£o, escolha o modelo e defina os

 

            participantes.

 

          </p>

 

        </div>

 

        <div className="ciclos-acoes-topo">

 

          <button

 

            className="ciclo-botao-secundario"

 

            type="button"

 

            onClick={() => void carregarDados()}

 

            disabled={carregando || salvando || excluindoId !== null}

 

          >

 

            {carregando ? 'Atualizando...' : 'â†» Atualizar'}

 

          </button>

 

          <button

 

            className="ciclo-botao-principal"

 

            type="button"

 

            onClick={() =>

 

              formularioAberto

 

                ? (setFormularioAberto(false), limparFormulario())

 

                : abrirNovoCiclo()

 

            }

 

          >

 

            {formularioAberto ? 'Fechar formulÃ¡rio' : '+ Novo ciclo'}

 

          </button>

 

        </div>

 

      </header>

 

      {mensagem && (

 

        <div className="ciclo-alerta sucesso" role="status">

 

          {mensagem}

 

        </div>

 

      )}

 

      {erro && (

 

        <div className="ciclo-alerta erro" role="alert">

 

          {erro}

 

        </div>

 

      )}

 

      <div className="ciclos-resumo">

 

        <article>

 

          <span>Ciclos cadastrados</span>

 

          <strong>{ciclos.length}</strong>

 

        </article>

 

        <article>

 

          <span>Planejados</span>

 

          <strong>{totalPlanejados}</strong>

 

        </article>

 

        <article>

 

          <span>Em andamento</span>

 

          <strong>{totalAndamento}</strong>

 

        </article>

 

        <article>

 

          <span>ConcluÃ­dos</span>

 

          <strong>{totalConcluidos}</strong>

 

        </article>

 

      </div>

 

      {formularioAberto && (

 

        <form className="ciclo-formulario" onSubmit={salvarCiclo}>

 

          <div className="ciclo-formulario-titulo">

 

            <div>

 

              <h2>

 

                {cicloEmEdicao

 

                  ? 'Editar ciclo de avaliaÃ§Ã£o'

 

                  : 'Novo ciclo de avaliaÃ§Ã£o'}

 

              </h2>

 

              <p>

 

                Defina o perÃ­odo e vincule o Modelo de AvaliaÃ§Ã£o que serÃ¡

 

                utilizado neste ciclo.

 

              </p>

 

            </div>

 

          </div>

 

          <div className="ciclo-campos">

 

            <label>

 

              Nome do ciclo *

 

              <input

 

                value={nome}

 

                onChange={(evento: ChangeEvent<HTMLInputElement>) =>

 

                  setNome(evento.currentTarget.value)

 

                }

 

                placeholder="Ex.: AvaliaÃ§Ã£o de desempenho â€” 2Âº semestre"

 

                required

 

              />

 

            </label>

 

            <label>

 

              Modelo de avaliaÃ§Ã£o *

 

              <select

 

                value={modeloId}

 

                onChange={(evento: ChangeEvent<HTMLSelectElement>) =>

 

                  setModeloId(evento.currentTarget.value)

 

                }

 

                required

 

              >

 

                <option value="">Selecione um modelo</option>

 

                {modelos.map((modelo) => (

 

                  <option key={modelo.id} value={modelo.id}>

 

                    {modelo.nome}

 

                    {modelo.tipo ? ` â€” ${modelo.tipo}` : ''}

 

                    {!modelo.ativo ? ' (Inativo)' : ''}

 

                  </option>

 

                ))}

 

              </select>

 

              {modelos.length === 0 && (

 

                <small>

 

                  Nenhum modelo foi encontrado. Cadastre um modelo antes de

 

                  criar o ciclo.

 

                </small>

 

              )}

 

            </label>

 

            <label>

 

              Data de inÃ­cio *

 

              <input

 

                type="date"

 

                value={dataInicio}

 

                onChange={(evento: ChangeEvent<HTMLInputElement>) =>

 

                  setDataInicio(evento.currentTarget.value)

 

                }

 

                required

 

              />

 

            </label>

 

            <label>

 

              Data de encerramento *

 

              <input

 

                type="date"

 

                min={dataInicio || undefined}

 

                value={dataFim}

 

                onChange={(evento: ChangeEvent<HTMLInputElement>) =>

 

                  setDataFim(evento.currentTarget.value)

 

                }

 

                required

 

              />

 

            </label>

 

            <label className="ciclo-campo-largo">

 

              DescriÃ§Ã£o

 

              <textarea

 

                value={descricao}

 

                onChange={(evento: ChangeEvent<HTMLTextAreaElement>) =>

 

                  setDescricao(evento.currentTarget.value)

 

                }

 

                rows={3}

 

                placeholder="Descreva o objetivo deste ciclo."

 

              />

 

            </label>

 

            <div className="ciclo-campo-largo">

 

              <p>

 

                <strong>Equipe participante</strong>

 

              </p>

 

              <small>

 

                Escolha o supervisor responsÃ¡vel. A equipe serÃ¡ carregada

 

                conforme a Estrutura Organizacional, e o supervisor selecionado

 

                serÃ¡ automaticamente definido como avaliador de cada participante.

 

              </small>

 

              <label>

 

                Supervisor responsÃ¡vel

 

                <select

 

                  value={supervisorId}

 

                  onChange={(evento: ChangeEvent<HTMLSelectElement>) =>

 

                    selecionarSupervisor(evento.currentTarget.value)

 

                  }

 

                >

 

                  <option value="">Selecione um supervisor</option>

 

                  {supervisores.map((supervisor) => (

 

                    <option key={supervisor.id} value={supervisor.id}>

 

                      {supervisor.nome}

 

                      {supervisor.cargo ? ` â€” ${supervisor.cargo}` : ''}

 

                    </option>

 

                  ))}

 

                </select>

 

              </label>

 

            </div>

 

          </div>

 

          <div className="ciclo-participantes">

 

            <div className="ciclo-participantes-topo">

 

              <div>

 

                <h3>Equipe participante</h3>

 

                <p>

 

                  Selecione todos os colaboradores que participarÃ£o deste ciclo.

 

                </p>

 

              </div>

 

              <span>{participantes.length} selecionado(s)</span>

 

            </div>

 

            {!supervisorId ? (

 

              <div className="ciclo-selecao-vazia">

 

                <strong>Selecione um supervisor para visualizar a equipe</strong>

 

                <p>

 

                  Os colaboradores sÃ£o filtrados de acordo com o gestorId

 

                  cadastrado na Estrutura Organizacional.

 

                </p>

 

              </div>

 

            ) : (

 

              <>

 

                <input

 

                  className="ciclo-busca-colaborador"

 

                  type="search"

 

                  value={busca}

 

                  onChange={(evento: ChangeEvent<HTMLInputElement>) =>

 

                    setBusca(evento.currentTarget.value)

 

                  }

 

                  placeholder="Buscar na equipe por nome, cargo ou setor..."

 

                  aria-label="Buscar colaborador na equipe selecionada"

 

                />

 

                <div className="ciclo-lista-colaboradores">

 

                  {equipeFiltrada.map((colaborador) => (

 

                    <label

 

                      className="ciclo-colaborador-item"

 

                      key={colaborador.id}

 

                    >

 

                      <input

 

                        type="checkbox"

 

                        checked={participantes.some((item) => item.colaboradorId === colaborador.id)}

 

                        onChange={() => alternarParticipante(colaborador.id)}

 

                      />

 

                      <span className="ciclo-colaborador-dados">

 

                        <strong>{colaborador.nome || `Colaborador #${colaborador.id}`}</strong>

 

                        <small>

 

                          {[colaborador.cargo, colaborador.setor]

 

                            .filter(Boolean)

 

                            .join(' â€¢ ') ||

 

                            'Dados complementares nÃ£o informados'}

 

                        </small>

 

                      </span>

 

                      <span className="ciclo-colaborador-avaliador">

 

                        <small>Supervisor avaliador</small>

 

                        <strong>

 

                          {supervisores.find(

 

                            (pessoa) => pessoa.id === Number(supervisorId),

 

                          )?.nome ?? 'Supervisor selecionado'}

 

                        </strong>

 

                      </span>

 

                    </label>

 

                  ))}

 

                  {equipeFiltrada.length === 0 && (

 

                    <p className="ciclo-sem-colaboradores">

 

                      {equipeDoSupervisor.length === 0

 

                        ? 'Nenhum colaborador estÃ¡ vinculado a este supervisor na Estrutura Organizacional.'

 

                        : 'Nenhum colaborador da equipe corresponde Ã  busca.'}

 

                    </p>

 

                  )}

 

                </div>

 

                {equipeDoSupervisor.length > 0 && (

 

                  <small className="ciclo-total-equipe">

 

                    {equipeDoSupervisor.length} colaborador(es) disponÃ­veis para seleÃ§Ã£o.

 

                  </small>

 

                )}

 

              </>

 

            )}

 

          </div>

 

          <div className="ciclo-formulario-acoes">

 

            <button

 

              className="ciclo-botao-secundario"

 

              type="button"

 

              onClick={() => {

 

                limparFormulario()

 

                setFormularioAberto(false)

 

                setErro('')

 

              }}

 

              disabled={salvando}

 

            >

 

              Cancelar

 

            </button>

 

            <button

 

              className="ciclo-botao-principal"

 

              type="submit"

 

              disabled={salvando || modelos.length === 0}

 

            >

 

              {salvando

 

                ? 'Salvando...'

 

                : cicloEmEdicao

 

                  ? 'Salvar alteraÃ§Ãµes'

 

                  : 'Salvar ciclo'}

 

            </button>

 

          </div>

 

        </form>

 

      )}

 

      <div className="ciclos-lista-titulo">

 

        <div>

 

          <h2>Ciclos cadastrados</h2>

 

          <p>Acompanhe os perÃ­odos de avaliaÃ§Ã£o criados.</p>

 

        </div>

 

      </div>

 

      {carregando && (

 

        <p className="ciclos-carregando" role="status">

 

          Carregando ciclos...

 

        </p>

 

      )}

 

      {!carregando && ciclos.length === 0 && (

 

        <div className="ciclos-vazio">

 

          <span>â–¦</span>

 

          <h3>Nenhum ciclo cadastrado</h3>

 

          <p>

 

            Crie um ciclo para vincular um modelo de avaliaÃ§Ã£o aos colaboradores

 

            participantes.

 

          </p>

 

          <button

 

            className="ciclo-botao-principal"

 

            type="button"

 

            onClick={abrirNovoCiclo}

 

          >

 

            + Criar primeiro ciclo

 

          </button>

 

        </div>

 

      )}

 

      {!carregando && ciclos.length > 0 && (

 

        <div className="ciclos-lista">

 

          {ciclos.map((ciclo) => {

 

            const modeloDoCiclo =

 

              ciclo.modelo?.nome ||

 

              modelos.find((modelo) => modelo.id === ciclo.modeloId)?.nome ||

 

              'Modelo nÃ£o informado'

 

            return (

 

              <article className="ciclo-card" key={ciclo.id}>

 

                <div className="ciclo-card-topo">

 

                  <div>

 

                    <h3>{ciclo.nome}</h3>

 

                    <p>{ciclo.descricao || 'Sem descriÃ§Ã£o cadastrada.'}</p>

 

                  </div>

 

                  <span

 

                    className={`ciclo-status ${

 

                      ciclo.status === 'ConcluÃ­do'

 

                        ? 'concluido'

 

                        : ciclo.status === 'Em andamento'

 

                          ? 'andamento'

 

                          : 'planejado'

 

                    }`}

 

                  >

 

                    {ciclo.status}

 

                  </span>

 

                </div>

 

                <div className="ciclo-card-detalhes">

 

                  <span>

 

                    <small>MODELO</small>

 

                    <strong>{modeloDoCiclo}</strong>

 

                  </span>

 

                  <span>

 

                    <small>INÃCIO</small>

 

                    <strong>{formatarData(ciclo.dataInicio)}</strong>

 

                  </span>

 

                  <span>

 

                    <small>ENCERRAMENTO</small>

 

                    <strong>{formatarData(ciclo.dataFim)}</strong>

 

                  </span>

 

                  <span>

 

                    <small>AVALIAÃ‡Ã•ES</small>

 

                    <strong>{ciclo._count?.avaliacoes ?? ciclo.avaliacoes?.length ?? 0}</strong>

 

                  </span>

 

                </div>                <div className="ciclo-formulario-acoes">

                  <button

                    className="ciclo-botao-secundario"

                    type="button"

                    onClick={() => abrirEdicao(ciclo)}

                    disabled={salvando || excluindoId !== null}

                  >

                    Editar ciclo

                  </button>

                  <button

                    className="ciclo-botao-secundario"

                    style={{ color: "#b42318", borderColor: "#f0b4b4" }}

                    type="button"

                    onClick={() => void excluirCiclo(ciclo)}

                    disabled={salvando || excluindoId !== null}

                  >

                    {excluindoId === ciclo.id ? 'Excluindo...' : 'Excluir ciclo'}

                  </button>

                </div>

 

              </article>

 

            )

 

          })}

 

        </div>

 

      )}

 

    </section>

 

  )

 

}

 

export default CiclosAvaliacao