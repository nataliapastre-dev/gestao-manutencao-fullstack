import { useEffect, useMemo, useState } from 'react'

 

import './Indicadores.css'

 

 

 

type Periodo = '30 dias' | '90 dias' | '12 meses'

 

 

 

type Colaborador = {

 

  id?: number | string

 

  nome?: string

 

  setor?: string

 

  status?: string

 

  statusColaborador?: string

 

  [key: string]: unknown

 

}

 

 

 

type Avaliacao = {

 

  id?: number | string

 

  status?: string

 

  statusAvaliacao?: string

 

  criadoEm?: string

 

  dataCriacao?: string

 

  colaborador?: Colaborador

 

  [key: string]: unknown

 

}

 

 

 

type Feedback = {

 

  id?: number | string

 

  criadoEm?: string

 

  atualizadoEm?: string

 

  destinatario?: Colaborador

 

  [key: string]: unknown

 

}

 

 

 

type Reuniao = {

 

  id?: number | string

 

  titulo?: string

 

  dataHora?: string

 

  status?: string

 

  statusAcao?: string

 

  colaborador?: Colaborador | string

 

  criadoEm?: string

 

  atualizadoEm?: string

 

  [key: string]: unknown

 

}

 

 

 

type IndicadorCardProps = {

 

  titulo: string

 

  valor: string

 

  descricao: string

 

  icone: string

 

  variacao?: string

 

}

 

 

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

 

 

function IndicadorCard({

 

  titulo,

 

  valor,

 

  descricao,

 

  icone,

 

  variacao,

 

}: IndicadorCardProps) {

 

  return (

 

    <article className="indicador-card">

 

      <div className="indicador-card-top">

 

        <span className="indicador-card-icon" aria-hidden="true">{icone}</span>

 

        {variacao && <span className="indicador-card-tag">{variacao}</span>}

 

      </div>

 

      <p className="indicador-card-title">{titulo}</p>

 

      <strong className="indicador-card-value">{valor}</strong>

 

      <span className="indicador-card-description">{descricao}</span>

 

    </article>

 

  )

 

}

 

 

 

function extrairLista<T>(resposta: unknown, chaves: string[] = []): T[] {

 

  if (Array.isArray(resposta)) return resposta as T[]

 

 

 

  if (resposta && typeof resposta === 'object') {

 

    const objeto = resposta as Record<string, unknown>

 

 

 

    for (const chave of chaves) {

 

      if (Array.isArray(objeto[chave])) return objeto[chave] as T[]

 

    }

 

 

 

    for (const chave of ['data', 'dados', 'items', 'resultados']) {

 

      if (Array.isArray(objeto[chave])) return objeto[chave] as T[]

 

    }

 

  }

 

 

 

  return []

 

}

 

 

 

function normalizarTexto(valor: unknown): string {

 

  return String(valor ?? '')

 

    .trim()

 

    .normalize('NFD')

 

    .replace(/[\u0300-\u036f]/g, '')

 

    .toLowerCase()

 

}

 

 

 

function obterStatus(colaborador: Colaborador): string {

 

  return String(colaborador.status ?? colaborador.statusColaborador ?? '').trim()

 

}

 

 

 

const STORAGE_KEY_REUNIOES = 'gestao-manutencao-reunioes-1a1'

 

function obterNomeColaboradorReuniao(reuniao: Reuniao): string {

  if (typeof reuniao.colaborador === 'string') return reuniao.colaborador

  return String(reuniao.colaborador?.nome ?? '')

}

 

function obterSetorColaboradorReuniao(reuniao: Reuniao, colaboradores: Colaborador[]): string {

  if (typeof reuniao.colaborador === 'object' && reuniao.colaborador?.setor) {

    return String(reuniao.colaborador.setor).trim()

  }

  const nome = normalizarTexto(obterNomeColaboradorReuniao(reuniao))

  const cadastro = colaboradores.find((item) => normalizarTexto(item.nome) === nome)

  return String(cadastro?.setor ?? '').trim()

}

 

