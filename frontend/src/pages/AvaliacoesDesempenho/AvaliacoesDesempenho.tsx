import { useCallback, useEffect, useMemo, useState } from 'react'

 

 

 

import './AvaliacoesDesempenho.css'

 

 

 

const API_URL = 'http://localhost:3333'

 

 

 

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

 

 

 

type FiltroStatus = 'Todas' | 'Pendente' | 'Em andamento' | 'Concluída' | 'Cancelada'

 

 

 

const STATUS: FiltroStatus[] = [

 

 

 

  'Todas',

 

 

 

  'Pendente',

 

 

 

  'Em andamento',

 

 

 

  'Concluída',

 

 

 

  'Cancelada',

 

 

 

]

 

 

 

function formatarData(valor?: string) {

 

 

 

  if (!valor) return '—'

 

 

 

  const data = new Date(valor)

 

 

 

  if (Number.isNaN(data.getTime())) return '—'

 

 

 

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

 

 

 

        throw new Error(obterMensagemErro(dados, 'Não foi possível carregar as avaliações.'))

 

 

 

      }

 

 

 

      setAvaliacoes(Array.isArray(dados) ? dados : [])

 

 

 

    } catch (falha) {

 

 

 

      setErro(falha instanceof Error ? falha.message : 'Erro ao carregar avaliações.')

 

 

 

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

 

 

 

    // Garante que todos os critérios do modelo apareçam, mesmo sem resposta anterior.

 

 

 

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

 

      `Tem certeza de que deseja excluir a avaliação de ${nomeColaborador}? Esta ação não poderá ser desfeita.`,

 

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

 

            'Não foi possível excluir. Verifique se a rota DELETE /avaliacoes/:id existe no backend.',

 

          ),

 

        )

 

      }

 

 

 

      setAvaliacoes((anteriores) =>

 

        anteriores.filter((item) => item.id !== avaliacao.id),

 

      )

 

 

 

      if (avaliacaoSelecionada?.id === avaliacao.id) {

 

        setAvaliacaoSelecionada(null)

 

      }

 

 

 

      setSucesso(`Avaliação de ${nomeColaborador} excluída com sucesso.`)

 

    } catch (falha) {

 

      setErro(

 

        falha instanceof Error

 

          ? falha.message

 

          : 'Erro inesperado ao excluir a avaliação.',

 

      )

 

    } finally {

 

      setExcluindoId(null)

 

    }

 

  }

 

 

 

  async function salvarAvaliacao(status: 'Em andamento' | 'Concluída') {

 

 

 

    if (!avaliacaoSelecionada) return

 

    // Ao editar uma avaliação já concluída, salvar alterações não deve reabrir o registro.

    // Somente avaliações que ainda não foram concluídas podem permanecer Em andamento.

    const statusFinal: 'Em andamento' | 'Concluída' =

      avaliacaoSelecionada.status === 'Concluída' && editandoConcluida

        ? 'Concluída'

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

 

 

 

      setErro('As notas devem ser numéricas e estar entre 0 e 10.')

 

 

 

      return

 

 

 

    }

 

 

 

    const criterioObrigatorioSemNota = criterios.some((criterio) => {

 

 

 

      const resposta = respostas.find((item) => item.criterioId === criterio.id)

 

 

 

      return criterio.obrigatorio && (resposta?.nota === null || resposta?.nota === undefined)

 

 

 

    })

 

 

 

    if (criterioObrigatorioSemNota) {

 

 

 

      setErro('Preencha a nota de todos os critérios obrigatórios antes de salvar.')

 

 

 

      return

 

 

 

    }

 

 

 

    if (statusFinal === 'Concluída' && respostas.some((resposta) => resposta.nota === null)) {

 

 

 

      setErro('Para concluir a avaliação, informe a nota de todos os critérios.')

 

 

 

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

 

 

 

        throw new Error(obterMensagemErro(dados, 'Não foi possível salvar a avaliação.'))

 

 

 

      }

 

 

 

      setSucesso(

 

 

 

        statusFinal === 'Concluída'

 

 

 

          ? 'Avaliação concluída com sucesso!'

 

 

 

          : 'Avaliação salva como Em andamento.',

 

 

 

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

 

 

 

      setErro(falha instanceof Error ? falha.message : 'Erro ao salvar avaliação.')

 

 

 

    } finally {

 

 

 

      setSalvando(false)

 

 

 

    }

 

 

 

  }

 

 

 

  const criterios = avaliacaoSelecionada?.modelo?.criterios ?? []

 

 

 

  const avaliacaoConcluida = avaliacaoSelecionada?.status === 'Concluída'

 

  const somenteVisualizacao = avaliacaoConcluida && !editandoConcluida

 

 

 

  return (

 

 

 

    <div className="avaliacoes-desempenho-page">

 

 

 

      <header className="avaliacoes-desempenho-header">

 

 

 

        <div>

 

 

 

          <p className="avaliacoes-desempenho-eyebrow">GESTÃO DE PESSOAS</p>

 

 

 

          <h1>Avaliações de Desempenho</h1>

 

 

 

          <p>Acompanhe as avaliações dos colaboradores vinculadas aos ciclos.</p>

 

 

 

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

 

 

 

              aria-label="Buscar avaliações"

 

 

 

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

 

 

 

              <span>Total de avaliações</span>

 

 

 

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

 

 

 

              <span>Concluídas</span>

 

 

 

              <strong>{avaliacoes.filter((item) => item.status === 'Concluída').length}</strong>

 

 

 

            </div>

 

 

 

          </section>

 

 

 

          <section className="ad-list-section">

 

 

 

            <div className="ad-section-heading">

 

 

 

              <h2>Lista de avaliações</h2>

 

 

 

              <span>{avaliacoesFiltradas.length} registro(s)</span>

 

 

 

            </div>

 

 

 

            {carregando ? (

 

 

 

              <div className="ad-empty">Carregando avaliações...</div>

 

 

 

            ) : avaliacoesFiltradas.length === 0 ? (

 

 

 

              <div className="ad-empty">

 

 

 

                Nenhuma avaliação encontrada. Verifique se já existem participantes vinculados a um ciclo.

 

 

 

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

 

 

 

                      <th>Ação</th>

 

 

 

                    </tr>

 

 

 

                  </thead>

 

 

 

                  <tbody>

 

 

 

                    {avaliacoesFiltradas.map((avaliacao) => (

 

 

 

                      <tr key={avaliacao.id}>

 

 

 

                        <td>

 

 

 

                          <strong>{avaliacao.colaborador?.nome ?? `Colaborador #${avaliacao.colaboradorId}`}</strong>

 

 

 

                          <small>{avaliacao.colaborador?.cargo ?? avaliacao.colaborador?.setor ?? ''}</small>

 

 

 

                        </td>

 

 

 

                        <td>{avaliacao.avaliador?.nome ?? 'Não definido'}</td>

 

 

 

                        <td>{avaliacao.ciclo?.nome ?? `Ciclo #${avaliacao.cicloId}`}</td>

 

 

 

                        <td>{avaliacao.modelo?.nome ?? 'Modelo não vinculado'}</td>

 

 

 

                        <td>

 

 

 

                          <span className={`ad-status ad-status-${(avaliacao.status ?? '').toLocaleLowerCase('pt-BR').replaceAll(' ', '-')}`}>

 

 

 

                            {avaliacao.status}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>{avaliacao.notaFinal === null ? '—' : avaliacao.notaFinal.toFixed(2)}</td>

 

                        <td>

 

                          <div className="ad-row-actions">

 

                            <button

 

                              type="button"

 

                              className="ad-button ad-button-primary"

 

                              onClick={() => abrirFormulario(avaliacao)}

 

                              disabled={!avaliacao.modelo?.criterios?.length}

 

                              title={

 

                                avaliacao.status === 'Concluída'

 

                                  ? 'Visualizar avaliação concluída'

 

                                  : avaliacao.status === 'Em andamento'

 

                                    ? 'Editar avaliação'

 

                                    : 'Iniciar avaliação'

 

                              }

 

                            >

 

                              {avaliacao.status === 'Concluída'

 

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

 

                              title="Excluir avaliação"

 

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

 

 

 

              ← Voltar para lista

 

 

 

            </button>

 

 

 

            <div className="ad-detail-actions">

 

              <span className={`ad-status ad-status-${(avaliacaoSelecionada.status ?? '').toLocaleLowerCase('pt-BR').replaceAll(' ', '-')}`}>

 

                {editandoConcluida ? 'Editando avaliação concluída' : avaliacaoSelecionada.status}

 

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

 

                  Editar avaliação

 

                </button>

 

              )}

 

            </div>

 

 

 

          </div>

 

 

 

          <div className="ad-person-card">

 

 

 

            <div>

 

 

 

              <span>COLABORADOR AVALIADO</span>

 

 

 

              <h2>{avaliacaoSelecionada.colaborador?.nome ?? 'Colaborador'}</h2>

 

 

 

              <p>{avaliacaoSelecionada.colaborador?.cargo ?? ''} {avaliacaoSelecionada.colaborador?.setor ? `• ${avaliacaoSelecionada.colaborador.setor}` : ''}</p>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>AVALIADOR</span>

 

 

 

              <strong>{avaliacaoSelecionada.avaliador?.nome ?? 'Não definido'}</strong>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>CICLO</span>

 

 

 

              <strong>{avaliacaoSelecionada.ciclo?.nome ?? '—'}</strong>

 

 

 

              <small>

 

 

 

                {formatarData(avaliacaoSelecionada.ciclo?.dataInicio)} até {formatarData(avaliacaoSelecionada.ciclo?.dataFim)}

 

 

 

              </small>

 

 

 

            </div>

 

 

 

            <div>

 

 

 

              <span>MODELO</span>

 

 

 

              <strong>{avaliacaoSelecionada.modelo?.nome ?? '—'}</strong>

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          <div className="ad-section-heading">

 

 

 

            <div>

 

 

 

              <h2>Critérios de avaliação</h2>

 

 

 

              <p>Preencha a nota e, se necessário, registre um comentário para cada critério.</p>

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          {criterios.length === 0 ? (

 

 

 

            <div className="ad-empty">O modelo vinculado não possui critérios cadastrados.</div>

 

 

 

          ) : (

 

 

 

            <div className="ad-criteria-list">

 

 

 

              {criterios.map((criterio, indice) => {

 

 

 

                const resposta = respostasFormulario[criterio.id] ?? { nota: '', comentario: '' }

 

 

 

                return (

 

 

 

                  <article className="ad-criterion-card" key={criterio.id}>

 

 

 

                    <div className="ad-criterion-title">

 

 

 

                      <div>

 

 

 

                        <span>CRITÉRIO {indice + 1}</span>

 

 

 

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

 

 

 

                        Comentário

 

 

 

                        <textarea

 

 

 

                          rows={3}

 

 

 

                          value={resposta.comentario}

 

 

 

                          onChange={(evento) => atualizarResposta(criterio.id, 'comentario', evento.target.value)}

 

 

 

                          placeholder="Registre observações sobre este critério..."

 

 

 

                          disabled={somenteVisualizacao}

 

 

 

                        />

 

 

 

                      </label>

 

 

 

                    </div>

 

 

 

                    {criterio.obrigatorio && <small className="ad-required">Critério obrigatório</small>}

 

 

 

                  </article>

 

 

 

                )

 

 

 

              })}

 

 

 

            </div>

 

 

 

          )}

 

 

 

          <label className="ad-general-comment">

 

 

 

            Comentário geral

 

 

 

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

 

 

 

              Esta avaliação está concluída. Clique em Editar avaliação para habilitar alterações.

 

 

 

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

 

 

 

              {salvando ? 'Salvando...' : editandoConcluida ? 'Salvar alterações' : 'Salvar andamento'}

 

 

 

            </button>

 

 

 

            <button

 

 

 

              type="button"

 

 

 

              className="ad-button ad-button-primary"

 

 

 

              onClick={() => void salvarAvaliacao('Concluída')}

 

 

 

              disabled={salvando || criterios.length === 0}

 

 

 

            >

 

 

 

              {salvando ? 'Salvando...' : 'Concluir avaliação'}

 

 

 

            </button>

 

 

 

          </div>

 

 

 

          )}

 

 

 

        </section>

 

 

 

      )}

 

 

 

    </div>

 

 

 

  )

 

 

 

}

 

 

 

export default AvaliacoesDesempenho