 

import { useCallback, useEffect, useState } from 'react'

import './Feedback.css'

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

interface Colaborador {

  id: number

  nome: string

  cargo?: string

  setor?: string

  status?: string

}

 

interface FeedbackItem {

  id: number

  titulo: string

  mensagem: string

  tipo: string

  visibilidade: string

  autorId?: number | null

  destinatarioId: number

  criadoEm: string

  atualizadoEm?: string

  autor?: {

    id: number

    nome: string

  } | null

  destinatario?: {

    id: number

    nome: string

  }

}

 

interface FeedbackForm {

  titulo: string

  mensagem: string

  tipo: string

  visibilidade: string

  autorId: string

  destinatarioId: string

}

 

const formularioInicial: FeedbackForm = {

  titulo: '',

  mensagem: '',

  tipo: 'Positivo',

  visibilidade: 'Privado',

  autorId: '',

  destinatarioId: '',

}

 

async function requisicao(url: string, options?: RequestInit) {

  const resposta = await fetch(url, {

    ...options,

    headers: {

      'Content-Type': 'application/json',

      ...options?.headers,

    },

  })

 

  const dados = await resposta.json().catch(() => null)

 

  if (!resposta.ok) {

    throw new Error(

      dados?.mensagem ||

      dados?.message ||

      'NÃ£o foi possÃ­vel realizar a operaÃ§Ã£o.'

    )

  }

 

  return dados

}

 

function extrairLista<T>(dados: unknown): T[] {

  if (Array.isArray(dados)) return dados as T[]

 

  if (dados && typeof dados === 'object') {

    const objeto = dados as Record<string, unknown>

 

    if (Array.isArray(objeto.dados)) return objeto.dados as T[]

    if (Array.isArray(objeto.feedbacks)) return objeto.feedbacks as T[]

    if (Array.isArray(objeto.colaboradores)) {

      return objeto.colaboradores as T[]

    }

  }

 

  return []

}

 

function formatarData(data: string) {

  if (!data) return '-'

 

  return new Date(data).toLocaleDateString('pt-BR', {

    day: '2-digit',

    month: '2-digit',

    year: 'numeric',

  })

}

 