function obterDataReuniao(reuniao: Reuniao): Date | null {

  // A API utiliza dataHora; os registros antigos do navegador utilizam data + horario.

  const local = reuniao as Reuniao & { data?: string; horario?: string }

  const valor = reuniao.dataHora || (local.data ? `${local.data}T${local.horario || '09:00'}:00` : '')

  if (!valor) return null

  const data = new Date(valor)

  return Number.isNaN(data.getTime()) ? null : data

}

 

function carregarReunioesLocaisIndicadores(): Reuniao[] {

  try {

    if (typeof window === 'undefined') return []

    const conteudo = window.localStorage.getItem(STORAGE_KEY_REUNIOES)

    if (!conteudo) return []

    const itens: unknown = JSON.parse(conteudo)

    if (!Array.isArray(itens)) return []

    return itens

      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))

      .map((item) => {

        const data = String(item.data ?? '')

        const horario = String(item.horario ?? '09:00')

        return {

          id: item.id as string | number | undefined,

          titulo: String(item.pauta ?? item.titulo ?? 'ReuniÃ£o 1:1'),

          dataHora: String(item.dataHora ?? (data ? `${data}T${horario}:00` : '')),

          status: String(item.status ?? 'Agendada'),

          statusAcao: String(item.statusAcao ?? 'Pendente'),

          colaborador: String(item.colaborador ?? ''),

          criadoEm: String(item.criadoEm ?? ''),

        }

      })

      .filter((item) => Boolean(obterNomeColaboradorReuniao(item) && obterDataReuniao(item)))

  } catch (erro) {

    console.error('NÃ£o foi possÃ­vel ler as reuniÃµes locais para os indicadores:', erro)

    return []

  }

}

 

function chaveReuniao(reuniao: Reuniao): string {

  const data = obterDataReuniao(reuniao)?.toISOString().slice(0, 16) ?? ''

  return `${normalizarTexto(obterNomeColaboradorReuniao(reuniao))}|${data}|${normalizarTexto(reuniao.titulo)}`

}

 

function dataDentroDoPeriodo(data: Date | null, periodo: Periodo): boolean {

 

  if (!data) return false

 

 

 

  const agora = new Date()

 

  const inicio = new Date(agora)

 

 

 

  if (periodo === '30 dias') {

 

    inicio.setDate(agora.getDate() - 30)

 

  } else if (periodo === '90 dias') {

 

    inicio.setDate(agora.getDate() - 90)

 

  } else {

 

    inicio.setFullYear(agora.getFullYear() - 1)

 

  }

 

 

 

  return data >= inicio && data <= agora

 

}

 

 

 

