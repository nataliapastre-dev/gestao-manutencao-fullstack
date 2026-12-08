import { useEffect, useMemo, useState } from 'react'

 

import type { FormEvent } from 'react'

 

import './Reunioes.css'

 

// 1. TIPOS E MODELOS DE DADOS

 

type StatusReuniao = 'Agendada' | 'Realizada' | 'Cancelada'

 

type TipoReuniao = 'Acompanhamento' | 'Feedback' | 'Desenvolvimento' | 'Alinhamento' | 'Outro'

 

type StatusAcao = 'Pendente' | 'Em andamento' | 'ConcluÃ­da'

 

type MetaDesenvolvimento = { id: string; colaborador: string; meta: string; competencia: string; prazo: string; status: StatusAcao; observacoes: string; criadaEm: string }

 

type Reuniao = {

 

  id: string

 

  colaborador: string

 

  gestor: string

 

  tipo: TipoReuniao

 

  data: string

 

  horario: string

 

  duracao: string

 

  local: string

 

  pauta: string

 

  assuntos: string

 

  preparacao: string

 

  lembreteMinutos: number

 

  anotacoes: string

 

  pontosPositivos: string

 

  pontosMelhoria: string

 

  combinados: string

 

  statusAcao: StatusAcao

 

  responsavelAcao: string

 

  prazoAcao: string

 

  proximaReuniao: string

 

  status: StatusReuniao

 

  criadoEm: string

 

}

 

type FormularioReuniao = Omit<Reuniao, 'id' | 'criadoEm'>

 

// 2. CONSTANTES E CONFIGURAÃ‡Ã•ES

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

const METAS_STORAGE_KEY = 'gestao-manutencao-metas-desenvolvimento'

 

const modelosPauta: Record<string, { pauta: string; assuntos: string }> = {

 

  'Acompanhamento de rotina': { pauta: 'Acompanhamento de rotina e atividades', assuntos: 'Como estÃ¡ a rotina de trabalho?\nQuais atividades estÃ£o fluindo bem?\nExiste algum impedimento ou necessidade de apoio?' },

 

  'Feedback': { pauta: 'Feedback e alinhamento de expectativas', assuntos: 'Pontos positivos observados\nOportunidades de melhoria\nExpectativas e prÃ³ximos passos' },

 

  'Desenvolvimento profissional': { pauta: 'Desenvolvimento profissional e carreira', assuntos: 'Interesses de carreira\nCompetÃªncias que deseja desenvolver\nTreinamentos ou experiÃªncias necessÃ¡rios' },

 

  'Bem-estar e clima': { pauta: 'Bem-estar, motivaÃ§Ã£o e clima', assuntos: 'Como estÃ¡ se sentindo no trabalho?\nComo estÃ¡ a relaÃ§Ã£o com a equipe?\nO que poderia melhorar no ambiente de trabalho?' },

 

  'Metas e resultados': { pauta: 'Acompanhamento de metas e resultados', assuntos: 'Resultados alcanÃ§ados\nDificuldades encontradas\nPrioridades atÃ© a prÃ³xima conversa' }

 

}

 

const formularioInicial: FormularioReuniao = {

 

  colaborador: '', gestor: '', tipo: 'Acompanhamento', data: '', horario: '',

 

  duracao: '30 minutos', local: '', pauta: '', assuntos: '', preparacao: '',

 

  lembreteMinutos: 15, anotacoes: '', pontosPositivos: '', pontosMelhoria: '',

 

  combinados: '', statusAcao: 'Pendente', responsavelAcao: '', prazoAcao: '', proximaReuniao: '',

 

  status: 'Agendada',

 

}

 

// 3. FUNÃ‡Ã•ES AUXILIARES

 

function dataHoje(): string {

 

  const hoje = new Date()

 

  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`

 

}

 

function formatarData(data: string): string {

 

  if (!data) return 'â€”'

 

  const [ano, mes, dia] = data.split('-')

 

  return `${dia}/${mes}/${ano}`

 

}

 

function dataLocalISO(valor: string | null | undefined): string {

 

  if (!valor) return ''

 

  const data = new Date(valor)

 

  if (Number.isNaN(data.getTime())) return ''

 

  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`

 

}

 

function horaLocal(valor: string | null | undefined): string {

 

  if (!valor) return '09:00'

 

  const data = new Date(valor)

 

  if (Number.isNaN(data.getTime())) return '09:00'

 

  return `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`

 

}

 

function dataParaAPI(valor: string): string | null {

 

  if (!valor) return null

 

  return `${valor}T12:00:00.000Z`

 

}

 

type ReuniaoAPI = {

 

  id: number | string

 

  titulo?: string

 

  dataHora: string

 

  duracaoMinutos?: number

 

  tipo?: string

 

  local?: string | null

 

  pauta?: string | null

 

  assuntos?: string | null

 

  preparacao?: string | null

 

  lembreteMinutos?: number

 

  anotacoes?: string | null

 

  pontosPositivos?: string | null

 

  pontosMelhoria?: string | null

 

  combinados?: string | null

 

  statusAcao?: string

 

  responsavelAcao?: string | null

 

  prazoAcao?: string | null

 

  proximaReuniao?: string | null

 

  status?: string

 

  criadoEm?: string

 

  gestor?: { nome?: string }

 

  colaborador?: { nome?: string }

 

}

 

