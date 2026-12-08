 

import { useCallback, useEffect, useState } from 'react'

 

import type { Pagina } from '../../App'

 

import './Home.css'

 

 

 

/* ========================================

 

   TIPOS

 

======================================== */

 

 

 

type Colaborador = {

 

  id: number

 

  nome: string

 

  status?: string

 

  cargo?: string

 

  setor?: string

 

}

 

 

 

type Ciclo = {

 

  id: number

 

  nome?: string

 

  titulo?: string

 

  status?: string

 

  ativo?: boolean

 

  situacao?: string

 

}

 

 

 

type ModeloAvaliacao = {

 

  id: number

 

  nome: string

 

  ativo: boolean

 

}

 

 

 

type Recurso = 'colaboradores' | 'ciclos' | 'modelos'

 

 

 

type HomeProps = {

 

  onNavigate?: (pagina: Pagina) => void

 

}

 

 

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

 

 

/* ========================================

 

   ETAPAS DO SISTEMA

 

======================================== */

 

 

 

const etapas: {

 

  numero: string

 

  titulo: string

 

  descricao: string

 

  status: string

 

  concluida: boolean

 

  pagina: Pagina

 

}[] = [

 

  {

 

    numero: '01',

 

    titulo: 'Colaboradores',

 

    descricao: 'Consulte e organize os dados da equipe.',

 

    status: 'Disponível',

 

    concluida: true,

 

    pagina: 'colaboradores',

 

  },

 

  {

 

    numero: '02',

 

    titulo: 'Estrutura organizacional',

 

    descricao: 'Visualize gestores e equipes.',

 

    status: 'Disponível',

 

    concluida: true,

 

    pagina: 'estrutura',

 

  },

 

  {

 

    numero: '03',

 

    titulo: 'Avaliação de desempenho',

 

    descricao: 'Configure modelos de avaliação.',

 

    status: 'Em configuração',

 

    concluida: false,

 

    pagina: 'modelos-avaliacao',

 

  },

 

]

 

 

 

/* ========================================

 

   FUNÇÕES AUXILIARES

 

======================================== */

 

 

 

function extrairLista<T>(dados: unknown): T[] {

 

  if (Array.isArray(dados)) {

 

    return dados as T[]

 

  }

 

 

 

  if (dados && typeof dados === 'object') {

 

    const objeto = dados as Record<string, unknown>

 

 

 

    for (const chave of [

 

      'dados',

 

      'data',

 

      'items',

 

      'colaboradores',

 

      'ciclos',

 

      'modelos',

 

    ]) {

 

      if (Array.isArray(objeto[chave])) {

 

        return objeto[chave] as T[]

 

      }

 

    }

 

  }

 

 

 

  return []

 

}

 

 

 

function statusNormalizado(valor?: string) {

 

  return (valor ?? '')

 

    .trim()

 

    .toLowerCase()

 

    .normalize('NFD')

 

    .replace(/[\u0300-\u036f]/g, '')

 

    .replace(/[\s-]+/g, '_')

 

}

 

 

 

/* ========================================

 

   DASHBOARD

 

======================================== */

 

 

 

