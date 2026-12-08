import { useCallback, useEffect, useMemo, useState } from 'react'

 

 

 

import './AvaliacoesDesempenho.css'

 

 

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

 

 

type OpcaoCriterio = {

 

 

 

  id?: number

 

 

 

  nome?: string

 

 

 

  descricao?: string | null

 

 

 

  valor?: number | null

 

 

 

  nota?: number | null

 

 

 

  ordem?: number

 

 

 

}

 

 

 

type Criterio = {

 

 

 

  id: number

 

 

 

  nome: string

 

 

 

  descricao?: string | null

 

 

 

  peso: number

 

 

 

  obrigatorio: boolean

 

 

 

  ordem?: number

 

 

 

  opcoes?: OpcaoCriterio[]

 

 

 

}

 

 

 

type Resposta = {

 

 

 

  id?: number

 

 

 

  criterioId: number

 

 

 

  nota: number | null

 

 

 

  comentario: string | null

 

 

 

  criterio?: Criterio

 

 

 

}

 

 

 

type PessoaResumo = {

 

 

 

  id: number

 

 

 

  nome: string

 

 

 

  cargo?: string | null

 

 

 

  setor?: string | null

 

 

 

}

 

 

 

type CicloResumo = {

 

 

 

  id: number

 

 

 

  nome: string

 

 

 

  descricao?: string | null

 

 

 

  dataInicio?: string

 

 

 

  dataFim?: string

 

 

 

  prazo?: string

 

 

 

}

 

 

 

type ModeloResumo = {

 

 

 

  id: number

 

 

 

  nome: string

 

 

 

  descricao?: string | null

 

 

 

  criterios?: Criterio[]

 

 

 

}

 

 

 

type Avaliacao = {

 

 

 

  id: number

 

 

 

  cicloId: number

 

 

 

  colaboradorId: number

 

 

 

  avaliadorId: number | null

 

 

 

  modeloId: number | null

 

 

 

  status: string

 

 

 

  notaFinal: number | null

 

 

 

  comentarioGeral?: string | null

 

 

 

  criadoEm?: string

 

 

 

  atualizadoEm?: string

 

 

 

  colaborador: PessoaResumo

 

 

 

  avaliador?: PessoaResumo | null

 

 

 

  ciclo: CicloResumo

 

 

 

  modelo?: ModeloResumo | null

 

 

 

  respostas: Resposta[]

 

 

 

}

 

 

 

type RespostaFormulario = {

 

 

 

  nota: string

 

 

 

  comentario: string

 

 

 

}

 

 

 

type FiltroStatus = 'Todas' | 'Pendente' | 'Em andamento' | 'ConcluÃ­da' | 'Cancelada'

 

 

 

const STATUS: FiltroStatus[] = [

 

 

 

  'Todas',

 

 

 

  'Pendente',

 

 

 

  'Em andamento',

 

 

 

  'ConcluÃ­da',

 

 

 

  'Cancelada',

 

 

 

]

 

 

 

function formatarData(valor?: string) {

 

 

 

  if (!valor) return 'â€”'

 

 

 

  const data = new Date(valor)

 

 

 

  if (Number.isNaN(data.getTime())) return 'â€”'

 

 

 

  return data.toLocaleDateString('pt-BR')

 

 

 

}

 

 

 

function obterMensagemErro(dados: unknown, fallback: string) {

 

 

 

  if (

 

 

 

    dados &&

 

 

 

    typeof dados === 'object' &&

 

 

 

    'mensagem' in dados &&

 

 

 

    typeof (dados as { mensagem?: unknown }).mensagem === 'string'

 

 

 

  ) {

 

 

 

    return (dados as { mensagem: string }).mensagem

 

 

 

  }

 

 

 

  return fallback

 

 

 

}

 

 

 