function normalizarReuniaoAPI(item: ReuniaoAPI): Reuniao {

 

  const minutos = Number(item.duracaoMinutos || 30)

 

  const dataHora = item.dataHora || new Date().toISOString()

 

  return {

 

    id: String(item.id),

 

    colaborador: item.colaborador?.nome || '',

 

    gestor: item.gestor?.nome || '',

 

    tipo: (item.tipo || 'Acompanhamento') as TipoReuniao,

 

    data: dataLocalISO(dataHora),

 

    horario: horaLocal(dataHora),

 

    duracao: `${minutos} minutos`,

 

    local: item.local || '',

 

    pauta: item.pauta || item.titulo || '',

 

    assuntos: item.assuntos || '',

 

    preparacao: item.preparacao || '',

 

    lembreteMinutos: Number(item.lembreteMinutos ?? 15),

 

    anotacoes: item.anotacoes || '',

 

    pontosPositivos: item.pontosPositivos || '',

 

    pontosMelhoria: item.pontosMelhoria || '',

 

    combinados: item.combinados || '',

 

    statusAcao: (item.statusAcao || 'Pendente') as StatusAcao,

 

    responsavelAcao: item.responsavelAcao || '',

 

    prazoAcao: dataLocalISO(item.prazoAcao),

 

    proximaReuniao: dataLocalISO(item.proximaReuniao),

 

    status: (item.status || 'Agendada') as StatusReuniao,

 

    criadoEm: item.criadoEm || new Date().toISOString(),

 

  }

 

}

 

function payloadReuniao(reuniao: FormularioReuniao) {

 

  const minutos = Number.parseInt(reuniao.duracao, 10) || 30

 

  return {

 

    titulo: reuniao.pauta.trim() || `ReuniÃ£o 1:1 - ${reuniao.colaborador.trim()}`,

 

    colaborador: reuniao.colaborador.trim(),

 

    gestor: reuniao.gestor.trim(),

 

    tipo: reuniao.tipo,

 

    dataHora: new Date(`${reuniao.data}T${reuniao.horario}:00`).toISOString(),

 

    duracaoMinutos: minutos,

 

    local: reuniao.local,

 

    pauta: reuniao.pauta,

 

    assuntos: reuniao.assuntos,

 

    preparacao: reuniao.preparacao,

 

    lembreteMinutos: reuniao.lembreteMinutos,

 

    anotacoes: reuniao.anotacoes,

 

    pontosPositivos: reuniao.pontosPositivos,

 

    pontosMelhoria: reuniao.pontosMelhoria,

 

    combinados: reuniao.combinados,

 

    statusAcao: reuniao.statusAcao,

 

    responsavelAcao: reuniao.responsavelAcao,

 

    ...(dataParaAPI(reuniao.prazoAcao) ? { prazoAcao: dataParaAPI(reuniao.prazoAcao) } : {}),

 

    ...(dataParaAPI(reuniao.proximaReuniao) ? { proximaReuniao: dataParaAPI(reuniao.proximaReuniao) } : {}),

 

    status: reuniao.status,

 

  }

 

}

 

async function respostaAPI<T>(resposta: Response): Promise<T> {

 

  const dados = await resposta.json().catch(() => ({}))

 

  if (!resposta.ok) {

 

    const mensagem = dados && typeof dados === 'object' && 'mensagem' in dados

 

      ? String((dados as { mensagem: unknown }).mensagem)

 

      : `Erro HTTP ${resposta.status}`

 

    throw new Error(mensagem)

 

  }

 

  return dados as T

 

}

 

function carregarMetas(): MetaDesenvolvimento[] {

 

  try {

 

    const dados = localStorage.getItem(METAS_STORAGE_KEY)

 

    if (!dados) return []

 

    const itens: unknown = JSON.parse(dados)

 

    if (!Array.isArray(itens)) return []

 

    return itens.filter((item): item is MetaDesenvolvimento => Boolean(item && typeof item === 'object' && 'id' in item && 'colaborador' in item && 'meta' in item))

 

  } catch (error) { console.error('NÃ£o foi possÃ­vel carregar as metas:', error); return [] }

 

}

 

function escaparICS(valor: string): string {

 

  return valor.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

 

}

 

// 4. INTEGRAÃ‡ÃƒO COM CALENDÃRIO (.ICS)

 

function baixarEventoCalendario(reuniao: Reuniao) {

 

  const inicio = new Date(`${reuniao.data}T${reuniao.horario}:00`)

 

  const minutos = Number.parseInt(reuniao.duracao, 10) || 30

 

  const fim = new Date(inicio.getTime() + minutos * 60000)

 

  const utc = (data: Date) => data.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

 

  const descricao = [

 

    `Colaborador: ${reuniao.colaborador}`,

 

    `Gestor: ${reuniao.gestor || 'NÃ£o informado'}`,

 

    `Tipo: ${reuniao.tipo}`,

 

    `Pauta: ${reuniao.pauta}`,

 

    reuniao.assuntos ? `Assuntos: ${reuniao.assuntos}` : '',

 

    reuniao.local ? `Local/link: ${reuniao.local}` : '',

 

  ].filter(Boolean).join('\\n')

 

  const alarme = reuniao.lembreteMinutos > 0

 

    ? `BEGIN:VALARM\r\nTRIGGER:-PT${reuniao.lembreteMinutos}M\r\nACTION:DISPLAY\r\nDESCRIPTION:Lembrete de reuniÃ£o 1:1\r\nEND:VALARM\r\n`

 

    : ''

 

  const conteudo = [

 

    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gestao da Manutencao//Reunioes 1:1//PT-BR',

 

    'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${reuniao.id}@gestao-manutencao`,

 

    `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(inicio)}`, `DTEND:${utc(fim)}`,

 

    `SUMMARY:${escaparICS(`ReuniÃ£o 1:1 - ${reuniao.colaborador}`)}`,

 

    `DESCRIPTION:${escaparICS(descricao)}`,

 

    ...(reuniao.local ? [`LOCATION:${escaparICS(reuniao.local)}`] : []),

 

    alarme.trimEnd(), 'END:VEVENT', 'END:VCALENDAR',

 

  ].filter(Boolean).join('\r\n')

 

  const arquivo = new Blob([conteudo], { type: 'text/calendar;charset=utf-8' })

 

  const url = URL.createObjectURL(arquivo)

 

  const link = document.createElement('a')

 

  link.href = url

 

  link.download = `reuniao-1a1-${reuniao.data}-${reuniao.colaborador.replace(/\s+/g, '-')}.ics`

 

  document.body.appendChild(link)

 

  link.click()

 

  link.remove()

 

  URL.revokeObjectURL(url)

 

}

 

// 5. COMPONENTE PRINCIPAL

 

