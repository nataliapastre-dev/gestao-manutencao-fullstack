import {
  useEffect,
  useState,
} from 'react'

import type {
  FormEvent,
} from 'react'

import './ColaboradorForm.css'

/* =========================
   TIPO DO FORMULÁRIO
========================= */

export type DadosColaboradorForm = {
  nome: string
  email: string
  cargo: string
  setor: string
  nivel: string
  gestor: string
  cargoGestor: string
}

/* =========================
   PROPS
========================= */

type ColaboradorFormProps = {
  aberto: boolean
  onClose: () => void
  onSave: (
    dados: DadosColaboradorForm,
  ) => void
  initialData?: DadosColaboradorForm | null
}

/* =========================
   VALORES INICIAIS
========================= */

const formularioInicial: DadosColaboradorForm = {
  nome: '',
  email: '',
  cargo: '',
  setor: 'Manutenção',
  nivel: 'Colaborador',
  gestor: 'João Lucas Forti Mazziero',
  cargoGestor: 'Gerente de Manutenção',
}

/* =========================
   COMPONENTE
========================= */

function ColaboradorForm({
  aberto,
  onClose,
  onSave,
  initialData = null,
}: ColaboradorFormProps) {
  const [formulario, setFormulario] =
    useState<DadosColaboradorForm>(
      formularioInicial,
    )

  const [erro, setErro] = useState('')

  const modoEdicao = initialData !== null

  /* =========================
     ABRIR / FECHAR
  ========================= */

  useEffect(() => {
    if (!aberto) {
      return
    }

    if (initialData) {
      setFormulario({
        ...formularioInicial,
        ...initialData,
      })
    } else {
      setFormulario({
        ...formularioInicial,
      })
    }

    setErro('')

    function fecharComEsc(
      event: KeyboardEvent,
    ) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener(
      'keydown',
      fecharComEsc,
    )

    return () => {
      document.removeEventListener(
        'keydown',
        fecharComEsc,
      )
    }
  }, [
    aberto,
    initialData,
    onClose,
  ])

  /* =========================
     NÃO MOSTRAR SE FECHADO
  ========================= */

  if (!aberto) {
    return null
  }

  /* =========================
     ATUALIZAR CAMPO
  ========================= */

  function atualizarCampo(
    campo: keyof DadosColaboradorForm,
    valor: string,
  ) {
    setFormulario((estadoAtual) => ({
      ...estadoAtual,
      [campo]: valor,
    }))

    if (erro) {
      setErro('')
    }
  }

  /* =========================
     SALVAR
  ========================= */

  function salvar(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const nome = formulario.nome.trim()
    const email = formulario.email.trim()
    const cargo = formulario.cargo.trim()
    const setor = formulario.setor.trim()

    if (
      !nome ||
      !email ||
      !cargo ||
      !setor
    ) {
      setErro(
        'Preencha os campos obrigatórios antes de salvar.',
      )

      return
    }

    if (!email.includes('@')) {
      setErro(
        'Informe um e-mail corporativo válido.',
      )

      return
    }

    onSave({
      ...formulario,
      nome,
      email,
      cargo,
      setor,
    })
  }

  /* =========================
     TELA
  ========================= */

  return (
    <div
      className="colaborador-modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose()
        }
      }}
    >
      <section
        className="colaborador-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="novo-colaborador-title"
      >
        {/* =========================
            CABEÇALHO
        ========================= */}

        <div className="colaborador-modal-header">
          <div>
            <span className="colaborador-form-eyebrow">
              {modoEdicao
                ? 'EDIÇÃO DA EQUIPE'
                : 'CADASTRO DA EQUIPE'}
            </span>

            <h2 id="novo-colaborador-title">
              {modoEdicao
                ? 'Editar colaborador'
                : 'Novo colaborador'}
            </h2>

            <p>
              {modoEdicao
                ? 'Atualize os dados profissionais do colaborador.'
                : 'Cadastre os dados profissionais do colaborador.'}
            </p>
          </div>

          <button
            className="colaborador-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            title="Fechar"
          >
            ×
          </button>
        </div>

        {/* =========================
            FORMULÁRIO
        ========================= */}

        <form
          className="colaborador-form"
          onSubmit={salvar}
        >
          <div className="colaborador-form-grid">
            {/* NOME */}

            <div className="form-field form-field-full">
              <label htmlFor="colaborador-nome">
                Nome completo
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <input
                id="colaborador-nome"
                type="text"
                value={formulario.nome}
                onChange={(event) =>
                  atualizarCampo(
                    'nome',
                    event.target.value,
                  )
                }
                placeholder="Digite o nome completo"
                autoFocus
              />
            </div>

            {/* E-MAIL */}

            <div className="form-field form-field-full">
              <label htmlFor="colaborador-email">
                E-mail corporativo
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <input
                id="colaborador-email"
                type="email"
                value={formulario.email}
                onChange={(event) =>
                  atualizarCampo(
                    'email',
                    event.target.value,
                  )
                }
                placeholder="nome@lets.com.br"
              />
            </div>

            {/* CARGO */}

            <div className="form-field form-field-full">
              <label htmlFor="colaborador-cargo">
                Cargo / Função
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <input
                id="colaborador-cargo"
                type="text"
                value={formulario.cargo}
                onChange={(event) =>
                  atualizarCampo(
                    'cargo',
                    event.target.value,
                  )
                }
                placeholder="Ex.: Aux. Tec. Manutenção II"
              />
            </div>

            {/* SETOR */}

            <div className="form-field">
              <label htmlFor="colaborador-setor">
                Setor
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <input
                id="colaborador-setor"
                type="text"
                value={formulario.setor}
                onChange={(event) =>
                  atualizarCampo(
                    'setor',
                    event.target.value,
                  )
                }
              />
            </div>

            {/* NÍVEL */}

            <div className="form-field">
              <label htmlFor="colaborador-nivel">
                Nível / Perfil
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <select
                id="colaborador-nivel"
                value={formulario.nivel}
                onChange={(event) =>
                  atualizarCampo(
                    'nivel',
                    event.target.value,
                  )
                }
              >
                <option value="Colaborador">
                  Colaborador
                </option>

                <option value="Supervisor">
                  Supervisor
                </option>

                <option value="Coordenador">
                  Coordenador
                </option>
              </select>
            </div>

            {/* GESTOR */}

            <div className="form-field form-field-full">
              <label htmlFor="colaborador-gestor">
                Gestor direto
                <span aria-hidden="true">
                  *
                </span>
              </label>

              <select
                id="colaborador-gestor"
                value={formulario.gestor}
                onChange={(event) =>
                  atualizarCampo(
                    'gestor',
                    event.target.value,
                  )
                }
              >
                <option value="João Lucas Forti Mazziero">
                  João Lucas Forti Mazziero —
                  Gerente de Manutenção
                </option>
              </select>

              <small>
                Quando montarmos a estrutura
                organizacional, este campo poderá
                listar coordenadores e supervisores
                automaticamente.
              </small>
            </div>
          </div>

          {/* =========================
              ERRO
          ========================= */}

          {erro && (
            <div
              className="colaborador-form-error"
              role="alert"
            >
              <strong>
                Revise o cadastro
              </strong>

              <span>
                {erro}
              </span>
            </div>
          )}

          {/* =========================
              BOTÕES
          ========================= */}

          <div className="colaborador-form-actions">
            <button
              className="colaborador-form-cancel"
              type="button"
              onClick={onClose}
            >
              Cancelar
            </button>

            <button
              className="colaborador-form-save"
              type="submit"
            >
              {modoEdicao
                ? 'Salvar alterações'
                : 'Salvar colaborador'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

/* =========================
   EXPORT PADRÃO
========================= */

export default ColaboradorForm