function Home({ onNavigate }: HomeProps) {

 

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

 

  const [ciclos, setCiclos] = useState<Ciclo[]>([])

 

  const [modelos, setModelos] = useState<ModeloAvaliacao[]>([])

 

 

 

  const [carregando, setCarregando] = useState(true)

 

  const [atualizando, setAtualizando] = useState(false)

 

  const [erros, setErros] = useState<Recurso[]>([])

 

 

 

  /* ========================================

 

     CARREGAMENTO DOS DADOS

 

  ======================================== */

 

 

 

  const carregarPainel = useCallback(async (manual = false) => {

 

    const controller = new AbortController()

 

    const novosErros: Recurso[] = []

 

 

 

    if (manual) {

 

      setAtualizando(true)

 

    } else {

 

      setCarregando(true)

 

    }

 

 

 

    async function buscarDados<T>(

 

      recurso: Recurso,

 

      endpoint: string,

 

    ): Promise<T[]> {

 

      try {

 

        const resposta = await fetch(`${API_URL}${endpoint}`, {

 

          signal: controller.signal,

 

        })

 

 

 

        if (!resposta.ok) {

 

          throw new Error(`Falha HTTP ${resposta.status}`)

 

        }

 

 

 

        const dados: unknown = await resposta.json()

 

 

 

        return extrairLista<T>(dados)

 

      } catch (erro) {

 

        if (erro instanceof Error && erro.name === 'AbortError') {

 

          throw erro

 

        }

 

 

 

        novosErros.push(recurso)

 

 

 

        return []

 

      }

 

    }

 

 

 

    try {

 

      const [listaColaboradores, listaCiclos, listaModelos] =

 

        await Promise.all([

 

          buscarDados<Colaborador>(

 

            'colaboradores',

 

            '/colaboradores?limite=100',

 

          ),

 

          buscarDados<Ciclo>('ciclos', '/ciclos'),

 

          buscarDados<ModeloAvaliacao>(

 

            'modelos',

 

            '/modelos-avaliacao',

 

          ),

 

        ])

 

 

 

      if (controller.signal.aborted) return

 

 

 

      setColaboradores(listaColaboradores)

 

      setCiclos(listaCiclos)

 

      setModelos(listaModelos)

 

      setErros(novosErros)

 

    } catch (erro) {

 

      if (erro instanceof Error && erro.name === 'AbortError') {

 

        return

 

      }

 

    } finally {

 

      if (!controller.signal.aborted) {

 

        setCarregando(false)

 

        setAtualizando(false)

 

      }

 

    }

 

 

 

    return () => controller.abort()

 

  }, [])

 

 

 

  useEffect(() => {

 

    void carregarPainel()

 

  }, [carregarPainel])

 

 

 

  /* ========================================

 

     NAVEGAÇÃO

 

  ======================================== */

 

 

 

  const navegar = useCallback(

 

    (pagina: Pagina) => {

 

      if (onNavigate) {

 

        onNavigate(pagina)

 

        return

 

      }

 

 

 

      window.dispatchEvent(

 

        new CustomEvent<Pagina>('gestao:navegar', {

 

          detail: pagina,

 

        }),

 

      )

 

    },

 

    [onNavigate],

 

  )

 

 

 

  /* ========================================

 

     INDICADORES

 

  ======================================== */

 

 

 

  const erroColaboradores = erros.includes('colaboradores')

 

  const erroCiclos = erros.includes('ciclos')

 

  const erroModelos = erros.includes('modelos')

 

 

 

  const ativos = colaboradores.filter(

 

    (colaborador) =>

 

      statusNormalizado(colaborador.status) === 'ativo',

 

  ).length

 

 

 

  const inativos = colaboradores.filter(

 

    (colaborador) =>

 

      statusNormalizado(colaborador.status) === 'inativo',

 

  ).length

 

 

 

  const ciclosAtivos = ciclos.filter((ciclo) => {

 

    const status = statusNormalizado(

 

      ciclo.status || ciclo.situacao,

 

    )

 

 

 

    return (

 

      ciclo.ativo === true ||

 

      ['ativo', 'em_andamento', 'aberto'].includes(status)

 

    )

 

  }).length

 

 

 

  const modelosAtivos = modelos.filter(

 

    (modelo) => modelo.ativo === true,

 

  ).length

 

 

 

  const setores = Array.from(

 

    new Set(

 

      colaboradores

 

        .map((colaborador) => colaborador.setor?.trim())

 

        .filter((setor): setor is string => Boolean(setor)),

 

    ),

 

  )

 

 

 

  const indicadores = [

 

    {

 

      titulo: 'Total de colaboradores',

 

      valor: carregando

 

        ? '…'

 

        : erroColaboradores

 

          ? '—'

 

          : String(colaboradores.length),

 

      descricao: 'Registros retornados pelo sistema',

 

      icone: '👥',

 

    },

 

    {

 

      titulo: 'Colaboradores ativos',

 

      valor: carregando

 

        ? '…'

 

        : erroColaboradores

 

          ? '—'

 

          : String(ativos),

 

      descricao: 'Com status ativo',

 

      icone: '✓',

 

    },

 

    {

 

      titulo: 'Colaboradores inativos',

 

      valor: carregando

 

        ? '…'

 

        : erroColaboradores

 

          ? '—'

 

          : String(inativos),

 

      descricao: 'Com status inativo',

 

      icone: '○',

 

    },

 

    {

 

      titulo: 'Modelos de avaliação',

 

      valor: carregando

 

        ? '…'

 

        : erroModelos

 

          ? '—'

 

          : String(modelos.length),

 

      descricao: erroModelos

 

        ? 'Não foi possível consultar'

 

        : `${modelosAtivos} modelo(s) ativo(s)`,

 

      icone: '📋',

 

    },

 

  ]

 

 

 

  const temErro = erros.length > 0

 

 

 

  const statusCiclo = carregando

 

    ? 'Carregando'

 

    : erroCiclos

 

      ? 'Indisponível'

 

      : ciclosAtivos > 0

 

        ? 'Em andamento'

 

        : ciclos.length > 0

 

          ? 'Configurado'

 

          : 'Não iniciado'

 

 

 

  /* ========================================

 

     RENDERIZAÇÃO

 

  ======================================== */

 

 

 

  return (

 

    <div className="home">

 

      <header className="home-heading">

 

        <div className="home-heading-content">

 

          <span className="home-eyebrow">PAINEL DE GESTÃO</span>

 

 

 

          <h1>Visão geral</h1>

 

 

 

          <p>

 

            Acompanhe os indicadores e a organização dos colaboradores.

 

          </p>

 

        </div>

 

 

 

        <div className="home-heading-badge">

 

          <span className="heading-badge-icon" aria-hidden="true">

 

            ✦

 

          </span>

 

 

 

          <div>

 

            <strong>Gestão da Manutenção</strong>

 

            <span>Painel administrativo</span>

 

          </div>

 

        </div>

 

      </header>

 

 

 

      <section

 

        className="home-indicators"

 

        aria-label="Indicadores do sistema"

 

      >

 

        {indicadores.map((item) => (

 

          <article className="indicator-card" key={item.titulo}>

 

            <div className="indicator-top">

 

              <span className="indicator-title">

 

                {item.titulo}

 

              </span>

 

 

 

              <span className="indicator-icon" aria-hidden="true">

 

                {item.icone}

 

              </span>

 

            </div>

 

 

 

            <strong className="indicator-value">

 

              {item.valor}

 

            </strong>

 

 

 

            <span className="indicator-description">

 

              {item.descricao}

 

            </span>

 

          </article>

 

        ))}

 

      </section>

 

 

 

      {temErro && (

 

        <div className="home-api-warning" role="alert">

 

          <strong>Alguns dados não puderam ser carregados.</strong>

 

 

 

          <p>

 

            Falha ao consultar:{' '}

 

            {erros

 

              .map((recurso) => {

 

                const nomes: Record<Recurso, string> = {

 

                  colaboradores: 'colaboradores',

 

                  ciclos: 'ciclos de avaliação',

 

                  modelos: 'modelos de avaliação',

 

                }

 

 

 

                return nomes[recurso]

 

              })

 

              .join(', ')}

 

            . Verifique o backend e as rotas correspondentes.

 

          </p>

 

 

 

          <button

 

            type="button"

 

            onClick={() => void carregarPainel(true)}

 

            disabled={atualizando}

 

          >

 

            {atualizando ? 'Atualizando...' : 'Tentar novamente'}

 

          </button>

 

        </div>

 

      )}

 

 

 

      <section className="home-panels">

 

        <article className="home-panel cycle-panel">

 

          <div className="panel-heading">

 

            <div>

 

              <span className="panel-eyebrow">DESEMPENHO</span>

 

              <h2>Ciclo de avaliação</h2>

 

            </div>

 

 

 

            <span className="status-badge">{statusCiclo}</span>

 

          </div>

 

 

 

          <p className="panel-description">

 

            Acompanhe os ciclos de avaliação e a preparação dos

 

            formulários de desempenho da equipe.

 

          </p>

 

 

 

          <div className="cycle-placeholder">

 

            <div className="cycle-progress-heading">

 

              <span>Ciclos cadastrados</span>

 

              <strong>

 

                {carregando

 

                  ? '…'

 

                  : erroCiclos

 

                    ? '—'

 

                    : ciclos.length}

 

              </strong>

 

            </div>

 

 

 

            <div className="cycle-progress-heading">

 

              <span>Ciclos ativos</span>

 

              <strong>

 

                {carregando

 

                  ? '…'

 

                  : erroCiclos

 

                    ? '—'

 

                    : ciclosAtivos}

 

              </strong>

 

            </div>

 

 

 

            <div className="cycle-progress-heading">

 

              <span>Modelos ativos</span>

 

              <strong>

 

                {carregando

 

                  ? '…'

 

                  : erroModelos

 

                    ? '—'

 

                    : modelosAtivos}

 

              </strong>

 

            </div>

 

 

 

            <p className="cycle-helper">

 

              {erroCiclos

 

                ? 'Não foi possível consultar os ciclos. Verifique a API e tente novamente.'

 

                : ciclosAtivos > 0

 

                  ? 'Existe pelo menos um ciclo ativo. Consulte os ciclos para acompanhar a configuração.'

 

                  : ciclos.length > 0

 

                    ? 'Existem ciclos cadastrados, mas nenhum foi identificado como ativo.'

 

                    : 'Cadastre um ciclo para começar a organizar as avaliações de desempenho.'}

 

            </p>

 

 

 

            <button

 

              type="button"

 

              className="cycle-action"

 

              onClick={() => navegar('modelos-avaliacao')}

 

            >

 

              Acessar modelos de avaliação

 

              <span aria-hidden="true">→</span>

 

            </button>

 

          </div>

 

        </article>

 

 

 

        <article className="home-panel steps-panel">

 

          <div className="panel-heading">

 

            <div>

 

              <span className="panel-eyebrow">ORGANIZAÃ‡ÃƒO</span>

 

              <h2>Etapas do sistema</h2>

 

            </div>

 

          </div>

 

 

 

          <div className="next-steps">

 

            {etapas.map((etapa) => (

 

              <button

 

                type="button"

 

                className="step-item step-button"

 

                key={etapa.numero}

 

                onClick={() => navegar(etapa.pagina)}

 

                aria-label={`Acessar ${etapa.titulo}`}

 

              >

 

                <span className="step-number">

 

                  {etapa.numero}

 

                </span>

 

 

 

                <span className="step-content">

 

                  <strong>{etapa.titulo}</strong>

 

                  <span>{etapa.descricao}</span>

 

                </span>

 

 

 

                <span

 

                  className={`step-status ${

 

                    etapa.concluida ? 'step-status-ready' : ''

 

                  }`}

 

                >

 

                  {etapa.status}

 

                </span>

 

 

 

                <span className="step-arrow" aria-hidden="true">

 

                  →

 

                </span>

 

              </button>

 

            ))}

 

          </div>

 

        </article>

 

      </section>

 

 

 

      <section className="home-team">

 

        <div className="team-content">

 

          <span className="home-eyebrow">

 

            ESTRUTURA ORGANIZACIONAL

 

          </span>

 

 

 

          <h2>Visão da equipe</h2>

 

 

 

          <p>

 

            Consulte os colaboradores cadastrados e acompanhe a

 

            organização das equipes.

 

          </p>

 

 

 

          <div className="team-levels">

 

            <button

 

              type="button"

 

              className="team-level-button"

 

              onClick={() => navegar('colaboradores')}

 

            >

 

              <span className="team-level-dot" />

 

              Colaboradores

 

            </button>

 

 

 

            <span>

 

              <span className="team-level-dot" />

 

              {carregando

 

                ? 'Carregando setores…'

 

                : erroColaboradores

 

                  ? 'Setores indisponíveis'

 

                  : `${setores.length} setores identificados`}

 

            </span>

 

          </div>

 

        </div>

 

 

 

        <div className="team-decoration" aria-hidden="true">

 

          <div className="team-decoration-circle circle-one">

 

            <span>G</span>

 

          </div>

 

 

 

          <div className="team-decoration-circle circle-two">

 

            <span>C</span>

 

          </div>

 

 

 

          <div className="team-decoration-circle circle-three">

 

            <span>S</span>

 

          </div>

 

 

 

          <div className="team-decoration-circle circle-four">

 

            <span>+</span>

 

          </div>

 

        </div>

 

      </section>

 

 

 

      <footer className="home-footer">

 

        <span>Gestão da Manutenção</span>

 

        <span>

 

          Painel de acompanhamento e organização da equipe

 

        </span>

 

      </footer>

 

    </div>

 

  )

 

}

 

 

 

export default Home