function AvaliacoesDesempenho() {

 

 

 

  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([])

 

 

 

  const [avaliacaoSelecionada, setAvaliacaoSelecionada] = useState<Avaliacao | null>(null)

 

  const [editandoConcluida, setEditandoConcluida] = useState(false)

 

 

 

  const [respostasFormulario, setRespostasFormulario] = useState<Record<number, RespostaFormulario>>({})

 

 

 

  const [comentarioGeral, setComentarioGeral] = useState('')

 

 

 

  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todas')

 

 

 

  const [busca, setBusca] = useState('')

 

 

 

  const [carregando, setCarregando] = useState(true)

 

 

 

  const [salvando, setSalvando] = useState(false)

 

 

 

  const [excluindoId, setExcluindoId] = useState<number | null>(null)

 

 

 

  const [erro, setErro] = useState('')

 

 

 

  const [sucesso, setSucesso] = useState('')

 

 

 

  const carregarAvaliacoes = useCallback(async () => {

 

 

 

    setCarregando(true)

 

 

 

    setErro('')

 

 

 

    try {

 

 

 

      const resposta = await fetch(`${API_URL}/avaliacoes`)

 

 

 

      const dados: unknown = await resposta.json().catch(() => null)

 

 

 

      if (!resposta.ok) {

 

 

 

        throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel carregar as avaliaÃ§Ãµes.'))

 

 

 

      }

 

 

 

      setAvaliacoes(Array.isArray(dados) ? dados : [])

 

 

 

    } catch (falha) {

 

 

 

      setErro(falha instanceof Error ? falha.message : 'Erro ao carregar avaliaÃ§Ãµes.')

 

 

 

    } finally {

 

 

 

      setCarregando(false)

 

 

 

    }

 

 

 

  }, [])

 

 

 

  useEffect(() => {

 

 

 

    void carregarAvaliacoes()

 

 

 

  }, [carregarAvaliacoes])

 

 

 

  const avaliacoesFiltradas = useMemo(() => {

 

 

 

    const termo = busca.trim().toLocaleLowerCase('pt-BR')

 

 

 

    return avaliacoes.filter((avaliacao) => {

 

 

 

      const correspondeStatus =

 

 

 

        filtroStatus === 'Todas' || avaliacao.status === filtroStatus

 

 

 

      const texto = [

 

 

 

        avaliacao.colaborador?.nome,

 

 

 

        avaliacao.avaliador?.nome,

 

 

 

        avaliacao.ciclo?.nome,

 

 

 

        avaliacao.modelo?.nome,

 

 

 

      ]

 

 

 

        .filter(Boolean)

 

 

 

        .join(' ')

 

 

 

        .toLocaleLowerCase('pt-BR')

 

 

 

      return correspondeStatus && (!termo || texto.includes(termo))

 

 

 

    })

 

 

 

  }, [avaliacoes, busca, filtroStatus])

 

 

 

  function abrirFormulario(avaliacao: Avaliacao) {

 

    setEditandoConcluida(false)

 

 

 

    setErro('')

 

 

 

    setSucesso('')

 

 

 

    setAvaliacaoSelecionada(avaliacao)

 

 

 

    const respostasIniciais: Record<number, RespostaFormulario> = {}

 

 

 

    for (const resposta of avaliacao.respostas ?? []) {

 

 

 

      respostasIniciais[resposta.criterioId] = {

 

 

 

        nota: resposta.nota === null || resposta.nota === undefined ? '' : String(resposta.nota),

 

 

 

        comentario: resposta.comentario ?? '',

 

 

 

      }

 

 

 

    }

 

 

 

    // Garante que todos os critÃ©rios do modelo apareÃ§am, mesmo sem resposta anterior.

 

 

 

    for (const criterio of avaliacao.modelo?.criterios ?? []) {

 

 

 

      if (!respostasIniciais[criterio.id]) {

 

 

 

        respostasIniciais[criterio.id] = { nota: '', comentario: '' }

 

 

 

      }

 

 

 

    }

 

 

 

    setRespostasFormulario(respostasIniciais)

 

 

 

    setComentarioGeral(avaliacao.comentarioGeral ?? '')

 

 

 

  }

 

 

 

  function atualizarResposta(

 

 

 

    criterioId: number,

 

 

 

    campo: keyof RespostaFormulario,

 

 

 

    valor: string,

 

 

 

  ) {

 

 

 

    setRespostasFormulario((anterior) => ({

 

 

 

      ...anterior,

 

 

 

      [criterioId]: {

 

 

 

        nota: anterior[criterioId]?.nota ?? '',

 

 

 

        comentario: anterior[criterioId]?.comentario ?? '',

 

 

 

        [campo]: valor,

 

 

 

      },

 

 

 

    }))

 

 

 

  }

 

 

 

  async function excluirAvaliacao(avaliacao: Avaliacao) {

 

    const nomeColaborador =

 

      avaliacao.colaborador?.nome ?? `Colaborador #${avaliacao.colaboradorId}`

 

 

 

    const confirmou = window.confirm(

 

      `Tem certeza de que deseja excluir a avaliaÃ§Ã£o de ${nomeColaborador}? Esta aÃ§Ã£o nÃ£o poderÃ¡ ser desfeita.`,

 

    )

 

 

 

    if (!confirmou) return

 

 

 

    setExcluindoId(avaliacao.id)

 

    setErro('')

 

    setSucesso('')

 

 

 

    try {

 

      const resposta = await fetch(`${API_URL}/avaliacoes/${avaliacao.id}`, {

 

        method: 'DELETE',

 

      })

 

      const dados: unknown = await resposta.json().catch(() => null)

 

 

 

      if (!resposta.ok) {

 

        throw new Error(

 

          obterMensagemErro(

 

            dados,

 

            'NÃ£o foi possÃ­vel excluir. Verifique se a rota DELETE /avaliacoes/:id existe no backend.',

 

          ),

 

        )

 

      }

 

 

 

      setAvaliacoes((anteriores) =>

 

        anteriores.filter((item) => item.id !== avaliacao.id),

 

      )

 

 

 

      if (avaliacaoSelecionada?.id === avaliacao.id) {

 

        setAvaliacaoSelecionada(null)

 

      }

 

 

 

      setSucesso(`AvaliaÃ§Ã£o de ${nomeColaborador} excluÃ­da com sucesso.`)

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'Erro inesperado ao excluir a avaliaÃ§Ã£o.',

 

      )

 

    } finally {

 

      setExcluindoId(null)

 

    }

 

  }

 

 

 

  async function salvarAvaliacao(status: 'Em andamento' | 'ConcluÃ­da') {

 

 

 

    if (!avaliacaoSelecionada) return

 

    // Ao editar uma avaliaÃ§Ã£o jÃ¡ concluÃ­da, salvar alteraÃ§Ãµes nÃ£o deve reabrir o registro.

    // Somente avaliaÃ§Ãµes que ainda nÃ£o foram concluÃ­das podem permanecer Em andamento.

    const statusFinal: 'Em andamento' | 'ConcluÃ­da' =

      avaliacaoSelecionada.status === 'ConcluÃ­da' && editandoConcluida

        ? 'ConcluÃ­da'

        : status

 

 

 

    const criterios = avaliacaoSelecionada.modelo?.criterios ?? []

 

 

 

    const respostas = criterios.map((criterio) => {

 

 

 

      const resposta = respostasFormulario[criterio.id]

 

 

 

      return {

 

 

 

        criterioId: criterio.id,

 

 

 

        nota: resposta?.nota.trim() === '' || resposta?.nota === undefined

 

 

 

          ? null

 

 

 

          : Number(resposta.nota),

 

 

 

        comentario: resposta?.comentario.trim() || null,

 

 

 

      }

 

 

 

    })

 

 

 

    const notaInvalida = respostas.some(

 

 

 

      (resposta) =>

 

 

 

        resposta.nota !== null &&

 

 

 

        (!Number.isFinite(resposta.nota) || resposta.nota < 0 || resposta.nota > 10),

 

 

 

    )

 

 

 

    if (notaInvalida) {

 

 

 

      setErro('As notas devem ser numÃ©ricas e estar entre 0 e 10.')

 

 

 

      return

 

 

 

    }

 

 

 

    const criterioObrigatorioSemNota = criterios.some((criterio) => {

 

 

 

      const resposta = respostas.find((item) => item.criterioId === criterio.id)

 

 

 

      return criterio.obrigatorio && (resposta?.nota === null || resposta?.nota === undefined)

 

 

 

    })

 

 

 

    if (criterioObrigatorioSemNota) {

 

 

 

      setErro('Preencha a nota de todos os critÃ©rios obrigatÃ³rios antes de salvar.')

 

 

 

      return

 

 

 

    }

 

 

 

    if (statusFinal === 'ConcluÃ­da' && respostas.some((resposta) => resposta.nota === null)) {

 

 

 

      setErro('Para concluir a avaliaÃ§Ã£o, informe a nota de todos os critÃ©rios.')

 

 

 

      return

 

 

 

    }

 

 

 

    setSalvando(true)

 

 

 

    setErro('')

 

 

 

    setSucesso('')

 

 

 

    try {

 

 

 

      const resposta = await fetch(

 

 

 

        `${API_URL}/avaliacoes/${avaliacaoSelecionada.id}/respostas`,

 

 

 

        {

 

 

 

          method: 'PUT',

 

 

 

          headers: { 'Content-Type': 'application/json' },

 

 

 

          body: JSON.stringify({

 

 

 

            respostas,

 

 

 

            comentarioGeral: comentarioGeral.trim() || null,

 

 

 

            status: statusFinal,

 

 

 

          }),

 

 

 

        },

 

 

 

      )

 

 

 

      const dados: unknown = await resposta.json().catch(() => null)

 

 

 

      if (!resposta.ok) {

 

 

 

        throw new Error(obterMensagemErro(dados, 'NÃ£o foi possÃ­vel salvar a avaliaÃ§Ã£o.'))

 

 

 

      }

 

 

 

      setSucesso(

 

 

 

        statusFinal === 'ConcluÃ­da'

 

 

 

          ? 'AvaliaÃ§Ã£o concluÃ­da com sucesso!'

 

 

 

          : 'AvaliaÃ§Ã£o salva como Em andamento.',

 

 

 

      )

 

 

 

      await carregarAvaliacoes()

 

 

 

      const avaliacaoRetornada =

 

 

 

        dados && typeof dados === 'object' && 'id' in dados

 

 

 

          ? (dados as Avaliacao)

 

 

 

          : null

 

 

 

      if (avaliacaoRetornada) {

 

 

 

        abrirFormulario(avaliacaoRetornada)

 

 

 

      } else {

 

 

 

        setAvaliacaoSelecionada((anterior) =>

 

 

 

          anterior

 

 

 

            ? {

 

 

 

                ...anterior,

 

 

 

                status: statusFinal,

 

 

 

                respostas: respostas.map((item) => ({

 

 

 

                  criterioId: item.criterioId,

 

 

 

                  nota: item.nota,

 

 

 

                  comentario: item.comentario,

 

 

 

                })),

 

 

 

                comentarioGeral: comentarioGeral.trim() || null,

 

 

 

              }

 

 

 

            : anterior,

 

 

 

        )

 

 

 

      }

 

 

 

    } catch (falha) {

 

 

 

      setErro(falha instanceof Error ? falha.message : 'Erro ao salvar avaliaÃ§Ã£o.')

 

 

 

    } finally {

 

 

 

      setSalvando(false)

 

 

 

    }

 

 

 

  }

 

 

 

  const criterios = avaliacaoSelecionada?.modelo?.criterios ?? []

 

 

 

  const avaliacaoConcluida = avaliacaoSelecionada?.status === 'ConcluÃ­da'

 

  const somenteVisualizacao = avaliacaoConcluida && !editandoConcluida

 

 

 

  return (

 

 

 

    <div className="avaliacoes-desempenho-page">

 

 

 

      <header className="avaliacoes-desempenho-header">

 

 

 

        <div>

 

 

 

          <p className="avaliacoes-desempenho-eyebrow">GESTÃƒO DE PESSOAS</p>

 

 

 

          <h1>AvaliaÃ§Ãµes de Desempenho</h1>

 

 

 

          <p>Acompanhe as avaliaÃ§Ãµes dos colaboradores vinculadas aos ciclos.</p>

 

 

 

        </div>

 

 

 

        <button

 

 

 

          type="button"

 

 

 

          className="ad-button ad-button-secondary"

 

 

 

          onClick={() => void carregarAvaliacoes()}

 

 

 

          disabled={carregando}

 

 

 

        >

 

 

 

          Atualizar lista

 

 

 

        </button>

 

 

 

      </header>

 

 

 

      {erro && <div className="ad-alert ad-alert-error" role="alert">{erro}</div>}

 

 

 

      {sucesso && <div className="ad-alert ad-alert-success" role="status">{sucesso}</div>}

 

 

 

      {!avaliacaoSelecionada ? (

 

 

 

        <>

 

 

 

          <section className="ad-toolbar">

 

 

 

            <input

 

 

 

              type="search"

 

 

 

              value={busca}

 

 

 

              onChange={(evento) => setBusca(evento.target.value)}

 

 

 

              placeholder="Buscar colaborador, avaliador, ciclo ou modelo..."

 

 

 

              aria-label="Buscar avaliaÃ§Ãµes"

 

 

 

            />

 

 

 

            <select

 

 

 

              value={filtroStatus}

 

 

 

              onChange={(evento) => setFiltroStatus(evento.target.value as FiltroStatus)}

 

 

 

              aria-label="Filtrar por status"

 

 

 

            >

 

 

 

              {STATUS.map((status) => (

 

 

 

                <option key={status} value={status}>{status}</option>

 

 

 

              ))}

 

 

 

            </select>

 

 

 

          </section>

 

 

 

          <section className="ad-summary">

 

 

 

            <div className="ad-summary-card">

 

 

 

              <span>Total de avaliaÃ§Ãµes</span>

 

 

 

              <strong>{avaliacoes.length}</strong>

 

 

 

            </div>

 

 

 

            <div className="ad-summary-card">

 

 

 

              <span>Pendentes</span>

 

 

 

              <strong>{avaliacoes.filter((item) => item.status === 'Pendente').length}</strong>

 

 

 

            </div>

 

 

 

            <div className="ad-summary-card">

 

 

 

              <span>Em andamento</span>

 

 

 

              <strong>{avaliacoes.filter((item) => item.status === 'Em andamento').length}</strong>

 

 

 

            </div>

 

 

 

            <div className="ad-summary-card">

 

 

 

              <span>ConcluÃ­das</span>

 

 

 

              <strong>{avaliacoes.filter((item) => item.status === 'ConcluÃ­da').length}</strong>

 

 

 

            </div>

 

 

 

          </section>

 

 

 

          <section className="ad-list-section">

 

 

 

            <div className="ad-section-heading">

 

 

 

              <h2>Lista de avaliaÃ§Ãµes</h2>

 

 

 

              <span>{avaliacoesFiltradas.length} registro(s)</span>

 

 

 

            </div>

 

 

 

            {carregando ? (

 

 

 

              <div className="ad-empty">Carregando avaliaÃ§Ãµes...</div>

 

 

 

            ) : avaliacoesFiltradas.length === 0 ? (

 

 

 

              <div className="ad-empty">

 

 

 

                Nenhuma avaliaÃ§Ã£o encontrada. Verifique se jÃ¡ existem participantes vinculados a um ciclo.

 

 

 

              </div>

 

 

 

            ) : (

 

 

 

              <div className="ad-table-wrapper">

 

 

 

                <table className="ad-table">

 

 

 

                  <thead>

 

 

 

                    <tr>

 

 

 

                      <th>Colaborador</th>

 

 

 

                      <th>Avaliador</th>

 

 

 

                      <th>Ciclo</th>

 

 

 

                      <th>Modelo</th>

 

 

 

                      <th>Status</th>

 

 

 

                      <th>Nota</th>

 

 

 

                      <th>AÃ§Ã£o</th>

 

 

 

                    </tr>

 

 

 

                  </thead>

 

 

 

                  <tbody>

 

 

 

                    {avaliacoesFiltradas.map((avaliacao) => (

 

 

 

                      <tr key={avaliacao.id}>

 

 

 

                        <td>

 

 

 

                          <strong>{avaliacao.colaborador?.nome ?? `Colaborador #${avaliacao.colaboradorId}`}</strong>

 

 

 

                          <small>{avaliacao.colaborador?.cargo ?? avaliacao.colaborador?.setor ?? ''}</small>

 

 

 

                        </td>

 

 

 

                        <td>{avaliacao.avaliador?.nome ?? 'NÃ£o definido'}</td>

 

 

 

                        <td>{avaliacao.ciclo?.nome ?? `Ciclo #${avaliacao.cicloId}`}</td>

 

 

 

                        <td>{avaliacao.modelo?.nome ?? 'Modelo nÃ£o vinculado'}</td>

 

 

 

                        <td>

 

 

 

                          <span className={`ad-status ad-status-${(avaliacao.status ?? '').toLocaleLowerCase('pt-BR').replaceAll(' ', '-')}`}>

 

 

 

                            {avaliacao.status}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>{avaliacao.notaFinal === null ? 'â€”' : avaliacao.notaFinal.toFixed(2)}</td>

 

                        <td>

 

                          <div className="ad-row-actions">

 

                            <button

 

                              type="button"

 

                              className="ad-button ad-button-primary"

 

                              onClick={() => abrirFormulario(avaliacao)}

 

                              disabled={!avaliacao.modelo?.criterios?.length}

 

                              title={

 

                                avaliacao.status === 'ConcluÃ­da'

 

                                  ? 'Visualizar avaliaÃ§Ã£o concluÃ­da'

 

                                  : avaliacao.status === 'Em andamento'

 

                                    ? 'Editar avaliaÃ§Ã£o'

 

                                    : 'Iniciar avaliaÃ§Ã£o'

 

                              }

 

                            >

 

                              {avaliacao.status === 'ConcluÃ­da'

 

                                ? 'Visualizar'

 

                                : avaliacao.status === 'Em andamento'

 

                                  ? 'Editar'

 

                                  : 'Avaliar'}

 

                            </button>

 

 

 

                            <button

 

                              type="button"

 

                              className="ad-button ad-button-danger"

 

                              onClick={() => void excluirAvaliacao(avaliacao)}

 

                              disabled={excluindoId === avaliacao.id}

 

                              title="Excluir avaliaÃ§Ã£o"

 

                            >

 

                              {excluindoId === avaliacao.id ? 'Excluindo...' : 'Excluir'}

 

                            </button>

 

                          </div>

 

                        </td>

 

 

 

                      </tr>

 

 

 

                    ))}

 

 

 

                  </tbody>

 

 

 

                </table>

 

 

 

              </div>

 

 

 

            )}

 

 

 

          </section>

 

 

 

        </>

 

 

 

      ) : (

 

 

 

        <section className="ad-form-section">

 

 

 

          <div className="ad-form-top">

 

 

 

            <button

 

 

 

              type="button"

 

 

 

              className="ad-button ad-button-secondary"

 

 

 

              onClick={() => {

 

 

 

                setAvaliacaoSelecionada(null)

 

 

 

                setErro('')

 

 

 

                setSucesso('')

 

 

 

              }}

 

 

 

            >

 

 

 

              â† Voltar para lista

 

 

 

            </button>

 

 

 

            <div className="ad-detail-actions">

 

              <span className={`ad-status ad-status-${(avaliacaoSelecionada.status ?? '').toLocaleLowerCase('pt-BR').replaceAll(' ', '-')}`}>

 

                {editandoConcluida ? 'Editando avaliaÃ§Ã£o concluÃ­da' : avaliacaoSelecionada.status}

 

              </span>

 

 

 

              {avaliacaoConcluida && !editandoConcluida && (

 

                <button

 

                  type="button"

 

                  className="ad-button ad-button-secondary"

 

                  onClick={() => {

 

                    setEditandoConcluida(true)

 

                    setErro('')

 

                    setSucesso('')

 

                  }}

 

                >

 

                  Editar avaliaÃ§Ã£o

 

                </button>

 

              )}

 

            </div>

 

 

 

          </div>

 

 

 

          <div className="ad-person-card">

 

 

 

            <div>

 

 

 

              <span>COLABORADOR AVALIADO</span>

 

 

 

              <h2>{avaliacaoSelecionada.colaborador?.nome ?? 'Colaborador'}</h2>

 

 

 

              <p>{avaliacaoSelecionada.colaborador?.cargo ?? ''} {avaliacaoSelecionada.colaborador?.setor ? `â€¢ ${avaliacaoSelecionada.colaborador.setor}` : ''}</p>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>AVALIADOR</span>

 

 

 

              <strong>{avaliacaoSelecionada.avaliador?.nome ?? 'NÃ£o definido'}</strong>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>CICLO</span>

 

 

 

              <strong>{avaliacaoSelecionada.ciclo?.nome ?? 'â€”'}</strong>

 

 

 

              <small>

 

 

 

                {formatarData(avaliacaoSelecionada.ciclo?.dataInicio)} atÃ© {formatarData(avaliacaoSelecionada.ciclo?.dataFim)}

 

 

 

              </small>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>MODELO</span>

 

 

 

              <strong>{avaliacaoSelecionada.modelo?.nome ?? 'â€”'}</strong>

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          <div className="ad-section-heading">

 

 

 

            <div>

 

 

 

              <h2>CritÃ©rios de avaliaÃ§Ã£o</h2>

 

 

 

              <p>Preencha a nota e, se necessÃ¡rio, registre um comentÃ¡rio para cada critÃ©rio.</p>

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          {criterios.length === 0 ? (

 

 

 

            <div className="ad-empty">O modelo vinculado nÃ£o possui critÃ©rios cadastrados.</div>

 

 

 

          ) : (

 

 

 

            <div className="ad-criteria-list">

 

 

 

              {criterios.map((criterio, indice) => {

 

 

 

                const resposta = respostasFormulario[criterio.id] ?? { nota: '', comentario: '' }

 

 

 

                return (

 

 

 

                  <article className="ad-criterion-card" key={criterio.id}>

 

 

 

                    <div className="ad-criterion-title">

 

 

 

                      <div>

 

 

 

                        <span>CRITÃ‰RIO {indice + 1}</span>

 

 

 

                        <h3>{criterio.nome}</h3>

 

 

 

                        {criterio.descricao && <p>{criterio.descricao}</p>}

 

 

 

                      </div>

 

 

 

                      <div className="ad-weight">

 

 

 

                        <strong>{criterio.peso}</strong>

 

 

 

                        <small>Peso</small>

 

 

 

                      </div>

 

 

 

                    </div>

 

 

 

                    <div className="ad-criterion-fields">

 

 

 

                      <label>

 

 

 

                        Nota

 

 

 

                        <input

 

 

 

                          type="number"

 

 

 

                          min="0"

 

 

 

                          max="10"

 

 

 

                          step="0.1"

 

 

 

                          value={resposta.nota}

 

 

 

                          onChange={(evento) => atualizarResposta(criterio.id, 'nota', evento.target.value)}

 

 

 

                          placeholder="0 a 10"

 

 

 

                          disabled={somenteVisualizacao}

 

 

 

                        />

 

 

 

                      </label>

 

 

 

                      <label className="ad-comment-field">

 

 

 

                        ComentÃ¡rio

 

 

 

                        <textarea

 

 

 

                          rows={3}

 

 

 

                          value={resposta.comentario}

 

 

 

                          onChange={(evento) => atualizarResposta(criterio.id, 'comentario', evento.target.value)}

 

 

 

                          placeholder="Registre observaÃ§Ãµes sobre este critÃ©rio..."

 

 

 

                          disabled={somenteVisualizacao}

 

 

 

                        />

 

 

 

                      </label>

 

 

 

                    </div>

 

 

 

                    {criterio.obrigatorio && <small className="ad-required">CritÃ©rio obrigatÃ³rio</small>}

 

 

 

                  </article>

 

 

 

                )

 

 

 

              })}

 

 

 

            </div>

 

 

 

          )}

 

 

 

          <label className="ad-general-comment">

 

 

 

            ComentÃ¡rio geral

 

 

 

            <textarea

 

 

 

              rows={4}

 

 

 

              value={comentarioGeral}

 

 

 

              onChange={(evento) => setComentarioGeral(evento.target.value)}

 

 

 

              placeholder="Registre um feedback geral sobre o desempenho..."

 

 

 

              disabled={somenteVisualizacao}

 

 

 

            />

 

 

 

          </label>

 

 

 

          {somenteVisualizacao && (

 

 

 

            <div className="ad-alert ad-alert-success" role="status">

 

 

 

              Esta avaliaÃ§Ã£o estÃ¡ concluÃ­da. Clique em Editar avaliaÃ§Ã£o para habilitar alteraÃ§Ãµes.

 

 

 

            </div>

 

 

 

          )}

 

 

 

          {!somenteVisualizacao && (

 

 

 

          <div className="ad-form-actions">

 

 

 

            <button

 

 

 

              type="button"

 

 

 

              className="ad-button ad-button-secondary"

 

 

 

              onClick={() => void salvarAvaliacao('Em andamento')}

 

 

 

              disabled={salvando || criterios.length === 0}

 

 

 

            >

 

 

 

              {salvando ? 'Salvando...' : editandoConcluida ? 'Salvar alteraÃ§Ãµes' : 'Salvar andamento'}

 

 

 

            </button>

 

 

 

            <button

 

 

 

              type="button"

 

 

 

              className="ad-button ad-button-primary"

 

 

 

              onClick={() => void salvarAvaliacao('ConcluÃ­da')}

 

 

 

              disabled={salvando || criterios.length === 0}

 

 

 

            >

 

 

 

              {salvando ? 'Salvando...' : 'Concluir avaliaÃ§Ã£o'}

 

 

 

            </button>

 

 

 

          </div>

 

 

 

          )}

 

 

 

        </section>

 

 

 

      )}

 

 

 

    </div>

 

 

 

  )

 

 

 

}

 

 

 

export default AvaliacoesDesempenho