function Feedback() {

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([])

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

 

  const [formulario, setFormulario] =

    useState<FeedbackForm>(formularioInicial)

 

  const [feedbackEditando, setFeedbackEditando] =

    useState<number | null>(null)

 

  const [feedbackVisualizando, setFeedbackVisualizando] =

    useState<FeedbackItem | null>(null)

 

  const [carregando, setCarregando] = useState(true)

  const [salvando, setSalvando] = useState(false)

 

  const [mensagemErro, setMensagemErro] = useState('')

  const [mensagemSucesso, setMensagemSucesso] = useState('')

 

  const [busca, setBusca] = useState('')

  const [filtroTipo, setFiltroTipo] = useState('Todos')

  const [filtroColaborador, setFiltroColaborador] = useState('Todos')

  const [filtroResponsavel, setFiltroResponsavel] = useState('Todos')

  const [filtroVisibilidade, setFiltroVisibilidade] = useState('Todas')

 

  const carregarDados = useCallback(async () => {

    try {

      setCarregando(true)

      setMensagemErro('')

 

      const [respostaFeedbacks, respostaColaboradores] =

        await Promise.all([

          requisicao(`${API_URL}/feedback`),

          requisicao(`${API_URL}/colaboradores?limite=100`),

        ])

 

      setFeedbacks(extrairLista<FeedbackItem>(respostaFeedbacks))

 

      setColaboradores(

        extrairLista<Colaborador>(respostaColaboradores)

          .filter((colaborador) =>

            !colaborador.status ||

            colaborador.status.toLowerCase() === 'ativo'

          )

      )

    } catch (erro) {

      setMensagemErro(

        erro instanceof Error

          ? erro.message

          : 'Erro ao carregar os dados.'

      )

    } finally {

      setCarregando(false)

    }

  }, [])

 

  useEffect(() => {

    carregarDados()

  }, [carregarDados])

 

  function atualizarCampo(

    campo: keyof FeedbackForm,

    valor: string

  ) {

    setFormulario((anterior) => ({

      ...anterior,

      [campo]: valor,

    }))

  }

 

  function limparFormulario() {

    setFormulario(formularioInicial)

    setFeedbackEditando(null)

  }

 

  async function salvarFeedback(evento: React.FormEvent<HTMLFormElement>) {

    evento.preventDefault()

 

    if (!formulario.titulo.trim() || !formulario.mensagem.trim()) {

      setMensagemErro('Preencha o tÃ­tulo e a mensagem do feedback.')

      return

    }

 

    if (!formulario.destinatarioId) {

      setMensagemErro('Selecione o colaborador que receberÃ¡ o feedback.')

      return

    }

 

    try {

      setSalvando(true)

      setMensagemErro('')

      setMensagemSucesso('')

 

      const corpo = {

        titulo: formulario.titulo.trim(),

        mensagem: formulario.mensagem.trim(),

        tipo: formulario.tipo,

        visibilidade: formulario.visibilidade,

        autorId: formulario.autorId

          ? Number(formulario.autorId)

          : null,

        destinatarioId: Number(formulario.destinatarioId),

      }

 

      if (feedbackEditando !== null) {

        await requisicao(`${API_URL}/feedback/${feedbackEditando}`, {

          method: 'PUT',

          body: JSON.stringify(corpo),

        })

 

        setMensagemSucesso('Feedback atualizado com sucesso!')

      } else {

        await requisicao(`${API_URL}/feedback`, {

          method: 'POST',

          body: JSON.stringify(corpo),

        })

 

        setMensagemSucesso('Feedback cadastrado com sucesso!')

      }

 

      limparFormulario()

      await carregarDados()

    } catch (erro) {

      setMensagemErro(

        erro instanceof Error

          ? erro.message

          : 'Erro ao salvar o feedback.'

      )

    } finally {

      setSalvando(false)

    }

  }

 

  function editarFeedback(feedback: FeedbackItem) {

    setFeedbackEditando(feedback.id)

 

    setFormulario({

      titulo: feedback.titulo,

      mensagem: feedback.mensagem,

      tipo: feedback.tipo,

      visibilidade: feedback.visibilidade,

      autorId: feedback.autorId

        ? String(feedback.autorId)

        : '',

      destinatarioId: String(feedback.destinatarioId),

    })

 

    setMensagemErro('')

    setMensagemSucesso('')

 

    window.scrollTo({

      top: 0,

      behavior: 'smooth',

    })

  }

 

  async function excluirFeedback(id: number) {

    const confirmar = window.confirm(

      'Tem certeza que deseja excluir este feedback?'

    )

 

    if (!confirmar) return

 

    try {

      setMensagemErro('')

      setMensagemSucesso('')

 

      await requisicao(`${API_URL}/feedback/${id}`, {

        method: 'DELETE',

      })

 

      setMensagemSucesso('Feedback excluÃ­do com sucesso!')

 

      if (feedbackEditando === id) {

        limparFormulario()

      }

 

      await carregarDados()

    } catch (erro) {

      setMensagemErro(

        erro instanceof Error

          ? erro.message

          : 'Erro ao excluir o feedback.'

      )

    }

  }

 

  const feedbacksFiltrados = feedbacks.filter((feedback) => {

    const termo = busca.toLowerCase()

 

    const nomeColaborador =

      feedback.destinatario?.nome ||

      colaboradores.find(

        (colaborador) => colaborador.id === feedback.destinatarioId

      )?.nome ||

      ''

 

    const correspondeBusca =

      feedback.titulo.toLowerCase().includes(termo) ||

      feedback.mensagem.toLowerCase().includes(termo) ||

      nomeColaborador.toLowerCase().includes(termo)

 

    const correspondeTipo =

      filtroTipo === 'Todos' || feedback.tipo === filtroTipo

 

    const correspondeColaborador =

      filtroColaborador === 'Todos' ||

      String(feedback.destinatarioId) === filtroColaborador

 

    const correspondeResponsavel =

      filtroResponsavel === 'Todos' ||

      String(feedback.autorId ?? '') === filtroResponsavel

 

    const correspondeVisibilidade =

      filtroVisibilidade === 'Todas' ||

      feedback.visibilidade === filtroVisibilidade

 

    return (

      correspondeBusca &&

      correspondeTipo &&

      correspondeColaborador &&

      correspondeResponsavel &&

      correspondeVisibilidade

    )

  })

 

  const totalPositivos = feedbacks.filter(

    (item) => item.tipo === 'Positivo'

  ).length

 

  const totalConstrutivos = feedbacks.filter(

    (item) => item.tipo === 'Construtivo'

  ).length

 

  const totalReconhecimentos = feedbacks.filter(

    (item) => item.tipo === 'Reconhecimento'

  ).length

 

  return (

    <div className="feedback-page">

 

      <div className="feedback-header">

        <div>

          <span className="feedback-eyebrow">GESTÃƒO DE PESSOAS</span>

          <h1>Feedbacks</h1>

          <p>

            Acompanhe reconhecimentos, orientaÃ§Ãµes e desenvolvimento

            dos colaboradores.

          </p>

        </div>

 

        <button

          type="button"

          className="feedback-btn-atualizar"

          onClick={carregarDados}

          disabled={carregando}

        >

          â†» Atualizar

        </button>

      </div>

 

      {mensagemErro && (

        <div className="feedback-alerta feedback-alerta-erro">

          {mensagemErro}

        </div>

      )}

 

      {mensagemSucesso && (

        <div className="feedback-alerta feedback-alerta-sucesso">

          {mensagemSucesso}

        </div>

      )}

 

      <div className="feedback-resumo">

 

        <div className="feedback-card-resumo">

          <span>Total de feedbacks</span>

          <strong>{feedbacks.length}</strong>

        </div>

 

        <div className="feedback-card-resumo">

          <span>Positivos</span>

          <strong>{totalPositivos}</strong>

        </div>

 

        <div className="feedback-card-resumo">

          <span>Construtivos</span>

          <strong>{totalConstrutivos}</strong>

        </div>

 

        <div className="feedback-card-resumo">

          <span>Reconhecimentos</span>

          <strong>{totalReconhecimentos}</strong>

        </div>

 

      </div>

 

      <section className="feedback-form-card">

 

        <div className="feedback-section-header">

          <div>

            <h2>

              {feedbackEditando !== null

                ? 'Editar feedback'

                : 'Novo feedback'}

            </h2>

 

            <p>

              Registre uma conversa, orientaÃ§Ã£o ou reconhecimento.

            </p>

          </div>

        </div>

 

        <form onSubmit={salvarFeedback}>

 

          <div className="feedback-grid">

 

            <div className="feedback-campo">

              <label htmlFor="feedback-titulo">TÃ­tulo *</label>

 

              <input

                id="feedback-titulo"

                type="text"

                value={formulario.titulo}

                onChange={(e) =>

                  atualizarCampo('titulo', e.target.value)

                }

                placeholder="Ex.: Excelente desempenho"

                required

              />

            </div>

 

            <div className="feedback-campo">

              <label htmlFor="feedback-tipo">Tipo de feedback *</label>

 

              <select

                id="feedback-tipo"

                value={formulario.tipo}

                onChange={(e) =>

                  atualizarCampo('tipo', e.target.value)

                }

              >

                <option value="Positivo">Positivo</option>

                <option value="Construtivo">Construtivo</option>

                <option value="Reconhecimento">Reconhecimento</option>

              </select>

            </div>

 

            <div className="feedback-campo">

              <label htmlFor="feedback-autor">ResponsÃ¡vel pelo feedback</label>

 

              <select

                id="feedback-autor"

                value={formulario.autorId}

                onChange={(e) =>

                  atualizarCampo('autorId', e.target.value)

                }

              >

                <option value="">NÃ£o informado</option>

 

                {colaboradores.map((colaborador) => (

                  <option key={colaborador.id} value={colaborador.id}>

                    {colaborador.nome}

                  </option>

                ))}

              </select>

            </div>

 

            <div className="feedback-campo">

              <label htmlFor="feedback-destinatario">

                Colaborador que receberÃ¡ o feedback *

              </label>

 

              <select

                id="feedback-destinatario"

                value={formulario.destinatarioId}

                onChange={(e) =>

                  atualizarCampo('destinatarioId', e.target.value)

                }

                required

              >

                <option value="">Selecione um colaborador</option>

 

                {colaboradores.map((colaborador) => (

                  <option key={colaborador.id} value={colaborador.id}>

                    {colaborador.nome}

                  </option>

                ))}

              </select>

            </div>

 

            <div className="feedback-campo">

              <label htmlFor="feedback-visibilidade">Visibilidade</label>

 

              <select

                id="feedback-visibilidade"

                value={formulario.visibilidade}

                onChange={(e) =>

                  atualizarCampo('visibilidade', e.target.value)

                }

              >

                <option value="Privado">Privado</option>

                <option value="PÃºblico">PÃºblico</option>

              </select>

            </div>

 

            <div className="feedback-campo feedback-campo-mensagem">

              <label htmlFor="feedback-mensagem">Mensagem *</label>

 

              <textarea

                id="feedback-mensagem"

                value={formulario.mensagem}

                onChange={(e) =>

                  atualizarCampo('mensagem', e.target.value)

                }

                placeholder="Descreva o feedback de forma clara e objetiva..."

                rows={5}

                required

              />

            </div>

 

          </div>

 

          <div className="feedback-form-acoes">

 

            {feedbackEditando !== null && (

              <button

                type="button"

                className="feedback-btn-cancelar"

                onClick={limparFormulario}

              >

                Cancelar ediÃ§Ã£o

              </button>

            )}

 

            <button

              type="submit"

              className="feedback-btn-salvar"

              disabled={salvando}

            >

              {salvando

                ? 'Salvando...'

                : feedbackEditando !== null

                  ? 'Salvar alteraÃ§Ãµes'

                  : 'Cadastrar feedback'}

            </button>

 

          </div>

 

        </form>

 

      </section>

 

      <section className="feedback-lista-card">

 

        <div className="feedback-section-header">

          <div>

            <h2>HistÃ³rico de feedbacks</h2>

            <p>

              Consulte os feedbacks registrados para os colaboradores.

            </p>

          </div>

        </div>

 

        <div className="feedback-filtros">

 

          <input

            type="search"

            value={busca}

            onChange={(e) => setBusca(e.target.value)}

            placeholder="Buscar por tÃ­tulo, mensagem ou colaborador..."

          />

 

          <select

            value={filtroTipo}

            onChange={(e) => setFiltroTipo(e.target.value)}

            aria-label="Filtrar por tipo"

          >

            <option value="Todos">Todos os tipos</option>

            <option value="Positivo">Positivo</option>

            <option value="Construtivo">Construtivo</option>

            <option value="Reconhecimento">Reconhecimento</option>

          </select>

 

          <select

            value={filtroColaborador}

            onChange={(e) => setFiltroColaborador(e.target.value)}

            aria-label="Filtrar por colaborador"

          >

            <option value="Todos">Todos os colaboradores</option>

            {colaboradores.map((colaborador) => (

              <option key={colaborador.id} value={String(colaborador.id)}>

                {colaborador.nome}

              </option>

            ))}

          </select>

 

          <select

            value={filtroResponsavel}

            onChange={(e) => setFiltroResponsavel(e.target.value)}

            aria-label="Filtrar por responsÃ¡vel"

          >

            <option value="Todos">Todos os responsÃ¡veis</option>

            <option value="">NÃ£o informado</option>

            {colaboradores.map((colaborador) => (

              <option key={colaborador.id} value={String(colaborador.id)}>

                {colaborador.nome}

              </option>

            ))}

          </select>

 

          <select

            value={filtroVisibilidade}

            onChange={(e) => setFiltroVisibilidade(e.target.value)}

            aria-label="Filtrar por visibilidade"

          >

            <option value="Todas">Todas as visibilidades</option>

            <option value="Privado">Privado</option>

            <option value="PÃºblico">PÃºblico</option>

          </select>

 

          <button

            type="button"

            className="feedback-btn-cancelar"

            onClick={() => {

              setBusca('')

              setFiltroTipo('Todos')

              setFiltroColaborador('Todos')

              setFiltroResponsavel('Todos')

              setFiltroVisibilidade('Todas')

            }}

          >

            Limpar filtros

          </button>

 

        </div>

 

        {carregando ? (

          <div className="feedback-vazio">

            Carregando feedbacks...

          </div>

        ) : feedbacksFiltrados.length === 0 ? (

          <div className="feedback-vazio">

            <strong>Nenhum feedback encontrado.</strong>

            <p>

              Cadastre um novo feedback ou altere os filtros da pesquisa.

            </p>

          </div>

        ) : (

 

          <div className="feedback-tabela-container">

            <table className="feedback-tabela">

 

              <thead>

                <tr>

                  <th>TÃ­tulo</th>

                  <th>Colaborador</th>

                  <th>Tipo</th>

                  <th>ResponsÃ¡vel</th>

                  <th>Data</th>

                  <th>Visibilidade</th>

                  <th>AÃ§Ãµes</th>

                </tr>

              </thead>

 

              <tbody>

                {feedbacksFiltrados.map((feedback) => {

                  const destinatario =

                    feedback.destinatario?.nome ||

                    colaboradores.find(

                      (item) => item.id === feedback.destinatarioId

                    )?.nome ||

                    'Colaborador nÃ£o identificado'

 

                  const autor =

                    feedback.autor?.nome ||

                    colaboradores.find(

                      (item) => item.id === feedback.autorId

                    )?.nome ||

                    'NÃ£o informado'

 

                  return (

                    <tr key={feedback.id}>

 

                      <td>

                        <strong>{feedback.titulo}</strong>

                        <small>{feedback.mensagem}</small>

                      </td>

 

                      <td>{destinatario}</td>

 

                      <td>

                        <span

                          className={`feedback-tipo feedback-tipo-${feedback.tipo.toLowerCase()}`}

                        >

                          {feedback.tipo}

                        </span>

                      </td>

 

                      <td>{autor}</td>

 

                      <td>{formatarData(feedback.criadoEm)}</td>

 

                      <td>{feedback.visibilidade}</td>

 

                      <td>

                        <div className="feedback-acoes-tabela">

 

                          <button

                            type="button"

                            onClick={() => setFeedbackVisualizando(feedback)}

                            title="Visualizar feedback"

                          >

                            Visualizar

                          </button>

 

                          <button

                            type="button"

                            onClick={() => editarFeedback(feedback)}

                            title="Editar feedback"

                          >

                            Editar

                          </button>

 

                          <button

                            type="button"

                            className="feedback-btn-excluir"

                            onClick={() => excluirFeedback(feedback.id)}

                            title="Excluir feedback"

                          >

                            Excluir

                          </button>

 

                        </div>

                      </td>

 

                    </tr>

                  )

                })}

              </tbody>

 

            </table>

          </div>

        )}

 

      </section>

 

      {feedbackVisualizando && (

        <div

          role="presentation"

          onClick={() => setFeedbackVisualizando(null)}

          style={{

            position: 'fixed',

            inset: 0,

            zIndex: 1000,

            background: 'rgba(15, 23, 42, 0.55)',

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            padding: '24px',

          }}

        >

          <section

            role="dialog"

            aria-modal="true"

            aria-labelledby="feedback-modal-titulo"

            onClick={(evento) => evento.stopPropagation()}

            style={{

              width: '100%',

              maxWidth: '680px',

              maxHeight: '85vh',

              overflowY: 'auto',

              background: '#fff',

              borderRadius: '14px',

              padding: '28px',

              boxShadow: '0 20px 60px rgba(0,0,0,0.25)',

            }}

          >

            <div style={{

              display: 'flex',

              justifyContent: 'space-between',

              alignItems: 'center',

              gap: '16px',

              marginBottom: '20px',

            }}>

              <div>

                <span className="feedback-eyebrow">DETALHES DO REGISTRO</span>

                <h2 id="feedback-modal-titulo" style={{ margin: '6px 0 0' }}>

                  {feedbackVisualizando.titulo}

                </h2>

              </div>

              <button

                type="button"

                className="feedback-btn-cancelar"

                onClick={() => setFeedbackVisualizando(null)}

                aria-label="Fechar detalhes do feedback"

              >

                Fechar

              </button>

            </div>

 

            <div className="feedback-grid">

              <div className="feedback-campo">

                <label>Colaborador</label>

                <strong>

                  {feedbackVisualizando.destinatario?.nome ||

                    colaboradores.find(

                      (item) => item.id === feedbackVisualizando.destinatarioId

                    )?.nome ||

                    'Colaborador nÃ£o identificado'}

                </strong>

              </div>

 

              <div className="feedback-campo">

                <label>ResponsÃ¡vel</label>

                <strong>

                  {feedbackVisualizando.autor?.nome ||

                    colaboradores.find(

                      (item) => item.id === feedbackVisualizando.autorId

                    )?.nome ||

                    'NÃ£o informado'}

                </strong>

              </div>

 

              <div className="feedback-campo">

                <label>Tipo</label>

                <strong>{feedbackVisualizando.tipo}</strong>

              </div>

 

              <div className="feedback-campo">

                <label>Visibilidade</label>

                <strong>{feedbackVisualizando.visibilidade}</strong>

              </div>

 

              <div className="feedback-campo">

                <label>Data do registro</label>

                <strong>{formatarData(feedbackVisualizando.criadoEm)}</strong>

              </div>

 

              {feedbackVisualizando.atualizadoEm && (

                <div className="feedback-campo">

                  <label>Ãšltima atualizaÃ§Ã£o</label>

                  <strong>{formatarData(feedbackVisualizando.atualizadoEm)}</strong>

                </div>

              )}

            </div>

 

            <div className="feedback-campo" style={{ marginTop: '22px' }}>

              <label>Mensagem completa</label>

              <p style={{

                whiteSpace: 'pre-wrap',

                lineHeight: 1.7,

                background: '#f8fafc',

                border: '1px solid #e5e7eb',

                borderRadius: '8px',

                padding: '16px',

                margin: '8px 0 0',

              }}>

                {feedbackVisualizando.mensagem}

              </p>

            </div>

 

            <div style={{

              display: 'flex',

              justifyContent: 'flex-end',

              gap: '10px',

              marginTop: '24px',

            }}>

              <button

                type="button"

                className="feedback-btn-cancelar"

                onClick={() => {

                  const selecionado = feedbackVisualizando

                  setFeedbackVisualizando(null)

                  editarFeedback(selecionado)

                }}

              >

                Editar feedback

              </button>

              <button

                type="button"

                className="feedback-btn-salvar"

                onClick={() => setFeedbackVisualizando(null)}

              >

                Concluir

              </button>

            </div>

          </section>

        </div>

      )}

 

    </div>

  )

}

 

export default Feedback