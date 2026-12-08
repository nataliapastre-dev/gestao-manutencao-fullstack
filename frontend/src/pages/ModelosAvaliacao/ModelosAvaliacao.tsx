import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'

 

import './ModelosAvaliacao.css'

 

type TipoResposta = 'Escala' | 'Texto' | 'SimNao' | 'Selecao'

 

type OpcaoResposta = {

 

  rotulo: string

 

  valor: string

 

  ordem: number

 

}

 

type CriterioAvaliacao = {

 

  id?: number

 

  nome: string

 

  descricao: string

 

  tipoResposta: TipoResposta | string

 

  obrigatorio: boolean

 

  peso: string

 

  ordem: number

 

  opcoes: OpcaoResposta[]

 

}

 

type ModeloAvaliacao = {

 

  id: number

 

  nome: string

 

  descricao?: string | null

 

  tipo: string

 

  ativo: boolean

 

  criterios?: CriterioAvaliacao[]

 

  _count?: {

 

    criterios?: number

 

    avaliacoes?: number

 

  }

 

}

 

type FiltroStatus = 'Todos' | 'Ativos' | 'Inativos'

 

type ColaboradorResumo = { id: number; nome: string; status?: string }

 

type CicloResumo = { id: number; nome: string; status?: string }

 

type RespostaFormulario = { valor: string; comentario: string }

 

function extrairRegistros<T>(dados: unknown, chaves: string[] = []): T[] {

 

  if (Array.isArray(dados)) return dados as T[]

 

  if (dados && typeof dados === 'object') {

 

    const objeto = dados as Record<string, unknown>

 

    if (Array.isArray(objeto.dados)) return objeto.dados as T[]

 

    for (const chave of chaves) {

 

      if (Array.isArray(objeto[chave])) return objeto[chave] as T[]

 

    }

 

  }

 

  return []

 

}

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com/modelos-avaliacao'

 

function novoCriterio(): CriterioAvaliacao {

 

  return {

 

    nome: '',

 

    descricao: '',

 

    tipoResposta: 'Escala',

 

    obrigatorio: true,

 

    peso: '1',

 

    ordem: 0,

 

    opcoes: [

 

      { rotulo: 'Insuficiente', valor: '1', ordem: 0 },

 

      { rotulo: 'Regular', valor: '2', ordem: 1 },

 

      { rotulo: 'Bom', valor: '3', ordem: 2 },

 

      { rotulo: 'Excelente', valor: '4', ordem: 3 },

 

    ],

 

  }

 

}

 

function obterMensagemErro(dados: unknown, mensagemPadrao: string): string {

 

  if (dados && typeof dados === 'object') {

 

    if ('mensagem' in dados && typeof dados.mensagem === 'string') return dados.mensagem

 

    if ('error' in dados && typeof dados.error === 'string') return dados.error

 

    if ('message' in dados && typeof dados.message === 'string') return dados.message

 

  }

 

  return mensagemPadrao

 

}

 

function extrairListaModelos(dados: unknown): ModeloAvaliacao[] {

 

  if (Array.isArray(dados)) return dados as ModeloAvaliacao[]

 

  if (dados && typeof dados === 'object' && 'dados' in dados && Array.isArray(dados.dados)) {

 

    return dados.dados as ModeloAvaliacao[]

 

  }

 

  throw new Error('O backend retornou um formato de lista nÃ£o reconhecido.')

 

}

 

function extrairModelo(dados: unknown): ModeloAvaliacao | null {

 

  if (!dados || typeof dados !== 'object') return null

 

  if ('dados' in dados && dados.dados && typeof dados.dados === 'object') {

 

    return dados.dados as ModeloAvaliacao

 

  }

 

  if ('id' in dados) return dados as ModeloAvaliacao

 

  return null

 

}

 

function converterCriterios(criterios?: CriterioAvaliacao[]): CriterioAvaliacao[] {

 

  if (!Array.isArray(criterios) || criterios.length === 0) return [novoCriterio()]

 

  return criterios.map((criterio, indice) => ({

 

    id: criterio.id,

 

    nome: criterio.nome ?? '',

 

    descricao: criterio.descricao ?? '',

 

    tipoResposta: criterio.tipoResposta ?? 'Escala',

 

    obrigatorio: criterio.obrigatorio ?? true,

 

    peso: String(criterio.peso ?? 1),

 

    ordem: criterio.ordem ?? indice,

 

    opcoes: Array.isArray(criterio.opcoes)

 

      ? criterio.opcoes.map((opcao, ordem) => ({

 

          rotulo: opcao.rotulo ?? '',

 

          valor: String(opcao.valor ?? ordem + 1),

 

          ordem: opcao.ordem ?? ordem,

 

        }))

 

      : [],

 

  }))

 

}

 