function Indicadores() {

 

  const [periodo, setPeriodo] = useState<Periodo>('30 dias')

 

  const [setor, setSetor] = useState('Todos os setores')

 

 

 

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

 

  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([])

 

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])

 

  const [reunioes, setReunioes] = useState<Reuniao[]>([])

 

 

 

  const [carregando, setCarregando] = useState(true)

 

  const [erros, setErros] = useState<string[]>([])

 

 

 

  useEffect(() => {

 

    const controller = new AbortController()

 

 

 

    async function carregarDados() {

 

      setCarregando(true)

 

      setErros([])

 

 

 

      const novasFalhas: string[] = []

 

 

 

      const requisicoes = [

 

        {

 

          nome: 'colaboradores',

 

          url: `${API_URL}/colaboradores?limite=100`,

 

          salvar: (dados: unknown) =>

 

            setColaboradores(extrairLista<Colaborador>(dados, ['colaboradores'])),

 

        },

 

        {

 

          nome: 'avaliaÃ§Ãµes',

 

          url: `${API_URL}/avaliacoes`,

 

          salvar: (dados: unknown) =>

 

            setAvaliacoes(extrairLista<Avaliacao>(dados, ['avaliacoes'])),

 

        },

 

        {

 

          nome: 'feedbacks',

 

          url: `${API_URL}/feedback`,

 

          salvar: (dados: unknown) =>

 

            setFeedbacks(extrairLista<Feedback>(dados, ['feedbacks'])),

 

        },

 

        {

 

          nome: 'reuniÃµes 1:1',

 

          url: `${API_URL}/reunioes`,

 

          salvar: (dados: unknown) => {

            const reunioesAPI = extrairLista<Reuniao>(dados, ['reunioes'])

            const reunioesLocais = carregarReunioesLocaisIndicadores()

            const chavesAPI = new Set(reunioesAPI.map(chaveReuniao))

            const locaisAindaNaoSincronizados = reunioesLocais.filter((item) => !chavesAPI.has(chaveReuniao(item)))

            setReunioes([...reunioesAPI, ...locaisAindaNaoSincronizados])

          },

 

        },

 

      ]

 

 

 

      await Promise.all(requisicoes.map(async (item) => {

 

        try {

 

          const resposta = await fetch(item.url, { signal: controller.signal })

 

 

 

          if (!resposta.ok) {

 

            throw new Error(`HTTP ${resposta.status}`)

 

          }

 

 

 

          const dados: unknown = await resposta.json()

 

          item.salvar(dados)

 

        } catch (erro) {

 

          if (erro instanceof Error && erro.name === 'AbortError') return

 

 

 

          novasFalhas.push(`${item.nome}: ${

 

            erro instanceof Error ? erro.message : 'erro ao consultar a API'

 

          }`)

          if (item.nome === 'reuniÃµes 1:1') {

            setReunioes(carregarReunioesLocaisIndicadores())

          }

 

        }

 

      }))

 

 

 

      if (!controller.signal.aborted) {

 

        setErros(novasFalhas)

 

        setCarregando(false)

 

      }

 

    }

 

 

 

    carregarDados()

 

    return () => controller.abort()

 

  }, [])

 

 

 

  const setores = useMemo(() => {

 

    const nomes = colaboradores

 

      .map((colaborador) => String(colaborador.setor ?? '').trim())

 

      .filter(Boolean)

 

 

 

    return ['Todos os setores', ...Array.from(new Set(nomes)).sort((a, b) =>

 

      a.localeCompare(b, 'pt-BR'),

 

    )]

 

  }, [colaboradores])

 

 

 

  const colaboradoresAtivos = useMemo(() => colaboradores.filter((colaborador) => {

 

    const ativo = normalizarTexto(obterStatus(colaborador)) === 'ativo'

 

    const setorCorresponde = setor === 'Todos os setores' || colaborador.setor === setor

 

    return ativo && setorCorresponde

 

  }).length, [colaboradores, setor])

 

 

 

  const avaliacoesConcluidas = useMemo(() => avaliacoes.filter((avaliacao) => {

 

    const status = normalizarTexto(avaliacao.status ?? avaliacao.statusAvaliacao)

 

    const setorColaborador = String(avaliacao.colaborador?.setor ?? '').trim()

 

    const setorCorresponde = setor === 'Todos os setores' || setorColaborador === setor

 

    return status === 'concluida' && setorCorresponde

 

  }), [avaliacoes, setor])

 

 

 

  const feedbacksFiltrados = useMemo(() => feedbacks.filter((feedback) => {

 

    const setorDestinatario = String(feedback.destinatario?.setor ?? '').trim()

 

    return setor === 'Todos os setores' || setorDestinatario === setor

 

  }), [feedbacks, setor])

 

 

 

  // As reuniÃµes sÃ£o filtradas pelo perÃ­odo selecionado e pelo setor do colaborador.

 

  const reunioesFiltradas = useMemo(() => reunioes.filter((reuniao) => {

    const setorColaborador = obterSetorColaboradorReuniao(reuniao, colaboradores)

    const setorCorresponde = setor === 'Todos os setores' || setorColaborador === setor

    const periodoCorresponde = dataDentroDoPeriodo(obterDataReuniao(reuniao), periodo)

    return setorCorresponde && periodoCorresponde

  }), [reunioes, colaboradores, periodo, setor])

 

 

 

  const reunioesRealizadas = useMemo(() => reunioesFiltradas.filter((reuniao) =>

 

    normalizarTexto(reuniao.status) === 'realizada',

 

  ), [reunioesFiltradas])

 

 

 

  const acoesPendentes = useMemo(() => reunioesFiltradas.filter((reuniao) =>

 

    normalizarTexto(reuniao.statusAcao) === 'pendente',

 

  ).length, [reunioesFiltradas])

 

 

 

  const acoesEmAndamento = useMemo(() => reunioesFiltradas.filter((reuniao) =>

 

    ['em andamento', 'emandamento'].includes(normalizarTexto(reuniao.statusAcao)),

 

  ).length, [reunioesFiltradas])

 

 

 

  const acoesConcluidas = useMemo(() => reunioesFiltradas.filter((reuniao) =>

 

    ['concluida', 'concluido'].includes(normalizarTexto(reuniao.statusAcao)),

 

  ).length, [reunioesFiltradas])

 

 

 

  const totalAcoes = acoesPendentes + acoesEmAndamento + acoesConcluidas

 

  const percentualAcoesConcluidas = totalAcoes > 0

 

    ? Math.round((acoesConcluidas / totalAcoes) * 100)

 

    : 0

 

 

 

  const desempenhoPorSetor = useMemo(() => {

 

    const totais = new Map<string, number>()

 

 

 

    for (const avaliacao of avaliacoesConcluidas) {

 

      const nomeSetor = String(avaliacao.colaborador?.setor ?? '').trim() || 'Sem setor informado'

 

      totais.set(nomeSetor, (totais.get(nomeSetor) ?? 0) + 1)

 

    }

 

 

 

    return Array.from(totais.entries())

 

      .map(([nome, total]) => ({ nome, total }))

 

      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt-BR'))

 

  }, [avaliacoesConcluidas])

 

 

 

  const maiorTotalSetor = Math.max(1, ...desempenhoPorSetor.map((item) => item.total))

 

 

 

  const erroReunioes = erros.some((erro) => erro.startsWith('reuniÃµes 1:1:'))

 

 

 

  const cards: IndicadorCardProps[] = [

 

    {

 

      titulo: 'Colaboradores ativos',

 

      valor: carregando ? '...' : erros.some((erro) => erro.startsWith('colaboradores:'))

 

        ? 'â€”' : String(colaboradoresAtivos),

 

      descricao: 'Colaboradores com status Ativo',

 

      icone: 'ðŸ‘¥',

 

    },

 

    {

 

      titulo: 'AvaliaÃ§Ãµes realizadas',

 

      valor: carregando ? '...' : erros.some((erro) => erro.startsWith('avaliaÃ§Ãµes:'))

 

        ? 'â€”' : String(avaliacoesConcluidas.length),

 

      descricao: 'AvaliaÃ§Ãµes com status ConcluÃ­da',

 

      icone: 'â­',

 

    },

 

    {

 

      titulo: 'Feedbacks registrados',

 

      valor: carregando ? '...' : erros.some((erro) => erro.startsWith('feedbacks:'))

 

        ? 'â€”' : String(feedbacksFiltrados.length),

 

      descricao: 'Feedbacks cadastrados para o setor selecionado',

 

      icone: 'ðŸ’¬',

 

    },

 

    {

 

      titulo: 'ReuniÃµes 1:1 realizadas',

 

      valor: carregando ? '...' : erroReunioes ? 'â€”' : String(reunioesRealizadas.length),

 

      descricao: `No perÃ­odo selecionado Â· ${reunioesFiltradas.length} reuniÃ£o(Ãµes)`,

 

      icone: 'ðŸ“…',

 

    },

 

  ]

 

 

 

  return (

 

    <section className="indicadores-page">

 

      <header className="indicadores-header">

 

        <div>

 

          <span className="indicadores-eyebrow">ANÃLISES</span>

 

          <h1>Indicadores</h1>

 

          <p>

 

            Acompanhe os principais indicadores de pessoas, desempenho e

 

            desenvolvimento da equipe.

 

          </p>

 

        </div>

 

 

 

        <div className="indicadores-filtros">

 

          <label>

 

            <span>PerÃ­odo</span>

 

            <select value={periodo} onChange={(event) => setPeriodo(event.target.value as Periodo)}>

 

              <option value="30 dias">Ãšltimos 30 dias</option>

 

              <option value="90 dias">Ãšltimos 90 dias</option>

 

              <option value="12 meses">Ãšltimos 12 meses</option>

 

            </select>

 

          </label>

 

 

 

          <label>

 

            <span>Setor</span>

 

            <select value={setor} onChange={(event) => setSetor(event.target.value)}>

 

              {setores.map((nomeSetor) => (

 

                <option key={nomeSetor} value={nomeSetor}>{nomeSetor}</option>

 

              ))}

 

            </select>

 

          </label>

 

        </div>

 

      </header>

 

 

 

      <div className="indicadores-notice" role="status">

 

        <span className="indicadores-notice-icon" aria-hidden="true">i</span>

 

        <p>

 

          {carregando

 

            ? 'Carregando indicadores diretamente da API...'

 

            : erros.length > 0

 

              ? `Alguns dados nÃ£o puderam ser carregados: ${erros.join(' | ')}`

 

              : 'Colaboradores, avaliaÃ§Ãµes, feedbacks e reuniÃµes 1:1 conectados Ã  API.'}

 

        </p>

 

      </div>

 

 

 

      <div className="indicadores-section-heading">

 

        <div>

 

          <h2>VisÃ£o geral</h2>

 

          <p>

 

            Resumo dos principais dados do perÃ­odo: {periodo.toLowerCase()} Â· {setor}

 

          </p>

 

        </div>

 

      </div>

 

 

 

      <div className="indicadores-cards-grid">

 

        {cards.map((card) => <IndicadorCard key={card.titulo} {...card} />)}

 

      </div>

 

 

 

      <div className="indicadores-panels-grid">

 

        <article className="indicadores-panel">

 

          <div className="indicadores-panel-heading">

 

            <div>

 

              <h2>Desempenho por setor</h2>

 

              <p>Quantidade de avaliaÃ§Ãµes concluÃ­das por Ã¡rea</p>

 

            </div>

 

            <span className="indicadores-panel-icon" aria-hidden="true">â–¥</span>

 

          </div>

 

 

 

          {carregando ? (

 

            <div className="indicadores-empty">

 

              <strong>Carregando avaliaÃ§Ãµes...</strong>

 

            </div>

 

          ) : erros.some((erro) => erro.startsWith('avaliaÃ§Ãµes:')) ? (

 

            <div className="indicadores-empty">

 

              <strong>NÃ£o foi possÃ­vel carregar as avaliaÃ§Ãµes</strong>

 

              <p>Verifique se a API de avaliaÃ§Ãµes estÃ¡ disponÃ­vel.</p>

 

            </div>

 

          ) : desempenhoPorSetor.length === 0 ? (

 

            <div className="indicadores-empty">

 

              <span className="indicadores-empty-icon" aria-hidden="true">â–¤</span>

 

              <strong>NÃ£o hÃ¡ avaliaÃ§Ãµes concluÃ­das para exibir</strong>

 

              <p>Quando houver avaliaÃ§Ãµes concluÃ­das no setor selecionado, os totais aparecerÃ£o aqui.</p>

 

            </div>

 

          ) : (

 

            <div className="indicadores-action-status">

 

              {desempenhoPorSetor.map((item) => (

 

                <div className="indicadores-status-row" key={item.nome}>

 

                  <span>{item.nome}</span>

 

                  <strong>{item.total}</strong>

 

                  <div

 

                    role="progressbar"

 

                    aria-label={`AvaliaÃ§Ãµes concluÃ­das em ${item.nome}`}

 

                    aria-valuemin={0}

 

                    aria-valuemax={maiorTotalSetor}

 

                    aria-valuenow={item.total}

 

                    style={{

 

                      width: '100%',

 

                      height: 8,

 

                      borderRadius: 99,

 

                      background: '#eeeeee',

 

                      overflow: 'hidden',

 

                      gridColumn: '1 / -1',

 

                    }}

 

                  >

 

                    <div style={{

 

                      width: `${(item.total / maiorTotalSetor) * 100}%`,

 

                      height: '100%',

 

                      borderRadius: 99,

 

                      background: '#f28c28',

 

                    }} />

 

                  </div>

 

                </div>

 

              ))}

 

            </div>

 

          )}

 

        </article>

 

 

 

        <article className="indicadores-panel">

 

          <div className="indicadores-panel-heading">

 

            <div>

 

              <h2>Acompanhamento das aÃ§Ãµes</h2>

 

              <p>Andamento dos planos de aÃ§Ã£o das reuniÃµes 1:1</p>

 

            </div>

 

            <span className="indicadores-panel-icon" aria-hidden="true">âœ“</span>

 

          </div>

 

 

 

          {carregando ? (

 

            <div className="indicadores-empty"><strong>Carregando aÃ§Ãµes...</strong></div>

 

          ) : erroReunioes ? (

 

            <div className="indicadores-empty">

 

              <strong>NÃ£o foi possÃ­vel carregar as reuniÃµes</strong>

 

              <p>Verifique se a rota GET /reunioes estÃ¡ disponÃ­vel na API.</p>

 

            </div>

 

          ) : (

 

            <div className="indicadores-action-status">

 

              <div className="indicadores-status-row">

 

                <span><i className="status-dot status-pendente" />Pendentes</span>

 

                <strong>{acoesPendentes}</strong>

 

              </div>

 

              <div className="indicadores-status-row">

 

                <span><i className="status-dot status-andamento" />Em andamento</span>

 

                <strong>{acoesEmAndamento}</strong>

 

              </div>

 

              <div className="indicadores-status-row">

 

                <span><i className="status-dot status-concluida" />ConcluÃ­das</span>

 

                <strong>{acoesConcluidas}</strong>

 

              </div>

 

              <p className="indicadores-helper">

 

                {totalAcoes > 0

 

                  ? `${percentualAcoesConcluidas}% das aÃ§Ãµes estÃ£o concluÃ­das no perÃ­odo e setor selecionados.`

 

                  : 'Ainda nÃ£o hÃ¡ aÃ§Ãµes registradas no perÃ­odo e setor selecionados.'}

 

              </p>

 

            </div>

 

          )}

 

        </article>

 

      </div>

 

 

 

      <article className="indicadores-panel indicadores-panel-full">

 

        <div className="indicadores-panel-heading">

 

          <div>

 

            <h2>EvoluÃ§Ã£o das reuniÃµes</h2>

 

            <p>ReuniÃµes realizadas no perÃ­odo selecionado</p>

 

          </div>

 

          <span className="indicadores-panel-icon" aria-hidden="true">â†—</span>

 

        </div>

 

 

 

        {carregando ? (

 

          <div className="indicadores-empty indicadores-empty-large">

 

            <strong>Carregando histÃ³rico de reuniÃµes...</strong>

 

          </div>

 

        ) : erroReunioes ? (

 

          <div className="indicadores-empty indicadores-empty-large">

 

            <strong>HistÃ³rico indisponÃ­vel</strong>

 

            <p>NÃ£o foi possÃ­vel consultar a API de reuniÃµes.</p>

 

          </div>

 

        ) : reunioesRealizadas.length === 0 ? (

 

          <div className="indicadores-empty indicadores-empty-large">

 

            <span className="indicadores-empty-icon" aria-hidden="true">âŒ</span>

 

            <strong>Nenhuma reuniÃ£o realizada neste perÃ­odo</strong>

 

            <p>Quando houver reuniÃµes concluÃ­das, elas serÃ£o contabilizadas aqui.</p>

 

          </div>

 

        ) : (

 

          <div className="indicadores-action-status">

 

            {reunioesRealizadas

 

              .slice()

 

              .sort((a, b) => (obterDataReuniao(a)?.getTime() ?? 0) - (obterDataReuniao(b)?.getTime() ?? 0))

 

              .map((reuniao) => (

 

                <div className="indicadores-status-row" key={String(reuniao.id ?? `${reuniao.titulo}-${reuniao.dataHora}`)}>

 

                  <span>

 

                    {obterDataReuniao(reuniao)?.toLocaleDateString('pt-BR')} Â· {obterNomeColaboradorReuniao(reuniao) || reuniao.titulo || 'ReuniÃ£o 1:1'}

 

                  </span>

 

                  <strong>Realizada</strong>

 

                </div>

 

              ))}

 

          </div>

 

        )}

 

      </article>

 

    </section>

 

  )

 

}

 

 

 

export default Indicadores