function Reunioes() {

 

  // 5.1 Estados da tela e do formulÃ¡rio

 

  const [reunioes, setReunioes] = useState<Reuniao[]>([])

 

  const [carregandoReunioes, setCarregandoReunioes] = useState(true)

 

  const [modalAberto, setModalAberto] = useState(false)

 

  const [reuniaoSelecionada, setReuniaoSelecionada] = useState<Reuniao | null>(null)

 

  const [formulario, setFormulario] = useState<FormularioReuniao>(formularioInicial)

 

  const [busca, setBusca] = useState('')

 

  const [filtroStatus, setFiltroStatus] = useState('Todas')

 

  const [abaAtiva, setAbaAtiva] = useState<'todas' | 'proximas' | 'historico' | 'calendario' | 'planos' | 'desenvolvimento'>('todas')

 

  const [mesCalendario, setMesCalendario] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))

 

  const [erro, setErro] = useState('')

 

  const [aviso, setAviso] = useState('')

 

  const [metas, setMetas] = useState<MetaDesenvolvimento[]>(carregarMetas)

 

  const [colaboradorHistorico, setColaboradorHistorico] = useState('')

 

  const [metaColaborador, setMetaColaborador] = useState('')

 

  const [metaTexto, setMetaTexto] = useState('')

 

  const [metaCompetencia, setMetaCompetencia] = useState('')

 

  const [metaPrazo, setMetaPrazo] = useState('')

 

  const [metaObservacoes, setMetaObservacoes] = useState('')

 

  const [modeloSelecionado, setModeloSelecionado] = useState('')

 

  useEffect(() => {

    let ativo = true

 

    async function carregarDaAPI() {

      setCarregandoReunioes(true)

      setAviso('')

 

      try {

        const resposta = await fetch(`${API_URL}/reunioes`, {

          headers: { Accept: 'application/json' },

        })

        const dados = await respostaAPI<ReuniaoAPI[]>(resposta)

 

        if (ativo) {

          setReunioes(Array.isArray(dados) ? dados.map(normalizarReuniaoAPI) : [])

        }

      } catch (erro) {

        console.error('Falha ao carregar reuniÃµes pela API:', erro)

        if (ativo) {

          setReunioes([])

          setAviso(erro instanceof Error

            ? `NÃ£o foi possÃ­vel carregar as reuniÃµes do servidor: ${erro.message}`

            : `NÃ£o foi possÃ­vel carregar as reuniÃµes do servidor. Confira se o backend estÃ¡ ativo em ${API_URL}.`)

        }

      } finally {

        if (ativo) setCarregandoReunioes(false)

      }

    }

 

    void carregarDaAPI()

    return () => { ativo = false }

  }, [])

 

  useEffect(() => {

 

    try { localStorage.setItem(METAS_STORAGE_KEY, JSON.stringify(metas)) }

 

    catch (error) { console.error('NÃ£o foi possÃ­vel salvar as metas:', error); setAviso('NÃ£o foi possÃ­vel salvar as metas no navegador.') }

 

  }, [metas])

 

  // 5.2 Indicadores, filtros e listas derivadas

 

  const reunioesFiltradas = useMemo(() => {

 

    const termo = busca.trim().toLocaleLowerCase('pt-BR')

 

    return reunioes.filter((item) => {

 

      const texto = [item.colaborador, item.gestor, item.pauta, item.tipo].join(' ').toLocaleLowerCase('pt-BR')

 

      const correspondeBusca = !termo || texto.includes(termo)

 

      const correspondeStatus = filtroStatus === 'Todas' || item.status === filtroStatus

 

      const dataHora = `${item.data}T${item.horario}`

 

      const correspondeAba =

 

        abaAtiva === 'todas' ||

 

        (abaAtiva === 'proximas' && item.status === 'Agendada' && dataHora >= `${dataHoje()}T${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`) ||

 

        (abaAtiva === 'historico' && (item.status !== 'Agendada' || dataHora < new Date().toISOString().slice(0, 16)))

 

      return correspondeBusca && correspondeStatus && correspondeAba

 

    }).sort((a, b) => `${a.data}T${a.horario}`.localeCompare(`${b.data}T${b.horario}`))

 

  }, [reunioes, busca, filtroStatus, abaAtiva])

 

  const totalAgendadas = reunioes.filter((item) => item.status === 'Agendada').length

 

  const totalRealizadas = reunioes.filter((item) => item.status === 'Realizada').length

 

  const totalCanceladas = reunioes.filter((item) => item.status === 'Cancelada').length

 

  const acoes = reunioes.filter((item) => item.combinados.trim())

 

  const totalAcoesConcluidas = acoes.filter((item) => item.statusAcao === 'ConcluÃ­da').length

 

  const acoesAtrasadas = acoes.filter((item) => item.statusAcao !== 'ConcluÃ­da' && item.prazoAcao && item.prazoAcao < dataHoje())

 

  const percentualAcoes = acoes.length ? Math.round((totalAcoesConcluidas / acoes.length) * 100) : 0

 

  const historicoColaborador = colaboradorHistorico ? reunioes.filter((item) => item.colaborador.toLocaleLowerCase('pt-BR') === colaboradorHistorico.toLocaleLowerCase('pt-BR')).sort((a, b) => `${b.data}T${b.horario}`.localeCompare(`${a.data}T${a.horario}`)) : []

 

  const agoraISO = `${dataHoje()}T${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`

 

  const proximasReunioes = reunioes

 

    .filter((item) => item.status === 'Agendada' && `${item.data}T${item.horario}` >= agoraISO)

 

    .sort((a, b) => `${a.data}T${a.horario}`.localeCompare(`${b.data}T${b.horario}`))

 

    .slice(0, 5)

 

  // 5.3 Abertura e ediÃ§Ã£o do formulÃ¡rio

 

  function abrirNovaReuniao() {

 

    setReuniaoSelecionada(null)

 

    setFormulario({ ...formularioInicial, data: dataHoje() })

 

    setErro(''); setAviso(''); setModeloSelecionado(''); setModalAberto(true)

 

  }

 

  function abrirEdicao(reuniao: Reuniao) {

 

    setReuniaoSelecionada(reuniao)

 

    const { id: _id, criadoEm: _criadoEm, ...dados } = reuniao

 

    setFormulario({ ...formularioInicial, ...dados })

 

    setErro(''); setAviso(''); setModeloSelecionado(''); setModalAberto(true)

 

  }

 

  function atualizarCampo<K extends keyof FormularioReuniao>(campo: K, valor: FormularioReuniao[K]) {

 

    setFormulario((atual) => ({ ...atual, [campo]: valor }))

 

  }

 

  // 5.4 Cadastro, atualizaÃ§Ã£o, exclusÃ£o e status

 

  async function salvarReuniao(event: FormEvent<HTMLFormElement>) {

 

    event.preventDefault()

 

    setErro('')

 

    setAviso('')

 

    if (!formulario.colaborador.trim() || !formulario.gestor.trim() || !formulario.data || !formulario.horario || !formulario.pauta.trim()) {

 

      setErro('Preencha colaborador, gestor, data, horÃ¡rio e objetivo da reuniÃ£o.')

 

      return

 

    }

 

    if (formulario.prazoAcao && formulario.prazoAcao < formulario.data) {

 

      setErro('O prazo do plano de aÃ§Ã£o nÃ£o pode ser anterior Ã  data da reuniÃ£o.')

 

      return

 

    }

 

    if (formulario.proximaReuniao && formulario.proximaReuniao < formulario.data) {

 

      setErro('A prÃ³xima reuniÃ£o deve ser marcada para a mesma data ou uma data posterior.')

 

      return

 

    }

 

    const dataHoraReuniao = new Date(`${formulario.data}T${formulario.horario}:00`)

 

    const reuniaoNoPassado = dataHoraReuniao.getTime() < Date.now()

 

    if (!reuniaoSelecionada && reuniaoNoPassado && formulario.status === 'Agendada') {

 

      setErro('Esse horÃ¡rio jÃ¡ passou. Se a conversa aconteceu, altere o status para Realizada.')

 

      return

 

    }

 

    try {

 

      const editando = Boolean(reuniaoSelecionada)

 

      const url = editando

 

        ? `${API_URL}/reunioes/${reuniaoSelecionada!.id}`

 

        : `${API_URL}/reunioes`

 

      const resposta = await fetch(url, {

 

        method: editando ? 'PUT' : 'POST',

 

        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },

 

        body: JSON.stringify(payloadReuniao(formulario)),

 

      })

 

      await respostaAPI<ReuniaoAPI>(resposta)

 

      const atualizada = await respostaAPI<ReuniaoAPI[]>(await fetch(`${API_URL}/reunioes`))

 

      setReunioes(atualizada.map(normalizarReuniaoAPI))

 

      setModalAberto(false)

 

      setReuniaoSelecionada(null)

 

      setFormulario(formularioInicial)

 

      setAviso(editando ? 'ReuniÃ£o atualizada com sucesso.' : 'ReuniÃ£o cadastrada com sucesso.')

 

    } catch (erro) {

 

      console.error('Falha ao salvar reuniÃ£o:', erro)

 

      setErro(erro instanceof Error ? erro.message : 'NÃ£o foi possÃ­vel salvar a reuniÃ£o no servidor.')

 

    }

 

  }

 

  async function excluirReuniao(id: string) {

 

    const confirmar = window.confirm('Deseja realmente excluir esta reuniÃ£o? Esta aÃ§Ã£o nÃ£o poderÃ¡ ser desfeita.')

 

    if (!confirmar) return

 

    try {

 

      await respostaAPI<{ mensagem: string }>(await fetch(`${API_URL}/reunioes/${id}`, { method: 'DELETE' }))

 

      setReunioes((atuais) => atuais.filter((item) => item.id !== id))

 

      setAviso('ReuniÃ£o excluÃ­da com sucesso.')

 

    } catch (erro) {

 

      console.error('Falha ao excluir reuniÃ£o:', erro)

 

      setAviso(erro instanceof Error ? erro.message : 'NÃ£o foi possÃ­vel excluir a reuniÃ£o no servidor.')

 

    }

 

  }

 

  async function atualizarReuniaoNoServidor(reuniao: Reuniao, alteracoes: Partial<FormularioReuniao>) {

 

    const { id: _id, criadoEm: _criadoEm, ...dadosAtuais } = reuniao

 

    const dados = { ...dadosAtuais, ...alteracoes }

 

    try {

 

      const resposta = await fetch(`${API_URL}/reunioes/${reuniao.id}`, {

 

        method: 'PUT',

 

        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },

 

        body: JSON.stringify(payloadReuniao(dados)),

 

      })

 

      const atualizada = await respostaAPI<ReuniaoAPI>(resposta)

 

      setReunioes((atuais) => atuais.map((item) => item.id === reuniao.id ? normalizarReuniaoAPI(atualizada) : item))

 

      setAviso('ReuniÃ£o atualizada com sucesso.')

 

    } catch (erro) {

 

      console.error('Falha ao atualizar reuniÃ£o:', erro)

 

      setAviso(erro instanceof Error ? erro.message : 'NÃ£o foi possÃ­vel atualizar a reuniÃ£o no servidor.')

 

    }

 

  }

 

  function alterarStatus(reuniao: Reuniao, status: StatusReuniao) {

 

    void atualizarReuniaoNoServidor(reuniao, { status })

 

  }

 

  function salvarMeta(event: FormEvent<HTMLFormElement>) {

 

    event.preventDefault()

 

    if (!metaColaborador.trim() || !metaTexto.trim() || !metaPrazo) return

 

    setMetas((atuais) => [...atuais, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, colaborador: metaColaborador.trim(), meta: metaTexto.trim(), competencia: metaCompetencia.trim(), prazo: metaPrazo, status: 'Pendente', observacoes: metaObservacoes.trim(), criadaEm: new Date().toISOString() }])

 

    setMetaColaborador(''); setMetaTexto(''); setMetaCompetencia(''); setMetaPrazo(''); setMetaObservacoes('')

 

  }

 

  function atualizarStatusMeta(id: string, status: StatusAcao) { setMetas((atuais) => atuais.map((meta) => meta.id === id ? { ...meta, status } : meta)) }

 

  function excluirMeta(id: string) { if (window.confirm('Deseja excluir esta meta de desenvolvimento?')) setMetas((atuais) => atuais.filter((meta) => meta.id !== id)) }

 

  function aplicarModelo(nome: string) {

 

    setModeloSelecionado(nome)

 

    const modelo = modelosPauta[nome]

 

    if (modelo) setFormulario((atual) => ({ ...atual, pauta: modelo.pauta, assuntos: modelo.assuntos }))

 

  }

 

  // 5.5 NavegaÃ§Ã£o e montagem do calendÃ¡rio

 

  function mudarMes(direcao: number) {

 

    setMesCalendario((atual) => new Date(atual.getFullYear(), atual.getMonth() + direcao, 1))

 

  }

 

  const primeiroDia = new Date(mesCalendario.getFullYear(), mesCalendario.getMonth(), 1)

 

  const deslocamento = (primeiroDia.getDay() + 6) % 7

 

  const diasNoMes = new Date(mesCalendario.getFullYear(), mesCalendario.getMonth() + 1, 0).getDate()

 

  const celulasCalendario = [...Array(deslocamento).fill(null), ...Array.from({ length: diasNoMes }, (_, i) => i + 1)]

 

  while (celulasCalendario.length % 7) celulasCalendario.push(null)

 

  // 6. RENDERIZAÃ‡ÃƒO DA PÃGINA

 

  return (

 

    <section className="reunioes-page">

 

      <div className="reunioes-heading">

 

        <div><span className="reunioes-eyebrow">DESENVOLVIMENTO DE PESSOAS</span><h1>ReuniÃµes 1:1</h1><p>Organize conversas individuais, registre combinados e acompanhe os prÃ³ximos passos.</p></div>

 

        <button className="reunioes-primary-button" type="button" onClick={abrirNovaReuniao}>ï¼‹ Nova reuniÃ£o</button>

 

      </div>

 

      {/* Indicadores gerais */}

 

      <div className="reunioes-metrics">

 

        <article className="reunioes-metric-card"><span className="reunioes-metric-icon orange">â–£</span><div><span>Agendadas</span><strong>{totalAgendadas}</strong></div></article>

 

        <article className="reunioes-metric-card"><span className="reunioes-metric-icon green">âœ“</span><div><span>Realizadas</span><strong>{totalRealizadas}</strong></div></article>

 

        <article className="reunioes-metric-card"><span className="reunioes-metric-icon gray">â€”</span><div><span>Canceladas</span><strong>{totalCanceladas}</strong></div></article>

 

        <article className="reunioes-metric-card"><span className="reunioes-metric-icon purple">â—Ž</span><div><span>Total de reuniÃµes</span><strong>{reunioes.length}</strong></div></article><article className="reunioes-metric-card"><span className="reunioes-metric-icon green">âœ“</span><div><span>AÃ§Ãµes concluÃ­das</span><strong>{percentualAcoes}%</strong></div></article>

 

      </div>

 

      {/* Abas, pesquisa e filtros */}

 

      <div className="reunioes-toolbar">

 

        <div className="reunioes-tabs" role="tablist" aria-label="VisualizaÃ§Ã£o das reuniÃµes">

 

          <button type="button" className={abaAtiva === 'todas' ? 'active' : ''} onClick={() => setAbaAtiva('todas')}>Todas</button>

 

          <button type="button" className={abaAtiva === 'proximas' ? 'active' : ''} onClick={() => setAbaAtiva('proximas')}>Agendadas</button>

 

          <button type="button" className={abaAtiva === 'historico' ? 'active' : ''} onClick={() => setAbaAtiva('historico')}>HistÃ³rico</button>

 

          <button type="button" className={abaAtiva === 'calendario' ? 'active' : ''} onClick={() => setAbaAtiva('calendario')}>CalendÃ¡rio</button>

 

          <button type="button" className={abaAtiva === 'planos' ? 'active' : ''} onClick={() => setAbaAtiva('planos')}>Planos de aÃ§Ã£o</button>

 

          <button type="button" className={abaAtiva === 'desenvolvimento' ? 'active' : ''} onClick={() => setAbaAtiva('desenvolvimento')}>Desenvolvimento</button>

 

        </div>

 

        {!['calendario', 'planos', 'desenvolvimento'].includes(abaAtiva) && <div className="reunioes-filters">

 

          <label className="reunioes-search"><span aria-hidden="true">âŒ•</span><input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar colaborador ou pauta..." /></label>

 

          <select value={filtroStatus} onChange={(event) => setFiltroStatus(event.target.value)} aria-label="Filtrar por status"><option value="Todas">Todos os status</option><option value="Agendada">Agendada</option><option value="Realizada">Realizada</option><option value="Cancelada">Cancelada</option></select>

 

        </div>}

 

      </div>

 

      {aviso && <p className="reunioes-form-error" role="alert">{aviso}</p>}

 

      {carregandoReunioes && <p className="reunioes-form-hint">Carregando reuniÃµes do servidor...</p>}

 

      {/* ConteÃºdo principal: calendÃ¡rio ou lista */}

 

      {abaAtiva === 'planos' ? (

 

        <section className="reunioes-extra-panel">

 

          <div className="reunioes-extra-heading"><div><h2>Planos de aÃ§Ã£o</h2><p>Acompanhe os combinados definidos nas conversas individuais.</p></div><div className="reunioes-action-summary"><strong>{acoes.length}</strong><span>aÃ§Ãµes registradas</span><strong>{acoesAtrasadas.length}</strong><span>em atraso</span></div></div>

 

          <div className="reunioes-progress-track"><span style={{ width: `${percentualAcoes}%` }} /></div><p className="reunioes-progress-label">{percentualAcoes}% das aÃ§Ãµes concluÃ­das ({totalAcoesConcluidas} de {acoes.length})</p>

 

          {acoes.length === 0 ? <div className="reunioes-empty"><h2>Nenhum plano de aÃ§Ã£o registrado</h2><p>Inclua combinados no cadastro de uma reuniÃ£o para acompanhÃ¡-los aqui.</p></div> : acoes.map((item) => <article className="reunioes-action-card" key={item.id}>

 

            <div className="reunioes-action-card-main"><div><strong>{item.combinados}</strong><span>{item.colaborador} Â· ReuniÃ£o de {formatarData(item.data)}</span><small>ResponsÃ¡vel: {item.responsavelAcao || item.gestor || 'NÃ£o definido'} Â· Prazo: {formatarData(item.prazoAcao)}</small></div><span className={`reunioes-action-status ${item.statusAcao === 'ConcluÃ­da' ? 'done' : item.statusAcao === 'Em andamento' ? 'progress' : 'pending'}`}>{item.prazoAcao && item.prazoAcao < dataHoje() && item.statusAcao !== 'ConcluÃ­da' ? 'Atrasada' : item.statusAcao}</span></div>

 

            <div className="reunioes-action-controls"><select value={item.statusAcao || 'Pendente'} onChange={(e) => void atualizarReuniaoNoServidor(item, { statusAcao: e.target.value as StatusAcao })}><option>Pendente</option><option>Em andamento</option><option>ConcluÃ­da</option></select><button type="button" className="reunioes-secondary-button" onClick={() => abrirEdicao(item)}>Editar reuniÃ£o</button></div>

 

          </article>)}

 

        </section>

 

      ) : abaAtiva === 'desenvolvimento' ? (

 

        <section className="reunioes-extra-panel">

 

          <div className="reunioes-extra-heading"><div><h2>Metas e desenvolvimento</h2><p>Defina objetivos individuais e acompanhe o desenvolvimento de cada pessoa.</p></div></div>

 

          <form className="reunioes-goal-form" onSubmit={salvarMeta}><h3>Nova meta de desenvolvimento</h3><div className="reunioes-form-grid">

 

            <label>Colaborador *<input value={metaColaborador} onChange={(e) => setMetaColaborador(e.target.value)} placeholder="Nome do colaborador" required /></label>

 

            <label>CompetÃªncia<input value={metaCompetencia} onChange={(e) => setMetaCompetencia(e.target.value)} placeholder="Ex.: comunicaÃ§Ã£o, lideranÃ§a, tÃ©cnica" /></label>

 

            <label className="reunioes-field-full">Objetivo / meta *<input value={metaTexto} onChange={(e) => setMetaTexto(e.target.value)} placeholder="Descreva o que deverÃ¡ ser desenvolvido" required /></label>

 

            <label>Prazo *<input type="date" min={dataHoje()} value={metaPrazo} onChange={(e) => setMetaPrazo(e.target.value)} required /></label>

 

            <label className="reunioes-field-full">ObservaÃ§Ãµes<textarea rows={2} value={metaObservacoes} onChange={(e) => setMetaObservacoes(e.target.value)} placeholder="AÃ§Ãµes de apoio, cursos ou recursos necessÃ¡rios..." /></label>

 

          </div><button className="reunioes-primary-button" type="submit">ï¼‹ Adicionar meta</button></form>

 

          <div className="reunioes-goals-list">{metas.length === 0 ? <div className="reunioes-empty"><h2>Nenhuma meta cadastrada</h2><p>Cadastre a primeira meta para iniciar o acompanhamento.</p></div> : metas.map((meta) => <article className="reunioes-goal-card" key={meta.id}><div><strong>{meta.meta}</strong><span>{meta.colaborador} {meta.competencia ? `Â· ${meta.competencia}` : ''}</span><small>Prazo: {formatarData(meta.prazo)} {meta.observacoes ? `Â· ${meta.observacoes}` : ''}</small></div><div className="reunioes-action-controls"><select value={meta.status} onChange={(e) => atualizarStatusMeta(meta.id, e.target.value as StatusAcao)}><option>Pendente</option><option>Em andamento</option><option>ConcluÃ­da</option></select><button type="button" className="reunioes-icon-delete" onClick={() => excluirMeta(meta.id)} aria-label="Excluir meta">Excluir</button></div></article>)}</div>

 

        </section>

 

      ) : abaAtiva === 'calendario' ? (

 

        <div className="reunioes-calendar-layout">

 

          <section className="reunioes-calendar">

 

            <div className="reunioes-calendar-header"><button type="button" onClick={() => mudarMes(-1)} aria-label="MÃªs anterior">â€¹</button><h2>{mesCalendario.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2><button type="button" onClick={() => mudarMes(1)} aria-label="PrÃ³ximo mÃªs">â€º</button></div>

 

            <div className="reunioes-calendar-grid">{['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'SÃ¡b', 'Dom'].map((dia) => <strong className="reunioes-calendar-weekday" key={dia}>{dia}</strong>)}{celulasCalendario.map((dia, indice) => {

 

              const data = dia ? `${mesCalendario.getFullYear()}-${String(mesCalendario.getMonth() + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}` : ''

 

              const eventos = dia ? reunioes.filter((item) => item.data === data && item.status !== 'Cancelada') : []

 

              return <div className={`reunioes-calendar-day ${data === dataHoje() ? 'today' : ''} ${!dia ? 'muted' : ''}`} key={`${data || 'vazio'}-${indice}`}><span>{dia || ''}</span>{eventos.slice(0, 2).map((evento) => <button key={evento.id} type="button" className="reunioes-calendar-event" title={`${evento.horario} - ${evento.colaborador}`} onClick={() => abrirEdicao(evento)}>{evento.horario} {evento.colaborador}</button>)}{eventos.length > 2 && <small>+{eventos.length - 2} mais</small>}</div>

 

            })}</div>

 

          </section>

 

          <aside className="reunioes-upcoming">

 

            <h3>PrÃ³ximas reuniÃµes</h3><p className="reunioes-muted">Seus prÃ³ximos compromissos agendados</p>

 

            {proximasReunioes.length ? proximasReunioes.map((item) => <article className="reunioes-upcoming-item" key={item.id}><strong>{item.colaborador}</strong><span>{formatarData(item.data)} Ã s {item.horario}</span><small>{item.gestor} Â· Lembrete: {item.lembreteMinutos ? `${item.lembreteMinutos} min antes` : 'desativado'}</small><button type="button" onClick={() => baixarEventoCalendario(item)}>Adicionar ao calendÃ¡rio â†—</button></article>) : <p className="reunioes-muted">Nenhuma reuniÃ£o futura agendada.</p>}

 

          </aside>

 

        </div>

 

      ) : (

 

        <div className="reunioes-list">

 

          {carregandoReunioes ? <div className="reunioes-empty"><h2>Carregando reuniÃµes...</h2><p>Buscando os registros no banco de dados.</p></div> : reunioesFiltradas.length === 0 ? <div className="reunioes-empty"><span className="reunioes-empty-icon">â–£</span><h2>Nenhuma reuniÃ£o encontrada</h2><p>Cadastre uma reuniÃ£o 1:1 para comeÃ§ar a organizar os acompanhamentos.</p><button className="reunioes-primary-button" type="button" onClick={abrirNovaReuniao}>Agendar primeira reuniÃ£o</button></div> :

 

            reunioesFiltradas.map((item) => <article className="reuniao-card" key={item.id}>

 

              <div className="reuniao-date"><strong>{item.data.slice(8, 10)}</strong><span>{new Date(`${item.data}T12:00:00`).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div>

 

              <div className="reuniao-main"><div className="reuniao-card-top"><div><h3>{item.colaborador}</h3><p>{item.pauta}</p></div><span className={`reuniao-status ${item.status.toLowerCase()}`}>{item.status}</span></div>

 

                <div className="reuniao-meta"><span>â—· {item.horario}</span><span>â—‰ {item.duracao}</span><span>Gestor: {item.gestor}</span><span>{item.tipo}</span>{item.local && <span>Local: {item.local}</span>}{item.combinados && <span>AÃ§Ã£o: {item.statusAcao || 'Pendente'}</span>}{item.prazoAcao && <span>Prazo: {formatarData(item.prazoAcao)}</span>}</div>

 

                {item.combinados && <div className="reuniao-agreement"><strong>PrÃ³ximo passo:</strong> {item.combinados}</div>}

 

              </div>

 

              <div className="reuniao-actions"><button type="button" onClick={() => setColaboradorHistorico(item.colaborador)} title="HistÃ³rico do colaborador" aria-label="HistÃ³rico do colaborador">â—·</button><button type="button" onClick={() => abrirEdicao(item)} title="Editar" aria-label="Editar reuniÃ£o">âœŽ</button><button type="button" onClick={() => baixarEventoCalendario(item)} title="Adicionar ao Google Agenda ou Outlook" aria-label="Adicionar ao calendÃ¡rio">â–£</button>{item.status === 'Agendada' && <button type="button" onClick={() => alterarStatus(item, 'Realizada')} title="Marcar como realizada">âœ“</button>}<button type="button" onClick={() => excluirReuniao(item.id)} title="Excluir" aria-label="Excluir reuniÃ£o">âŒ«</button></div>

 

            </article>)}

 

        </div>

 

      )}

 

      {colaboradorHistorico && <div className="reunioes-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setColaboradorHistorico('') }}>

 

        <section className="reunioes-modal reunioes-history-modal" role="dialog" aria-modal="true" aria-labelledby="historico-title">

 

          <div className="reunioes-modal-header"><div><span className="reunioes-eyebrow">ACOMPANHAMENTO INDIVIDUAL</span><h2 id="historico-title">HistÃ³rico de {colaboradorHistorico}</h2><p>ReuniÃµes anteriores, feedbacks e combinados registrados.</p></div><button type="button" className="reunioes-modal-close" onClick={() => setColaboradorHistorico('')} aria-label="Fechar">Ã—</button></div>

 

          <div className="reunioes-history-list">{historicoColaborador.map((item) => <article className="reunioes-history-item" key={item.id}><div><strong>{formatarData(item.data)} Â· {item.horario}</strong><span>{item.tipo} Â· {item.status}</span><p>{item.pauta}</p>{item.anotacoes && <small>{item.anotacoes}</small>}{item.combinados && <small><b>Combinado:</b> {item.combinados} Â· {item.statusAcao || 'Pendente'}</small>}</div><button type="button" className="reunioes-secondary-button" onClick={() => { setColaboradorHistorico(''); abrirEdicao(item) }}>Abrir registro</button></article>)}</div>

 

        </section>

 

      </div>}

 

      {/* Modal de criaÃ§Ã£o e ediÃ§Ã£o */}

 

      {modalAberto && <div className="reunioes-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalAberto(false) }}>

 

        <section className="reunioes-modal" role="dialog" aria-modal="true" aria-labelledby="reunioes-modal-title">

 

          <div className="reunioes-modal-header"><div><span className="reunioes-eyebrow">ACOMPANHAMENTO INDIVIDUAL</span><h2 id="reunioes-modal-title">{reuniaoSelecionada ? 'Editar reuniÃ£o' : 'Agendar reuniÃ£o 1:1'}</h2><p>Planeje a conversa, configure o lembrete e registre os acompanhamentos.</p></div><button type="button" className="reunioes-modal-close" onClick={() => setModalAberto(false)} aria-label="Fechar">Ã—</button></div>

 

          <form onSubmit={salvarReuniao}>

 

            <div className="reunioes-form-section"><h3>1. InformaÃ§Ãµes da reuniÃ£o</h3><div className="reunioes-form-grid">

 

              <label>Colaborador *<input value={formulario.colaborador} onChange={(e) => atualizarCampo('colaborador', e.target.value)} placeholder="Nome do colaborador" required /></label>

 

              <label>Gestor responsÃ¡vel *<input value={formulario.gestor} onChange={(e) => atualizarCampo('gestor', e.target.value)} placeholder="Nome do gestor" required /></label>

 

              <label>Modelo de pauta<select value={modeloSelecionado} onChange={(e) => aplicarModelo(e.target.value)}><option value="">Escolha um modelo (opcional)</option>{Object.keys(modelosPauta).map((nome) => <option key={nome}>{nome}</option>)}</select></label><label>Tipo de reuniÃ£o<select value={formulario.tipo} onChange={(e) => atualizarCampo('tipo', e.target.value as TipoReuniao)}><option>Acompanhamento</option><option>Feedback</option><option>Desenvolvimento</option><option>Alinhamento</option><option>Outro</option></select></label>

 

              <label>Status<select value={formulario.status} onChange={(e) => atualizarCampo('status', e.target.value as StatusReuniao)}><option>Agendada</option><option>Realizada</option><option>Cancelada</option></select></label>

 

              <label>Data *<input type="date" value={formulario.data} onChange={(e) => atualizarCampo('data', e.target.value)} required /></label>

 

              <label>HorÃ¡rio *<input type="time" value={formulario.horario} onChange={(e) => atualizarCampo('horario', e.target.value)} required /></label>

 

              <label>DuraÃ§Ã£o<select value={formulario.duracao} onChange={(e) => atualizarCampo('duracao', e.target.value)}><option>15 minutos</option><option>30 minutos</option><option>45 minutos</option><option>60 minutos</option><option>90 minutos</option></select></label>

 

              <label>Local ou link da reuniÃ£o<input value={formulario.local} onChange={(e) => atualizarCampo('local', e.target.value)} placeholder="Sala, endereÃ§o ou link de videochamada" /></label>

 

              <label className="reunioes-field-full">Objetivo / pauta principal *<input value={formulario.pauta} onChange={(e) => atualizarCampo('pauta', e.target.value)} placeholder="Ex.: acompanhamento, alinhamento de metas..." required /></label>

 

              <label className="reunioes-field-full">Assuntos que precisam ser abordados<textarea rows={2} value={formulario.assuntos} onChange={(e) => atualizarCampo('assuntos', e.target.value)} placeholder="Liste os tÃ³picos que o gestor e o colaborador devem conversar..." /></label>

 

              <label className="reunioes-field-full">PreparaÃ§Ã£o / observaÃ§Ãµes prÃ©vias<textarea rows={2} value={formulario.preparacao} onChange={(e) => atualizarCampo('preparacao', e.target.value)} placeholder="InformaÃ§Ãµes para o gestor revisar antes da reuniÃ£o..." /></label>

 

            </div></div>

 

            <div className="reunioes-form-section"><h3>2. Lembrete do gestor</h3><div className="reunioes-form-grid">

 

              <label className="reunioes-field-full">Avisar com antecedÃªncia<select value={formulario.lembreteMinutos} onChange={(e) => atualizarCampo('lembreteMinutos', Number(e.target.value))}><option value={0}>Sem lembrete no calendÃ¡rio</option><option value={15}>15 minutos antes</option><option value={30}>30 minutos antes</option><option value={60}>1 hora antes</option><option value={1440}>1 dia antes</option></select></label>

 

            </div><p className="reunioes-form-hint">Ao salvar, use â€œAdicionar ao calendÃ¡rioâ€ para baixar um convite compatÃ­vel com Google Agenda e Outlook, com o alerta configurado. O aviso externo depende da importaÃ§Ã£o do convite no calendÃ¡rio do gestor.</p></div>

 

            <div className="reunioes-form-section"><h3>3. Registro e plano de aÃ§Ã£o</h3><div className="reunioes-form-grid">

 

              <label className="reunioes-field-full">AnotaÃ§Ãµes da conversa<textarea rows={3} value={formulario.anotacoes} onChange={(e) => atualizarCampo('anotacoes', e.target.value)} placeholder="Registre os principais pontos conversados..." /></label>

 

              <label>Pontos positivos<textarea rows={2} value={formulario.pontosPositivos} onChange={(e) => atualizarCampo('pontosPositivos', e.target.value)} placeholder="Destaques e conquistas..." /></label>

 

              <label>Pontos de melhoria<textarea rows={2} value={formulario.pontosMelhoria} onChange={(e) => atualizarCampo('pontosMelhoria', e.target.value)} placeholder="Oportunidades de desenvolvimento..." /></label>

 

              <label className="reunioes-field-full">Combinados / plano de aÃ§Ã£o<textarea rows={3} value={formulario.combinados} onChange={(e) => atualizarCampo('combinados', e.target.value)} placeholder="Quais aÃ§Ãµes ficaram definidas?" /></label>

 

              <label>Status da aÃ§Ã£o<select value={formulario.statusAcao || 'Pendente'} onChange={(e) => atualizarCampo('statusAcao', e.target.value as StatusAcao)}><option>Pendente</option><option>Em andamento</option><option>ConcluÃ­da</option></select></label><label>ResponsÃ¡vel pela aÃ§Ã£o<input value={formulario.responsavelAcao} onChange={(e) => atualizarCampo('responsavelAcao', e.target.value)} placeholder="Quem ficarÃ¡ responsÃ¡vel?" /></label>

 

              <label>Prazo do combinado<input type="date" value={formulario.prazoAcao} onChange={(e) => atualizarCampo('prazoAcao', e.target.value)} /></label>

 

              <label className="reunioes-field-full">Data sugerida para prÃ³xima reuniÃ£o<input type="date" min={formulario.data || dataHoje()} value={formulario.proximaReuniao} onChange={(e) => atualizarCampo('proximaReuniao', e.target.value)} /></label>

 

            </div></div>

 

            {erro && <p className="reunioes-form-error" role="alert">{erro}</p>}

 

            <div className="reunioes-modal-footer"><button type="button" className="reunioes-secondary-button" onClick={() => setModalAberto(false)}>Cancelar</button><button type="submit" className="reunioes-primary-button">{reuniaoSelecionada ? 'Salvar alteraÃ§Ãµes' : 'Salvar reuniÃ£o'}</button></div>

 

          </form>

 

        </section>

 

      </div>}

 

    </section>

 

  )

 

}

 

export default Reunioes