function ModelosAvaliacao() {

 

  const [modelos, setModelos] = useState<ModeloAvaliacao[]>([])

 

  const [carregando, setCarregando] = useState(true)

 

  const [salvando, setSalvando] = useState(false)

 

  const [erro, setErro] = useState('')

 

  const [mensagem, setMensagem] = useState('')

 

  const [formularioAberto, setFormularioAberto] = useState(false)

 

  const [modeloEditando, setModeloEditando] = useState<number | null>(null)

 

  const [busca, setBusca] = useState('')

 

  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todos')

 

  const [modeloVisualizando, setModeloVisualizando] = useState<ModeloAvaliacao | null>(null)

 

  const [excluindo, setExcluindo] = useState<number | null>(null)

 

  const [avaliacaoModelo, setAvaliacaoModelo] = useState<ModeloAvaliacao | null>(null)

 

  const [avaliacaoCriterios, setAvaliacaoCriterios] = useState<CriterioAvaliacao[]>([])

 

  const [colaboradores, setColaboradores] = useState<ColaboradorResumo[]>([])

 

  const [ciclos, setCiclos] = useState<CicloResumo[]>([])

 

  const [cicloSelecionado, setCicloSelecionado] = useState('')

 

  const [colaboradorSelecionado, setColaboradorSelecionado] = useState('')

 

  const [avaliadorSelecionado, setAvaliadorSelecionado] = useState('')

 

  const [respostasFormulario, setRespostasFormulario] = useState<Record<number, RespostaFormulario>>({})

 

  const [carregandoAvaliacao, setCarregandoAvaliacao] = useState(false)

 

  const [salvandoAvaliacao, setSalvandoAvaliacao] = useState(false)

 

  const [nome, setNome] = useState('')

 

  const [descricao, setDescricao] = useState('')

 

  const [tipo, setTipo] = useState('Desempenho')

 

  const [criterios, setCriterios] = useState<CriterioAvaliacao[]>([novoCriterio()])

 

  const carregarModelos = useCallback(async () => {

 

    try {

 

      setCarregando(true)

 

      setErro('')

 

      const resposta = await fetch(API_URL, { cache: 'no-store' })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel carregar os modelos.'))

 

      setModelos(extrairListaModelos(dados))

 

    } catch (falha) {

 

      setErro(falha instanceof Error ? falha.message : 'NÃ£o foi possÃ­vel carregar os modelos. Verifique se o backend estÃ¡ rodando.')

 

    } finally {

 

      setCarregando(false)

 

    }

 

  }, [])

 

  useEffect(() => {

 

    void carregarModelos()

 

  }, [carregarModelos])

 

  const modelosFiltrados = useMemo(() => {

 

    const termo = busca.trim().toLocaleLowerCase('pt-BR')

 

    return modelos.filter((modelo) => {

 

      const correspondeBusca =

 

        termo.length === 0 ||

 

        modelo.nome.toLocaleLowerCase('pt-BR').includes(termo) ||

 

        (modelo.descricao ?? '').toLocaleLowerCase('pt-BR').includes(termo) ||

 

        modelo.tipo.toLocaleLowerCase('pt-BR').includes(termo)

 

      const correspondeStatus =

 

        filtroStatus === 'Todos' ||

 

        (filtroStatus === 'Ativos' && modelo.ativo) ||

 

        (filtroStatus === 'Inativos' && !modelo.ativo)

 

      return correspondeBusca && correspondeStatus

 

    })

 

  }, [modelos, busca, filtroStatus])

 

  const totalAtivos = modelos.filter((modelo) => modelo.ativo).length

 

  const totalCriterios = modelos.reduce(

 

    (total, modelo) => total + (modelo._count?.criterios ?? modelo.criterios?.length ?? 0),

 

    0,

 

  )

 

  const pesoTotal = useMemo(

 

    () => criterios.reduce((total, criterio) => total + (Number(criterio.peso.replace(',', '.')) || 0), 0),

 

    [criterios],

 

  )

 

  function atualizarCriterio(indice: number, campo: keyof CriterioAvaliacao, valor: string | boolean) {

 

    setCriterios((atuais) => atuais.map((criterio, i) =>

 

      i === indice ? { ...criterio, [campo]: valor } : criterio,

 

    ))

 

  }

 

  function atualizarOpcao(indiceCriterio: number, indiceOpcao: number, campo: keyof OpcaoResposta, valor: string) {

 

    setCriterios((atuais) => atuais.map((criterio, i) =>

 

      i === indiceCriterio

 

        ? { ...criterio, opcoes: criterio.opcoes.map((opcao, j) =>

 

            j === indiceOpcao ? { ...opcao, [campo]: valor } : opcao,

 

          ) }

 

        : criterio,

 

    ))

 

  }

 

  function adicionarCriterio() {

 

    setCriterios((atuais) => [...atuais, { ...novoCriterio(), ordem: atuais.length }])

 

  }

 

  function removerCriterio(indice: number) {

 

    setCriterios((atuais) => atuais.filter((_, i) => i !== indice).map((criterio, ordem) => ({ ...criterio, ordem })))

 

  }

 

  function adicionarOpcao(indiceCriterio: number) {

 

    setCriterios((atuais) => atuais.map((criterio, i) =>

 

      i === indiceCriterio

 

        ? { ...criterio, opcoes: [...criterio.opcoes, { rotulo: '', valor: String(criterio.opcoes.length + 1), ordem: criterio.opcoes.length }] }

 

        : criterio,

 

    ))

 

  }

 

  function removerOpcao(indiceCriterio: number, indiceOpcao: number) {

 

    setCriterios((atuais) => atuais.map((criterio, i) =>

 

      i === indiceCriterio

 

        ? { ...criterio, opcoes: criterio.opcoes.filter((_, j) => j !== indiceOpcao).map((opcao, ordem) => ({ ...opcao, ordem })) }

 

        : criterio,

 

    ))

 

  }

 

  async function visualizarModelo(modelo: ModeloAvaliacao) {

    setErro('')

    setMensagem('')

 

    try {

      const resposta = await fetch(`${API_URL}/${modelo.id}`, { cache: 'no-store' })

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) {

        throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel carregar os detalhes do modelo.'))

      }

 

      const detalhado = extrairModelo(dados)

      if (!detalhado) {

        throw new Error('O backend nÃ£o retornou os detalhes atualizados do modelo.')

      }

 

      setModeloVisualizando(detalhado)

      setModelos((atuais) => atuais.map((item) => item.id === detalhado.id ? { ...item, ...detalhado } : item))

    } catch (falha) {

      setErro(falha instanceof Error ? falha.message : 'NÃ£o foi possÃ­vel carregar os detalhes do modelo.')

    }

  }

 

  async function excluirModelo(modelo: ModeloAvaliacao) {

 

    const confirmado = window.confirm(`Deseja realmente excluir o modelo "${modelo.nome}"?\n\nEssa aÃ§Ã£o nÃ£o poderÃ¡ ser desfeita.`)

 

    if (!confirmado) return

 

    setErro('')

 

    setMensagem('')

 

    try {

 

      setExcluindo(modelo.id)

 

      const resposta = await fetch(`${API_URL}/${modelo.id}`, { method: 'DELETE' })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel excluir o modelo.'))

 

      setMensagem('Modelo excluÃ­do com sucesso!')

 

      if (modeloVisualizando?.id === modelo.id) setModeloVisualizando(null)

 

      await carregarModelos()

 

    } catch (falha) {

 

      setErro(falha instanceof Error ? falha.message : 'Ocorreu um erro ao excluir o modelo.')

 

    } finally {

 

      setExcluindo(null)

 

    }

 

  }

 

  async function abrirAvaliacao(modelo: ModeloAvaliacao) {

 

    setErro('')

 

    setMensagem('')

 

    setCarregandoAvaliacao(true)

 

    setAvaliacaoModelo(modelo)

 

    setRespostasFormulario({})

 

    setCicloSelecionado('')

 

    setColaboradorSelecionado('')

 

    setAvaliadorSelecionado('')

 

    try {

 

      const [respostaModelo, respostaColaboradores, respostaCiclos] = await Promise.all([

 

        fetch(`${API_URL}/${modelo.id}`),

 

        fetch('https://gestao-manutencao-fullstack.onrender.com/colaboradores'),

 

        fetch('https://gestao-manutencao-fullstack.onrender.com/ciclos'),

 

      ])

 

      const [dadosModelo, dadosColaboradores, dadosCiclos]: unknown[] = await Promise.all([

 

        respostaModelo.json().catch(() => null),

 

        respostaColaboradores.json().catch(() => null),

 

        respostaCiclos.json().catch(() => null),

 

      ])

 

      if (!respostaModelo.ok) throw new Error(obterMensagemErro(dadosModelo, 'NÃ£o foi possÃ­vel carregar os critÃ©rios do modelo.'))

 

      if (!respostaColaboradores.ok) throw new Error(obterMensagemErro(dadosColaboradores, 'NÃ£o foi possÃ­vel carregar os colaboradores.'))

 

      if (!respostaCiclos.ok) throw new Error(obterMensagemErro(dadosCiclos, 'NÃ£o foi possÃ­vel carregar os ciclos.'))

 

      const detalhado = extrairModelo(dadosModelo)

 

      if (!detalhado) throw new Error('O backend nÃ£o retornou os detalhes do modelo selecionado.')

 

      const listaColaboradores = extrairRegistros<ColaboradorResumo>(dadosColaboradores, ['colaboradores'])

 

      const listaCiclos = extrairRegistros<CicloResumo>(dadosCiclos, ['ciclos'])

 

      setAvaliacaoModelo(detalhado)

 

      setAvaliacaoCriterios(Array.isArray(detalhado.criterios) ? detalhado.criterios : [])

 

      setColaboradores(listaColaboradores.filter((item) => item.status !== 'Inativo'))

 

      setCiclos(listaCiclos.filter((item) => item.status !== 'Cancelado' && item.status !== 'ConcluÃ­do'))

 

    } catch (falha) {

 

      setErro(falha instanceof Error ? falha.message : 'NÃ£o foi possÃ­vel preparar a avaliaÃ§Ã£o individual.')

 

      setAvaliacaoModelo(null)

 

    } finally {

 

      setCarregandoAvaliacao(false)

 

    }

 

  }

 

  function atualizarResposta(criterioId: number, campo: keyof RespostaFormulario, valor: string) {

 

    setRespostasFormulario((atuais) => ({

 

      ...atuais,

 

      [criterioId]: { valor: atuais[criterioId]?.valor ?? '', comentario: atuais[criterioId]?.comentario ?? '', [campo]: valor },

 

    }))

 

  }

 

  async function salvarAvaliacaoIndividual(evento: FormEvent<HTMLFormElement>) {

 

    evento.preventDefault()

 

    if (!avaliacaoModelo) return

 

    if (!cicloSelecionado) return setErro('Selecione o ciclo de avaliaÃ§Ã£o.')

 

    if (!colaboradorSelecionado) return setErro('Selecione o colaborador que serÃ¡ avaliado.')

 

    if (avaliacaoCriterios.some((criterio) => !criterio.id)) {

 

      return setErro('Um ou mais critÃ©rios nÃ£o possuem identificaÃ§Ã£o no banco. Atualize o modelo e tente novamente.')

 

    }

 

    for (const criterio of avaliacaoCriterios) {

 

      const resposta = respostasFormulario[criterio.id ?? -1]

 

      if (criterio.obrigatorio && !resposta?.valor.trim()) {

 

        return setErro(`Responda ao critÃ©rio obrigatÃ³rio: ${criterio.nome}.`)

 

      }

 

    }

 

    const corpo = {

 

      cicloId: Number(cicloSelecionado),

 

      colaboradorId: Number(colaboradorSelecionado),

 

      avaliadorId: avaliadorSelecionado ? Number(avaliadorSelecionado) : null,

 

      modeloId: avaliacaoModelo.id,

 

      respostas: avaliacaoCriterios.map((criterio) => {

 

        const resposta = respostasFormulario[criterio.id ?? -1]

 

        const valor = resposta?.valor ?? ''

 

        return {

 

          criterioId: criterio.id,

 

          nota: valor && criterio.tipoResposta !== 'Texto'

 

            ? (criterio.tipoResposta === 'SimNao' ? (valor === 'Sim' ? 1 : 0) : Number(valor))

 

            : null,

 

          comentario: criterio.tipoResposta === 'Texto' ? valor : (resposta?.comentario.trim() || null),

 

        }

 

      }),

 

    }

 

    try {

 

      setSalvandoAvaliacao(true)

 

      setErro('')

 

      const resposta = await fetch('https://gestao-manutencao-fullstack.onrender.com/avaliacoes', {

 

        method: 'POST',

 

        headers: { 'Content-Type': 'application/json' },

 

        body: JSON.stringify(corpo),

 

      })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel salvar a avaliaÃ§Ã£o individual.'))

 

      setAvaliacaoModelo(null)

 

      setMensagem('AvaliaÃ§Ã£o individual registrada com sucesso!')

 

    } catch (falha) {

 

      setErro(falha instanceof Error ? falha.message : 'Ocorreu um erro ao salvar a avaliaÃ§Ã£o individual.')

 

    } finally {

 

      setSalvandoAvaliacao(false)

 

    }

 

  }

 

  function limparFormulario() {

 

    setNome('')

 

    setDescricao('')

 

    setTipo('Desempenho')

 

    setCriterios([novoCriterio()])

 

    setModeloEditando(null)

 

    setErro('')

 

  }

 

  function abrirNovoModelo() {

 

    limparFormulario()

 

    setMensagem('')

 

    setErro('')

 

    setFormularioAberto(true)

 

  }

 

  async function editarModelo(modelo: ModeloAvaliacao) {

    setErro('')

    setMensagem('')

    setFormularioAberto(true)

    setModeloEditando(modelo.id)

 

    try {

      const resposta = await fetch(`${API_URL}/${modelo.id}`, { cache: 'no-store' })

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) {

        throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel carregar os dados deste modelo para ediÃ§Ã£o.'))

      }

 

      const modeloDetalhado = extrairModelo(dados)

      if (!modeloDetalhado) {

        throw new Error('O backend nÃ£o retornou os dados do modelo para ediÃ§Ã£o.')

      }

 

      setNome(modeloDetalhado.nome ?? modelo.nome)

      setDescricao(modeloDetalhado.descricao ?? '')

      setTipo(modeloDetalhado.tipo ?? modelo.tipo ?? 'Desempenho')

      setCriterios(converterCriterios(modeloDetalhado.criterios))

      setModelos((atuais) => atuais.map((item) => item.id === modeloDetalhado.id ? { ...item, ...modeloDetalhado } : item))

    } catch (falha) {

      setErro(falha instanceof Error ? falha.message : 'Erro ao carregar modelo para ediÃ§Ã£o.')

      setFormularioAberto(false)

      setModeloEditando(null)

    }

  }

 

  function validarFormulario(): string {

 

    if (!nome.trim()) return 'Informe o nome do modelo.'

 

    if (criterios.length === 0) return 'Adicione pelo menos um critÃ©rio.'

 

    for (let indice = 0; indice < criterios.length; indice += 1) {

 

      const criterio = criterios[indice]

 

      const peso = Number(criterio.peso.replace(',', '.'))

 

      if (!criterio.nome.trim()) return `Preencha o nome do critÃ©rio ${indice + 1}.`

 

      if (!criterio.peso.trim() || !Number.isFinite(peso) || peso <= 0) {

 

        return `Informe um peso vÃ¡lido e maior que zero no critÃ©rio ${indice + 1}.`

 

      }

 

      if (['Escala', 'Selecao'].includes(criterio.tipoResposta)) {

 

        if (criterio.opcoes.length < 2) return `Adicione pelo menos duas opÃ§Ãµes ao critÃ©rio ${indice + 1}.`

 

        const possuiOpcaoInvalida = criterio.opcoes.some((opcao) => {

 

          const valor = Number(opcao.valor.replace(',', '.'))

 

          return !opcao.rotulo.trim() || !opcao.valor.trim() || !Number.isFinite(valor)

 

        })

 

        if (possuiOpcaoInvalida) return `Preencha corretamente as opÃ§Ãµes de resposta do critÃ©rio ${indice + 1}.`

 

        const valores = criterio.opcoes.map((opcao) => Number(opcao.valor.replace(',', '.')))

 

        if (new Set(valores).size !== valores.length) return `Existem valores de pontuaÃ§Ã£o repetidos no critÃ©rio ${indice + 1}.`

 

      }

 

    }

 

    return ''

 

  }

 

  async function salvarModelo(evento: FormEvent<HTMLFormElement>) {

    evento.preventDefault()

    setErro('')

    setMensagem('')

 

    const erroValidacao = validarFormulario()

    if (erroValidacao) {

      setErro(erroValidacao)

      return

    }

 

    const corpo = {

      nome: nome.trim(),

      descricao: descricao.trim() || undefined,

      tipo,

      criterios: criterios.map((criterio, indice) => ({

        nome: criterio.nome.trim(),

        descricao: criterio.descricao.trim() || undefined,

        tipoResposta: criterio.tipoResposta,

        obrigatorio: criterio.obrigatorio,

        peso: Number(criterio.peso.replace(',', '.')),

        ordem: indice,

        opcoes: ['Escala', 'Selecao'].includes(criterio.tipoResposta)

          ? criterio.opcoes.map((opcao, ordem) => ({

              rotulo: opcao.rotulo.trim(),

              valor: Number(opcao.valor.replace(',', '.')),

              ordem,

            }))

          : [],

      })),

    }

 

    try {

      setSalvando(true)

      const editando = modeloEditando !== null

      const idModelo = modeloEditando

 

      const resposta = await fetch(editando ? `${API_URL}/${idModelo}` : API_URL, {

        method: editando ? 'PUT' : 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify(corpo),

      })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

      if (!resposta.ok) {

        throw new Error(obterMensagemErro(dados, editando ? 'NÃ£o foi possÃ­vel atualizar o modelo.' : 'NÃ£o foi possÃ­vel cadastrar o modelo.'))

      }

 

      // ApÃ³s salvar, consulta novamente o registro no servidor.

      // Isso evita exibir no card/modal um objeto antigo mantido no estado do React.

      const modeloRetornado = extrairModelo(dados)

      const idFinal = idModelo ?? modeloRetornado?.id

 

      if (!idFinal) {

        throw new Error('O servidor confirmou a operaÃ§Ã£o, mas nÃ£o retornou o identificador do modelo para conferir os dados salvos.')

      }

 

      const respostaAtualizada = await fetch(`${API_URL}/${idFinal}`, { cache: 'no-store' })

      const dadosAtualizados: unknown = await respostaAtualizada.json().catch(() => null)

 

      if (!respostaAtualizada.ok) {

        throw new Error(obterMensagemErro(dadosAtualizados, 'O modelo foi enviado, mas nÃ£o foi possÃ­vel confirmar os dados atualizados no servidor.'))

      }

 

      const modeloAtualizado = extrairModelo(dadosAtualizados)

      if (!modeloAtualizado) {

        throw new Error('O servidor nÃ£o retornou o modelo atualizado para conferÃªncia.')

      }

 

      // Confere os campos principais antes de apresentar mensagem de sucesso.

      const descricaoEsperada = corpo.descricao ?? ''

      const descricaoRecebida = modeloAtualizado.descricao ?? ''

      if (

        modeloAtualizado.nome !== corpo.nome ||

        descricaoRecebida !== descricaoEsperada ||

        modeloAtualizado.tipo !== corpo.tipo

      ) {

        throw new Error(

          'O servidor recebeu a solicitaÃ§Ã£o, mas os dados retornados ainda nÃ£o correspondem ao que foi informado. A descriÃ§Ã£o, o nome ou o tipo nÃ£o foram confirmados como atualizados. Verifique a rota PUT do backend.'

        )

      }

 

      limparFormulario()

      setFormularioAberto(false)

      setModeloVisualizando((atual) => atual?.id === modeloAtualizado.id ? modeloAtualizado : atual)

      await carregarModelos()

      setMensagem(editando ? 'Modelo atualizado e conferido no servidor com sucesso!' : 'Modelo cadastrado e conferido no servidor com sucesso!')

    } catch (falha) {

      setErro(falha instanceof Error ? falha.message : 'Ocorreu um erro ao salvar o modelo.')

    } finally {

      setSalvando(false)

    }

  }

 

  return (

 

    <section className="modelos-avaliacao">

 

      <header className="page-header">

 

        <div>

 

          <h1>Modelos de AvaliaÃ§Ã£o</h1>

 

          <p>Gerencie modelos e configure critÃ©rios utilizados nas avaliaÃ§Ãµes de desempenho.</p>

 

        </div>

 

        <div className="modelos-acoes">

 

          <button type="button" onClick={() => void carregarModelos()} disabled={carregando || salvando}>

 

            {carregando ? 'Atualizando...' : 'Atualizar lista'}

 

          </button>

 

          <button type="button" onClick={formularioAberto ? () => { limparFormulario(); setFormularioAberto(false) } : abrirNovoModelo}>

 

            {formularioAberto ? 'Fechar formulÃ¡rio' : '+ Novo modelo'}

 

          </button>

 

        </div>

 

      </header>

 

      {mensagem && <div className="modelos-mensagem" role="status">{mensagem}</div>}

 

      {erro && <div className="modelos-erro" role="alert">{erro}</div>}

 

      <div className="modelos-indicadores">

 

        <article className="indicador-modelo"><span>Modelos cadastrados</span><strong>{modelos.length}</strong></article>

 

        <article className="indicador-modelo"><span>Modelos ativos</span><strong>{totalAtivos}</strong></article>

 

        <article className="indicador-modelo"><span>CritÃ©rios configurados</span><strong>{totalCriterios}</strong></article>

 

      </div>

 

      {formularioAberto && (

 

        <form className="modelo-formulario" onSubmit={salvarModelo}>

 

          <h2>{modeloEditando ? 'Editar modelo de avaliaÃ§Ã£o' : 'Novo modelo de avaliaÃ§Ã£o'}</h2>

 

          <div className="modelo-campos">

 

            <label>

 

              Nome do modelo *

 

              <input value={nome} onChange={(evento) => setNome(evento.target.value)} placeholder="Ex.: AvaliaÃ§Ã£o de Desempenho" required />

 

            </label>

 

            <label>

 

              Tipo de avaliaÃ§Ã£o

 

              <select value={tipo} onChange={(evento) => setTipo(evento.target.value)}>

 

                <option value="Desempenho">Desempenho</option>

 

                <option value="AutoavaliaÃ§Ã£o">AutoavaliaÃ§Ã£o</option>

 

                <option value="AvaliaÃ§Ã£o do gestor">AvaliaÃ§Ã£o do gestor</option>

 

                <option value="AvaliaÃ§Ã£o do gestor pelo colaborador">AvaliaÃ§Ã£o do gestor pelo colaborador</option>

 

                <option value="Feedback">Feedback</option>

 

                <option value="1:1">1:1</option>

 

              </select>

 

            </label>

 

            <label className="campo-largo">

 

              DescriÃ§Ã£o

 

              <textarea value={descricao} onChange={(evento) => setDescricao(evento.target.value)} placeholder="Descreva a finalidade deste modelo" rows={3} />

 

            </label>

 

          </div>

 

          <div className="criterios-formulario">

 

            <div className="criterios-titulo">

 

              <div>

 

                <h3>CritÃ©rios e perguntas</h3>

 

                <p>Configure os itens avaliados, o tipo de resposta e o peso de cada critÃ©rio.</p>

 

              </div>

 

              <button type="button" onClick={adicionarCriterio}>+ Adicionar critÃ©rio</button>

 

            </div>

 

            {criterios.map((criterio, indice) => (

 

              <article className="criterio-formulario" key={indice}>

 

                <div className="criterio-cabecalho">

 

                  <h4>CritÃ©rio {indice + 1}</h4>

 

                  <button type="button" onClick={() => removerCriterio(indice)} disabled={criterios.length === 1}>Remover</button>

 

                </div>

 

                <div className="modelo-campos">

 

                  <label>

 

                    Nome do critÃ©rio / pergunta *

 

                    <input value={criterio.nome} onChange={(evento) => atualizarCriterio(indice, 'nome', evento.target.value)} placeholder="Ex.: Cumpre os prazos estabelecidos?" required />

 

                  </label>

 

                  <label>

 

                    Tipo de resposta

 

                    <select value={criterio.tipoResposta} onChange={(evento) => atualizarCriterio(indice, 'tipoResposta', evento.target.value)}>

 

                      <option value="Escala">Escala de avaliaÃ§Ã£o</option>

 

                      <option value="Texto">Texto livre</option>

 

                      <option value="SimNao">Sim ou nÃ£o</option>

 

                      <option value="Selecao">SeleÃ§Ã£o de opÃ§Ãµes</option>

 

                    </select>

 

                  </label>

 

                  <label>

 

                    Peso

 

                    <input type="number" min="0.1" step="0.1" value={criterio.peso} onChange={(evento) => atualizarCriterio(indice, 'peso', evento.target.value)} required />

 

                  </label>

 

                  <label className="campo-largo">

 

                    DescriÃ§Ã£o / orientaÃ§Ã£o

 

                    <textarea value={criterio.descricao} onChange={(evento) => atualizarCriterio(indice, 'descricao', evento.target.value)} placeholder="OrientaÃ§Ãµes para avaliar este critÃ©rio" rows={2} />

 

                  </label>

 

                  <label className="campo-checkbox">

 

                    <input type="checkbox" checked={criterio.obrigatorio} onChange={(evento) => atualizarCriterio(indice, 'obrigatorio', evento.target.checked)} />

 

                    Resposta obrigatÃ³ria

 

                  </label>

 

                </div>

 

                {['Escala', 'Selecao'].includes(criterio.tipoResposta) && (

 

                  <div className="opcoes-formulario">

 

                    <h4>OpÃ§Ãµes de resposta e pontuaÃ§Ã£o</h4>

 

                    {criterio.opcoes.map((opcao, indiceOpcao) => (

 

                      <div className="opcao-resposta" key={indiceOpcao}>

 

                        <label>

 

                          RÃ³tulo

 

                          <input value={opcao.rotulo} onChange={(evento) => atualizarOpcao(indice, indiceOpcao, 'rotulo', evento.target.value)} placeholder="Ex.: Excelente" required />

 

                        </label>

 

                        <label>

 

                          Valor numÃ©rico

 

                          <input type="number" step="any" value={opcao.valor} onChange={(evento) => atualizarOpcao(indice, indiceOpcao, 'valor', evento.target.value)} required />

 

                        </label>

 

                        <button type="button" onClick={() => removerOpcao(indice, indiceOpcao)} disabled={criterio.opcoes.length <= 2} aria-label={`Remover opÃ§Ã£o ${indiceOpcao + 1}`}>Ã—</button>

 

                      </div>

 

                    ))}

 

                    <button type="button" onClick={() => adicionarOpcao(indice)}>+ Adicionar opÃ§Ã£o</button>

 

                  </div>

 

                )}

 

                {criterio.tipoResposta === 'SimNao' && (

 

                  <div className="opcoes-formulario">

 

                    <h4>Respostas previstas</h4>

 

                    <p>As opÃ§Ãµes Sim e NÃ£o serÃ£o utilizadas na avaliaÃ§Ã£o. Confirme no backend se esse formato jÃ¡ Ã© suportado.</p>

 

                  </div>

 

                )}

 

              </article>

 

            ))}

 

            <div className="modelo-peso-total">

 

              <span>Peso total configurado</span>

 

              <strong>{pesoTotal.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</strong>

 

              <small>Os pesos serÃ£o utilizados futuramente no cÃ¡lculo da avaliaÃ§Ã£o individual.</small>

 

            </div>

 

          </div>

 

          <div className="modelo-formulario-acoes">

 

            <button type="button" onClick={() => { limparFormulario(); setFormularioAberto(false) }} disabled={salvando}>Cancelar</button>

 

            <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : modeloEditando ? 'Salvar alteraÃ§Ãµes' : 'Salvar modelo'}</button>

 

          </div>

 

        </form>

 

      )}

 

      <div className="modelos-lista-cabecalho">

 

        <div><h2>Modelos cadastrados</h2><p>Consulte os modelos disponÃ­veis para as avaliaÃ§Ãµes.</p></div>

 

      </div>

 

      <div className="modelos-filtros">

 

        <input type="search" value={busca} onChange={(evento) => setBusca(evento.target.value)} placeholder="Buscar por nome, descriÃ§Ã£o ou tipo..." aria-label="Buscar modelos" />

 

        <select value={filtroStatus} onChange={(evento) => setFiltroStatus(evento.target.value as FiltroStatus)} aria-label="Filtrar modelos por status">

 

          <option value="Todos">Todos os status</option>

 

          <option value="Ativos">Somente ativos</option>

 

          <option value="Inativos">Somente inativos</option>

 

        </select>

 

      </div>

 

      {carregando && <p role="status">Carregando modelos de avaliaÃ§Ã£o...</p>}

 

      {!carregando && modelos.length === 0 && (

 

        <div className="modelos-vazio">

 

          <h2>Nenhum modelo cadastrado</h2>

 

          <p>Cadastre seu primeiro modelo para comeÃ§ar a configurar os critÃ©rios de avaliaÃ§Ã£o.</p>

 

          <button type="button" onClick={abrirNovoModelo}>+ Criar primeiro modelo</button>

 

        </div>

 

      )}

 

      {!carregando && modelos.length > 0 && modelosFiltrados.length === 0 && (

 

        <div className="modelos-vazio"><h2>Nenhum resultado encontrado</h2><p>Altere a busca ou o filtro de status.</p></div>

 

      )}

 

      {!carregando && modelosFiltrados.length > 0 && (

 

        <div className="modelos-lista">

 

          {modelosFiltrados.map((modelo) => (

 

            <article className="modelo-card" key={modelo.id}>

 

              <div className="modelo-card-header">

 

                <div><h2>{modelo.nome}</h2><p>{modelo.descricao || 'Sem descriÃ§Ã£o cadastrada.'}</p></div>

 

                <span className={modelo.ativo ? 'modelo-status ativo' : 'modelo-status inativo'}>{modelo.ativo ? 'Ativo' : 'Inativo'}</span>

 

              </div>

 

              <div className="modelo-detalhes">

 

                <p><strong>Tipo:</strong> {modelo.tipo}</p>

 

                <p><strong>CritÃ©rios:</strong> {modelo._count?.criterios ?? modelo.criterios?.length ?? 0}</p>

 

                <p><strong>AvaliaÃ§Ãµes:</strong> {modelo._count?.avaliacoes ?? 0}</p>

 

              </div>

 

              <div className="modelo-card-acoes">

 

                <button type="button" onClick={() => void visualizarModelo(modelo)}>Visualizar</button>

 

                <button type="button" onClick={() => void abrirAvaliacao(modelo)} disabled={!modelo.ativo || salvando || excluindo === modelo.id}>Aplicar avaliaÃ§Ã£o</button>

 

                <button type="button" onClick={() => void editarModelo(modelo)} disabled={salvando || excluindo === modelo.id}>Editar modelo</button>

 

                <button type="button" onClick={() => void excluirModelo(modelo)} disabled={salvando || excluindo === modelo.id} className="modelo-botao-excluir">

 

                  {excluindo === modelo.id ? 'Excluindo...' : 'Excluir'}

 

                </button>

 

              </div>

 

            </article>

 

          ))}

 

        </div>

 

      )}

 

      {!carregando && modelos.length > 0 && <p className="modelos-contagem">Exibindo {modelosFiltrados.length} de {modelos.length} modelo(s).</p>}

 

      {modeloVisualizando && (

 

        <div className="modelo-modal-overlay" role="presentation" onClick={() => setModeloVisualizando(null)}>

 

          <section className="modelo-modal-detalhes" role="dialog" aria-modal="true" aria-labelledby="modelo-modal-titulo" onClick={(evento) => evento.stopPropagation()}>

 

            <header className="modelo-modal-cabecalho">

 

              <div>

 

                <span className={modeloVisualizando.ativo ? 'modelo-status ativo' : 'modelo-status inativo'}>{modeloVisualizando.ativo ? 'Ativo' : 'Inativo'}</span>

 

                <h2 id="modelo-modal-titulo">{modeloVisualizando.nome}</h2>

 

                <p>{modeloVisualizando.descricao || 'Sem descriÃ§Ã£o cadastrada.'}</p>

 

              </div>

 

              <button type="button" onClick={() => setModeloVisualizando(null)} aria-label="Fechar detalhes">Ã—</button>

 

            </header>

 

            <div className="modelo-modal-resumo">

 

              <div><span>Tipo</span><strong>{modeloVisualizando.tipo}</strong></div>

 

              <div><span>CritÃ©rios</span><strong>{modeloVisualizando._count?.criterios ?? modeloVisualizando.criterios?.length ?? 0}</strong></div>

 

              <div><span>AvaliaÃ§Ãµes vinculadas</span><strong>{modeloVisualizando._count?.avaliacoes ?? 0}</strong></div>

 

            </div>

 

            <div className="modelo-modal-criterios">

 

              <h3>CritÃ©rios configurados</h3>

 

              {(!modeloVisualizando.criterios || modeloVisualizando.criterios.length === 0) ? (

 

                <p>Os critÃ©rios nÃ£o estÃ£o disponÃ­veis neste detalhe.</p>

 

              ) : modeloVisualizando.criterios.map((criterio, indice) => (

 

                <article className="modelo-modal-criterio" key={`${modeloVisualizando.id}-${indice}`}>

 

                  <div className="modelo-modal-criterio-topo"><strong>{indice + 1}. {criterio.nome}</strong><span>Peso {criterio.peso}</span></div>

 

                  {criterio.descricao && <p>{criterio.descricao}</p>}

 

                  <div className="modelo-modal-criterio-meta"><span>Resposta: {criterio.tipoResposta}</span><span>{criterio.obrigatorio ? 'ObrigatÃ³rio' : 'Opcional'}</span></div>

 

                  {['Escala', 'Selecao'].includes(criterio.tipoResposta) && criterio.opcoes?.length > 0 && (

 

                    <ul>{criterio.opcoes.map((opcao, i) => <li key={`${indice}-${i}`}>{opcao.rotulo} â€” {opcao.valor}</li>)}</ul>

 

                  )}

 

                </article>

 

              ))}

 

            </div>

 

            <footer className="modelo-modal-acoes">

 

              <button type="button" onClick={() => setModeloVisualizando(null)}>Fechar</button>

 

              <button type="button" onClick={() => { const selecionado = modeloVisualizando; setModeloVisualizando(null); void editarModelo(selecionado) }}>Editar modelo</button>

 

            </footer>

 

          </section>

 

        </div>

 

      )}

 

      {avaliacaoModelo && (

 

        <div className="modelo-modal-overlay" role="presentation" onClick={() => !salvandoAvaliacao && setAvaliacaoModelo(null)}>

 

          <section className="modelo-modal-detalhes modelo-modal-avaliacao" role="dialog" aria-modal="true" aria-labelledby="avaliacao-modal-titulo" onClick={(evento) => evento.stopPropagation()}>

 

            <header className="modelo-modal-cabecalho">

 

              <div>

 

                <span className="modelo-status ativo">Nova avaliaÃ§Ã£o individual</span>

 

                <h2 id="avaliacao-modal-titulo">{avaliacaoModelo.nome}</h2>

 

                <p>Selecione o ciclo, o colaborador e registre as respostas.</p>

 

              </div>

 

              <button type="button" onClick={() => setAvaliacaoModelo(null)} disabled={salvandoAvaliacao} aria-label="Fechar avaliaÃ§Ã£o">Ã—</button>

 

            </header>

 

            {carregandoAvaliacao ? <p role="status">Carregando colaboradores, ciclos e critÃ©rios...</p> : (

 

              <form onSubmit={salvarAvaliacaoIndividual}>

 

                <div className="modelo-campos">

 

                  <label>

 

                    Ciclo de avaliaÃ§Ã£o *

 

                    <select value={cicloSelecionado} onChange={(evento) => setCicloSelecionado(evento.target.value)} required>

 

                      <option value="">Selecione um ciclo</option>

 

                      {ciclos.map((ciclo) => <option key={ciclo.id} value={ciclo.id}>{ciclo.nome}</option>)}

 

                    </select>

 

                  </label>

 

                  <label>

 

                    Colaborador avaliado *

 

                    <select value={colaboradorSelecionado} onChange={(evento) => setColaboradorSelecionado(evento.target.value)} required>

 

                      <option value="">Selecione o colaborador</option>

 

                      {colaboradores.map((colaborador) => <option key={colaborador.id} value={colaborador.id}>{colaborador.nome}</option>)}

 

                    </select>

 

                  </label>

 

                  <label className="campo-largo">

 

                    Avaliador (opcional)

 

                    <select value={avaliadorSelecionado} onChange={(evento) => setAvaliadorSelecionado(evento.target.value)}>

 

                      <option value="">NÃ£o informado</option>

 

                      {colaboradores.map((colaborador) => <option key={colaborador.id} value={colaborador.id}>{colaborador.nome}</option>)}

 

                    </select>

 

                  </label>

 

                </div>

 

                <div className="modelo-modal-criterios">

 

                  <h3>Perguntas da avaliaÃ§Ã£o</h3>

 

                  {avaliacaoCriterios.length === 0 ? <p>Este modelo nÃ£o possui critÃ©rios cadastrados.</p> : avaliacaoCriterios.map((criterio, indice) => (

 

                    <article className="modelo-modal-criterio" key={criterio.id ?? indice}>

 

                      <strong>{indice + 1}. {criterio.nome}{criterio.obrigatorio ? ' *' : ''}</strong>

 

                      {criterio.descricao && <p>{criterio.descricao}</p>}

 

                      {criterio.tipoResposta === 'Texto' ? (

 

                        <textarea value={respostasFormulario[criterio.id ?? -1]?.valor ?? ''} onChange={(evento) => atualizarResposta(criterio.id ?? -1, 'valor', evento.target.value)} rows={3} required={criterio.obrigatorio} placeholder="Digite sua resposta..." />

 

                      ) : criterio.tipoResposta === 'SimNao' ? (

 

                        <select value={respostasFormulario[criterio.id ?? -1]?.valor ?? ''} onChange={(evento) => atualizarResposta(criterio.id ?? -1, 'valor', evento.target.value)} required={criterio.obrigatorio}>

 

                          <option value="">Selecione</option><option value="Sim">Sim</option><option value="NÃ£o">NÃ£o</option>

 

                        </select>

 

                      ) : (

 

                        <select value={respostasFormulario[criterio.id ?? -1]?.valor ?? ''} onChange={(evento) => atualizarResposta(criterio.id ?? -1, 'valor', evento.target.value)} required={criterio.obrigatorio}>

 

                          <option value="">Selecione uma pontuaÃ§Ã£o</option>

 

                          {(criterio.opcoes ?? []).map((opcao, i) => <option key={`${criterio.id}-${i}`} value={opcao.valor}>{opcao.rotulo} â€” {opcao.valor}</option>)}

 

                        </select>

 

                      )}

 

                      {criterio.tipoResposta !== 'Texto' && (

 

                        <textarea value={respostasFormulario[criterio.id ?? -1]?.comentario ?? ''} onChange={(evento) => atualizarResposta(criterio.id ?? -1, 'comentario', evento.target.value)} rows={2} placeholder="ComentÃ¡rio (opcional)" />

 

                      )}

 

                    </article>

 

                  ))}

 

                </div>

 

                <footer className="modelo-modal-acoes">

 

                  <button type="button" onClick={() => setAvaliacaoModelo(null)} disabled={salvandoAvaliacao}>Cancelar</button>

 

                  <button type="submit" disabled={salvandoAvaliacao || carregandoAvaliacao}>{salvandoAvaliacao ? 'Salvando avaliaÃ§Ã£o...' : 'Salvar avaliaÃ§Ã£o'}</button>

 

                </footer>

 

              </form>

 

            )}

 

          </section>

 

        </div>

 

      )}

 

    </section>

 

  )

 

}

 

export default ModelosAvaliacao