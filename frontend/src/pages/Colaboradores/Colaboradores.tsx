import {

 

 

 

  useCallback,

 

 

 

  useEffect, 

 

 

 

  useMemo,

 

 

 

  useRef,

 

 

 

  useState,

 

 

 

} from 'react'

 

 

 

import type { ChangeEvent } from 'react'

 

 

 

import * as XLSX from 'xlsx'

 

 

 

import ColaboradorForm from '../../components/ColaboradorForm/ColaboradorForm'

 

 

 

import type {

 

 

 

  DadosColaboradorForm,

 

 

 

} from '../../components/ColaboradorForm/ColaboradorForm'

 

 

 

import './Colaboradores.css'

 

 

 

/* =====================================================

 

 

 

   CONFIGURAÇÃO DA API

 

 

 

===================================================== */

 

 

 

// Prioriza a URL definida no .env.

 

// Sem VITE_API_URL, usa o mesmo host do frontend

 

// e a porta 3333 do backend. Assim funciona no computador

 

// (localhost) e no celular (IP da rede local).

 

 

 

const API_URL = (

  import.meta.env.VITE_API_URL ||

  'https://gestao-manutencao-fullstack.onrender.com'

).replace(/\/+$/, '')

 

 

 

/* =====================================================

 

 

 

   TIPOS

 

 

 

===================================================== */

 

 

 

type StatusColaborador = 'Ativo' | 'Inativo'

 

 

 

type Colaborador = {

 

 

 

  id: number

 

 

 

  nome: string

 

 

 

  cargo: string

 

 

 

  nivel: string

 

 

 

  email: string

 

 

 

  gestor: string

 

 

 

  cargoGestor: string

 

 

 

  setor: string

 

 

 

  status: StatusColaborador

 

 

 

}

 

 

 

type LinhaPlanilha = Array<

 

 

 

  string | number | boolean | null | undefined

 

 

 

>

 

 

 

type RegistroAPI = Record<string, unknown>

 

 

 

/* =====================================================

 

 

 

   FUNÇÕES AUXILIARES

 

 

 

===================================================== */

 

 

 

function normalizarTexto(valor: unknown): string {

 

 

 

  return String(valor ?? '')

 

 

 

    .trim()

 

 

 

    .replace(/\s+/g, ' ')

 

 

 

}

 

 

 

function normalizarCabecalho(valor: unknown): string {

 

 

 

  return normalizarTexto(valor)

 

 

 

    .normalize('NFD')

 

 

 

    .replace(/[\u0300-\u036f]/g, '')

 

 

 

    .toLowerCase()

 

 

 

}

 

 

 

function emailEstaPendente(email: string): boolean {

 

 

 

  const valor = email.trim().toLowerCase()

 

 

 

  return (

 

 

 

    !valor ||

 

 

 

    valor === 'pendente' ||

 

 

 

    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)

 

 

 

  )

 

 

 

}

 

 

 

function localizarColuna(

 

 

 

  cabecalho: LinhaPlanilha,

 

 

 

  possibilidades: string[],

 

 

 

): number {

 

 

 

  return cabecalho.findIndex((coluna) =>

 

 

 

    possibilidades.some(

 

 

 

      (possibilidade) =>

 

 

 

        normalizarCabecalho(coluna) ===

 

 

 

        normalizarCabecalho(possibilidade),

 

 

 

    ),

 

 

 

  )

 

 

 

}

 

 

 

/* =====================================================

 

 

 

   TRATAMENTO DA RESPOSTA DA API

 

 

 

===================================================== */

 

 

 

function extrairColaboradores(

 

 

 

  resposta: unknown,

 

 

 

): unknown[] {

 

 

 

  if (Array.isArray(resposta)) {

 

 

 

    return resposta

 

 

 

  }

 

 

 

  if (resposta && typeof resposta === 'object') {

 

 

 

    const dados = resposta as RegistroAPI

 

 

 

    for (const chave of [

 

 

 

      'colaboradores',

 

 

 

      'dados',

 

 

 

      'items',

 

 

 

      'resultados',

 

 

 

    ]) {

 

 

 

      if (Array.isArray(dados[chave])) {

 

 

 

        return dados[chave] as unknown[]

 

 

 

      }

 

 

 

    }

 

 

 

  }

 

 

 

  throw new Error(

 

 

 

    'A API retornou um formato de colaboradores inesperado.',

 

 

 

  )

 

 

 

}

 

 

 

function mapearColaborador(

 

 

 

  valor: unknown,

 

 

 

): Colaborador {

 

 

 

  if (!valor || typeof valor !== 'object') {

 

 

 

    throw new Error(

 

 

 

      'A API retornou um colaborador inválido.',

 

 

 

    )

 

 

 

  }

 

 

 

  const registro = valor as RegistroAPI

 

 

 

  const status: StatusColaborador =

 

 

 

    normalizarCabecalho(registro.status) === 'inativo'

 

 

 

      ? 'Inativo'

 

 

 

      : 'Ativo'

 

 

 

  const gestor = registro.gestor

 

 

 

  return {

 

 

 

    id: Number(registro.id),

 

 

 

    nome: normalizarTexto(registro.nome),

 

 

 

    cargo: normalizarTexto(registro.cargo),

 

 

 

    nivel:

 

 

 

      normalizarTexto(registro.nivel) || 'Colaborador',

 

 

 

    email: normalizarTexto(registro.email),

 

 

 

    gestor:

 

 

 

      typeof gestor === 'object' && gestor !== null

 

 

 

        ? normalizarTexto(

 

 

 

            (gestor as RegistroAPI).nome,

 

 

 

          )

 

 

 

        : normalizarTexto(gestor),

 

 

 

    cargoGestor: normalizarTexto(

 

 

 

      typeof gestor === 'object' && gestor !== null

 

 

 

        ? (gestor as RegistroAPI).cargo

 

 

 

        : registro.cargoGestor,

 

 

 

    ) || normalizarTexto(registro.cargoGestor),

 

 

 

    setor:

 

 

 

      normalizarTexto(registro.setor) ||

 

 

 

      'Manutenção',

 

 

 

    status,

 

 

 

  }

 

 

 

}

 

 

 

async function lerResposta(

 

 

 

  resposta: Response,

 

 

 

): Promise<unknown> {

 

 

 

  return resposta.json().catch(() => null)

 

 

 

}

 

 

 

function mensagemDaAPI(

 

 

 

  resultado: unknown,

 

 

 

): string {

 

 

 

  if (!resultado || typeof resultado !== 'object') {

 

 

 

    return ''

 

 

 

  }

 

 

 

  const dados = resultado as RegistroAPI

 

 

 

  return normalizarTexto(

 

 

 

    dados.mensagem ?? dados.message ?? dados.error,

 

 

 

  )

 

 

 

}

 

 

 

/* =====================================================

 

 

 

   COMPONENTE

 

 

 

===================================================== */

 

 

 

function Colaboradores() {

 

 

 

  const inputArquivoRef =

 

 

 

    useRef<HTMLInputElement>(null)

 

 

 

  /* ---------------------------------------------------

 

 

 

     ESTADOS PRINCIPAIS

 

 

 

  --------------------------------------------------- */

 

 

 

  const [colaboradores, setColaboradores] =

 

 

 

    useState<Colaborador[]>([])

 

 

 

  const [busca, setBusca] = useState('')

 

 

 

  const [filtroStatus, setFiltroStatus] =

 

 

 

    useState('todos')

 

 

 

  const [formularioAberto, setFormularioAberto] =

 

 

 

    useState(false)

 

 

 

  const [colaboradorEmEdicao, setColaboradorEmEdicao] =

 

 

 

    useState<Colaborador | null>(null)

 

 

 

  const [acoesAbertasId, setAcoesAbertasId] =

 

 

 

    useState<number | null>(null)

 

 

 

  const [carregando, setCarregando] =

 

 

 

    useState(true)

 

 

 

  const [erroApi, setErroApi] = useState('')

 

 

 

  const [mensagem, setMensagem] = useState('')

 

 

 

  /* ---------------------------------------------------

 

 

 

     ESTADOS DA IMPORTAÇÃO OPCIONAL

 

 

 

  --------------------------------------------------- */

 

 

 

  const [nomeArquivo, setNomeArquivo] = useState('')

 

 

 

  const [erroImportacao, setErroImportacao] =

 

 

 

    useState('')

 

 

 

  const [preVisualizacao, setPreVisualizacao] =

 

 

 

    useState<Colaborador[]>([])

 

 

 

  /* ===================================================

 

 

 

     CARREGAR DADOS DO BANCO DE DADOS

 

 

 

  =================================================== */

 

 

 

  const carregarColaboradores = useCallback(

 

 

 

    async () => {

 

 

 

      setCarregando(true)

 

 

 

      setErroApi('')

 

 

 

      try {

 

 

 

        // A API usa paginação. Buscamos todas as páginas para não

 

 

 

        // deixar colaboradores de fora quando o total exceder o limite.

 

 

 

        const limite = 100

 

 

 

        let pagina = 1

 

 

 

        let totalPaginas = 1

 

 

 

        const todosRegistros: unknown[] = []

 

 

 

        do {

 

 

 

          const resposta = await fetch(

 

 

 

            `${API_URL}/colaboradores?pagina=${pagina}&limite=${limite}`,

 

 

 

            { cache: 'no-store' },

 

 

 

          )

 

 

 

          if (!resposta.ok) {

 

 

 

            throw new Error(

 

 

 

              `Não foi possível carregar os colaboradores (HTTP ${resposta.status}).`,

 

 

 

            )

 

 

 

          }

 

 

 

          const json: unknown = await resposta.json()

 

 

 

          todosRegistros.push(...extrairColaboradores(json))

 

 

 

          if (

 

 

 

            json &&

 

 

 

            typeof json === 'object' &&

 

 

 

            'paginacao' in json

 

 

 

          ) {

 

 

 

            const paginacao = (json as {

 

 

 

              paginacao?: { totalPaginas?: number; total?: number }

 

 

 

            }).paginacao

 

 

 

            if (

 

 

 

              paginacao &&

 

 

 

              Number.isFinite(paginacao.totalPaginas) &&

 

 

 

              Number(paginacao.totalPaginas) > 0

 

 

 

            ) {

 

 

 

              totalPaginas = Number(paginacao.totalPaginas)

 

 

 

            } else if (

 

 

 

              paginacao &&

 

 

 

              Number.isFinite(paginacao.total) &&

 

 

 

              Number(paginacao.total) >= 0

 

 

 

            ) {

 

 

 

              totalPaginas = Math.max(

 

 

 

                1,

 

 

 

                Math.ceil(Number(paginacao.total) / limite),

 

 

 

              )

 

 

 

            }

 

 

 

          } else if (pagina === 1 && todosRegistros.length < limite) {

 

 

 

            totalPaginas = 1

 

 

 

          }

 

 

 

          pagina += 1

 

 

 

        } while (pagina <= totalPaginas)

 

 

 

        // Deduplica por ID para evitar duplicações caso a API repita algum item.

 

 

 

        const unicosPorId = new Map<number, unknown>()

 

 

 

        for (const registro of todosRegistros) {

 

 

 

          if (registro && typeof registro === 'object' && 'id' in registro) {

 

 

 

            const id = Number((registro as { id: unknown }).id)

 

 

 

            if (Number.isFinite(id) && id > 0) {

 

 

 

              unicosPorId.set(id, registro)

 

 

 

            }

 

 

 

          }

 

 

 

        }

 

 

 

        const lista = Array.from(unicosPorId.values())

 

 

 

          .map(mapearColaborador)

 

 

 

          .filter(

 

 

 

            (colaborador) =>

 

 

 

              Number.isFinite(colaborador.id) &&

 

 

 

              colaborador.id > 0,

 

 

 

          )

 

 

 

        setColaboradores(lista)

 

 

 

      } catch (erro) {

 

 

 

        console.error(

 

 

 

          'Erro ao carregar colaboradores:',

 

 

 

          erro,

 

 

 

        )

 

 

 

        setErroApi(

 

 

 

          erro instanceof Error

 

 

 

            ? erro.message

 

 

 

            : 'Não foi possível conectar à API.',

 

 

 

        )

 

 

 

      } finally {

 

 

 

        setCarregando(false)

 

 

 

      }

 

 

 

    },

 

 

 

    [],

 

 

 

  )

 

 

 

  useEffect(() => {

 

 

 

    void carregarColaboradores()

 

 

 

  }, [carregarColaboradores])

 

 

 

  /* ===================================================

 

 

 

     IMPORTAÇÃO OPCIONAL DE PLANILHA

 

 

 

  =================================================== */

 

 

 

  function abrirSeletorArquivo() {

 

 

 

    inputArquivoRef.current?.click()

 

 

 

  }

 

 

 

  async function lerPlanilha(

 

 

 

    event: ChangeEvent<HTMLInputElement>,

 

 

 

  ) {

 

 

 

    const arquivo = event.target.files?.[0]

 

 

 

    if (!arquivo) return

 

 

 

    setErroImportacao('')

 

 

 

    setMensagem('')

 

 

 

    setNomeArquivo('')

 

 

 

    setPreVisualizacao([])

 

 

 

    try {

 

 

 

      const dados = await arquivo.arrayBuffer()

 

 

 

      const workbook = XLSX.read(dados, {

 

 

 

        type: 'array',

 

 

 

      })

 

 

 

      const nomeAba =

 

 

 

        workbook.SheetNames.find(

 

 

 

          (nome) =>

 

 

 

            normalizarCabecalho(nome) ===

 

 

 

            'importacao_sistema',

 

 

 

        ) ?? workbook.SheetNames[0]

 

 

 

      if (!nomeAba) {

 

 

 

        throw new Error(

 

 

 

          'Nenhuma aba foi encontrada na planilha.',

 

 

 

        )

 

 

 

      }

 

 

 

      const linhas =

 

 

 

        XLSX.utils.sheet_to_json<LinhaPlanilha>(

 

 

 

          workbook.Sheets[nomeAba],

 

 

 

          {

 

 

 

            header: 1,

 

 

 

            defval: '',

 

 

 

            raw: false,

 

 

 

          },

 

 

 

        )

 

 

 

      const indiceCabecalho = linhas.findIndex(

 

 

 

        (linha) => {

 

 

 

          const valores =

 

 

 

            linha.map(normalizarCabecalho)

 

 

 

          return (

 

 

 

            valores.includes('nome') ||

 

 

 

            valores.includes('nome completo') ||

 

 

 

            valores.includes('colaborador')

 

 

 

          )

 

 

 

        },

 

 

 

      )

 

 

 

      if (indiceCabecalho === -1) {

 

 

 

        throw new Error(

 

 

 

          'Não encontrei o cabeçalho da tabela de colaboradores.',

 

 

 

        )

 

 

 

      }

 

 

 

      const cabecalho = linhas[indiceCabecalho]

 

 

 

      const colunaNome = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Nome', 'Nome completo', 'Colaborador'],

 

 

 

      )

 

 

 

      const colunaCargo = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        [

 

 

 

          'Cargo/Função',

 

 

 

          'Cargo / Função',

 

 

 

          'Cargo',

 

 

 

          'Função',

 

 

 

        ],

 

 

 

      )

 

 

 

      const colunaNivel = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Nível', 'Perfil'],

 

 

 

      )

 

 

 

      const colunaEmail = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        [

 

 

 

          'E-mail',

 

 

 

          'Email',

 

 

 

          'E-mail corporativo',

 

 

 

        ],

 

 

 

      )

 

 

 

      const colunaGestor = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Gestor direto', 'Gestor'],

 

 

 

      )

 

 

 

      const colunaCargoGestor = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Cargo do gestor', 'Cargo gestor'],

 

 

 

      )

 

 

 

      const colunaSetor = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Setor', 'Departamento'],

 

 

 

      )

 

 

 

      const colunaStatus = localizarColuna(

 

 

 

        cabecalho,

 

 

 

        ['Status', 'Situação'],

 

 

 

      )

 

 

 

      if (

 

 

 

        colunaNome === -1 ||

 

 

 

        colunaCargo === -1

 

 

 

      ) {

 

 

 

        throw new Error(

 

 

 

          'A planilha precisa conter as colunas Nome e Cargo/Função.',

 

 

 

        )

 

 

 

      }

 

 

 

      const registros: Colaborador[] = linhas

 

 

 

        .slice(indiceCabecalho + 1)

 

 

 

        .filter((linha) =>

 

 

 

          normalizarTexto(

 

 

 

            linha[colunaNome],

 

 

 

          ).length > 0,

 

 

 

        )

 

 

 

        .map((linha, indice) => {

 

 

 

          const statusPlanilha =

 

 

 

            colunaStatus >= 0

 

 

 

              ? normalizarTexto(

 

 

 

                  linha[colunaStatus],

 

 

 

                )

 

 

 

              : 'Ativo'

 

 

 

          return {

 

 

 

            // ID temporário para a prévia.

 

 

 

            // O ID definitivo é gerado pelo banco.

 

 

 

            id: -(indice + 1),

 

 

 

            nome: normalizarTexto(

 

 

 

              linha[colunaNome],

 

 

 

            ),

 

 

 

            cargo: normalizarTexto(

 

 

 

              linha[colunaCargo],

 

 

 

            ),

 

 

 

            nivel:

 

 

 

              colunaNivel >= 0

 

 

 

                ? normalizarTexto(

 

 

 

                    linha[colunaNivel],

 

 

 

                  )

 

 

 

                : 'Colaborador',

 

 

 

            email:

 

 

 

              colunaEmail >= 0

 

 

 

                ? normalizarTexto(

 

 

 

                    linha[colunaEmail],

 

 

 

                  )

 

 

 

                : '',

 

 

 

            gestor:

 

 

 

              colunaGestor >= 0

 

 

 

                ? normalizarTexto(

 

 

 

                    linha[colunaGestor],

 

 

 

                  )

 

 

 

                : '',

 

 

 

            cargoGestor:

 

 

 

              colunaCargoGestor >= 0

 

 

 

                ? normalizarTexto(

 

 

 

                    linha[colunaCargoGestor],

 

 

 

                  )

 

 

 

                : '',

 

 

 

            setor:

 

 

 

              (

 

 

 

                colunaSetor >= 0

 

 

 

                  ? normalizarTexto(

 

 

 

                      linha[colunaSetor],

 

 

 

                    )

 

 

 

                  : ''

 

 

 

              ) || 'Manutenção',

 

 

 

            status:

 

 

 

              normalizarCabecalho(

 

 

 

                statusPlanilha,

 

 

 

              ) === 'inativo'

 

 

 

                ? 'Inativo'

 

 

 

                : 'Ativo',

 

 

 

          }

 

 

 

        })

 

 

 

      if (registros.length === 0) {

 

 

 

        throw new Error(

 

 

 

          'Nenhum colaborador válido foi encontrado.',

 

 

 

        )

 

 

 

      }

 

 

 

      setNomeArquivo(arquivo.name)

 

 

 

      setPreVisualizacao(registros)

 

 

 

    } catch (erro) {

 

 

 

      console.error(

 

 

 

        'Erro ao importar planilha:',

 

 

 

        erro,

 

 

 

      )

 

 

 

      setErroImportacao(

 

 

 

        erro instanceof Error

 

 

 

          ? erro.message

 

 

 

          : 'Não foi possível ler a planilha.',

 

 

 

      )

 

 

 

    } finally {

 

 

 

      // Permite selecionar o mesmo arquivo novamente.

 

 

 

      event.target.value = ''

 

 

 

    }

 

 

 

  }

 

 

 

  /* ===================================================

 

 

 

     ESTATÍSTICAS DA PRÉVIA

 

 

 

  =================================================== */

 

 

 

  const registrosPendentes = useMemo(

 

 

 

    () =>

 

 

 

      preVisualizacao.filter(

 

 

 

        (colaborador) =>

 

 

 

          emailEstaPendente(colaborador.email),

 

 

 

      ),

 

 

 

    [preVisualizacao],

 

 

 

  )

 

 

 

  const registrosValidos =

 

 

 

    preVisualizacao.length -

 

 

 

    registrosPendentes.length

 

 

 

  /* ===================================================

 

 

 

     CONFIRMAR IMPORTAÇÃO NO BANCO

 

 

 

  =================================================== */

 

 

 

  async function confirmarImportacao() {

 

 

 

    if (preVisualizacao.length === 0) return

 

 

 

    setErroImportacao('')

 

 

 

    setMensagem('')

 

 

 

    try {

 

 

 

      /*

 

 

 

       * A planilha é opcional.

 

 

 

       * Os registros só são enviados ao banco

 

 

 

       * depois que o usuário confirma a importação.

 

 

 

       */

 

 

 

      const limite = 100

 

 

 

      let pagina = 1

 

 

 

      let totalPaginas = 1

 

 

 

      const registrosExistentes: unknown[] = []

 

 

 

 

 

 

 

      do {

 

 

 

        const respostaLista = await fetch(

 

 

 

          `${API_URL}/colaboradores?pagina=${pagina}&limite=${limite}`,

 

 

 

          { cache: 'no-store' },

 

 

 

        )

 

 

 

 

 

 

 

        if (!respostaLista.ok) {

 

 

 

          throw new Error(

 

 

 

            `Não foi possível consultar os colaboradores existentes (HTTP ${respostaLista.status}).`,

 

 

 

          )

 

 

 

        }

 

 

 

 

 

 

 

        const jsonLista: unknown = await respostaLista.json()

 

 

 

        registrosExistentes.push(...extrairColaboradores(jsonLista))

 

 

 

 

 

 

 

        if (

 

 

 

          jsonLista &&

 

 

 

          typeof jsonLista === 'object' &&

 

 

 

          'paginacao' in jsonLista

 

 

 

        ) {

 

 

 

          const paginacao = (jsonLista as {

 

 

 

            paginacao?: { totalPaginas?: number; total?: number }

 

 

 

          }).paginacao

 

 

 

 

 

 

 

          if (

 

 

 

            paginacao &&

 

 

 

            Number.isFinite(paginacao.totalPaginas) &&

 

 

 

            Number(paginacao.totalPaginas) > 0

 

 

 

          ) {

 

 

 

            totalPaginas = Number(paginacao.totalPaginas)

 

 

 

          } else if (

 

 

 

            paginacao &&

 

 

 

            Number.isFinite(paginacao.total) &&

 

 

 

            Number(paginacao.total) >= 0

 

 

 

          ) {

 

 

 

            totalPaginas = Math.max(

 

 

 

              1,

 

 

 

              Math.ceil(Number(paginacao.total) / limite),

 

 

 

            )

 

 

 

          }

 

 

 

        } else if (pagina === 1 && registrosExistentes.length < limite) {

 

 

 

          totalPaginas = 1

 

 

 

        }

 

 

 

 

 

 

 

        pagina += 1

 

 

 

      } while (pagina <= totalPaginas)

 

 

 

 

 

 

 

      const existentes = registrosExistentes.map(mapearColaborador)

 

 

 

      const idsPorNome = new Map<string, number>()

 

 

 

      for (const colaborador of existentes) {

 

 

 

        idsPorNome.set(

 

 

 

          normalizarCabecalho(

 

 

 

            colaborador.nome,

 

 

 

          ),

 

 

 

          colaborador.id,

 

 

 

        )

 

 

 

      }

 

 

 

      const nomesPlanilha = new Set<string>()

 

 

 

      const payload = preVisualizacao.map(

 

 

 

        (colaborador) => {

 

 

 

          const chaveNome =

 

 

 

            normalizarCabecalho(

 

 

 

              colaborador.nome,

 

 

 

            )

 

 

 

          if (nomesPlanilha.has(chaveNome)) {

 

 

 

            throw new Error(

 

 

 

              `O nome "${colaborador.nome}" aparece mais de uma vez na planilha.`,

 

 

 

            )

 

 

 

          }

 

 

 

          nomesPlanilha.add(chaveNome)

 

 

 

          const nomeGestor = normalizarTexto(

 

 

 

            colaborador.gestor,

 

 

 

          )

 

 

 

          const gestorExistenteId =

 

 

 

            nomeGestor

 

 

 

              ? idsPorNome.get(

 

 

 

                  normalizarCabecalho(

 

 

 

                    nomeGestor,

 

 

 

                  ),

 

 

 

                )

 

 

 

              : null

 

 

 

          if (

 

 

 

            nomeGestor &&

 

 

 

            gestorExistenteId === undefined

 

 

 

          ) {

 

 

 

            throw new Error(

 

 

 

              `Não encontrei o gestor "${nomeGestor}" no banco. Cadastre o gestor antes de importar essa pessoa.`,

 

 

 

            )

 

 

 

          }

 

 

 

          return {

 

 

 

            nome: colaborador.nome,

 

 

 

            cargo: colaborador.cargo,

 

 

 

            nivel:

 

 

 

              colaborador.nivel ||

 

 

 

              'Colaborador',

 

 

 

            email:

 

 

 

              normalizarTexto(

 

 

 

                colaborador.email,

 

 

 

              ) || null,

 

 

 

            setor:

 

 

 

              colaborador.setor ||

 

 

 

              'Manutenção',

 

 

 

            centroCusto: 'CC-MANUTENCAO',

 

 

 

            unidade: 'Unidade Principal',

 

 

 

            status: colaborador.status,

 

 

 

            gestorId:

 

 

 

              gestorExistenteId ?? null,

 

 

 

          }

 

 

 

        },

 

 

 

      )

 

 

 

      const respostaImportacao = await fetch(

 

 

 

        `${API_URL}/colaboradores/importar`,

 

 

 

        {

 

 

 

          method: 'POST',

 

 

 

          headers: {

 

 

 

            'Content-Type': 'application/json',

 

 

 

          },

 

 

 

          body: JSON.stringify({

 

 

 

            colaboradores: payload,

 

 

 

          }),

 

 

 

        },

 

 

 

      )

 

 

 

      const resultado: unknown =

 

 

 

        await lerResposta(respostaImportacao)

 

 

 

      if (!respostaImportacao.ok) {

 

 

 

        throw new Error(

 

 

 

          mensagemDaAPI(resultado) ||

 

 

 

            `A API recusou a importação (HTTP ${respostaImportacao.status}).`,

 

 

 

        )

 

 

 

      }

 

 

 

      const dadosResultado =

 

 

 

        resultado &&

 

 

 

        typeof resultado === 'object'

 

 

 

          ? (resultado as RegistroAPI)

 

 

 

          : {}

 

 

 

      const criados = Number(

 

 

 

        dadosResultado.criados ?? 0,

 

 

 

      )

 

 

 

      const ignorados = Number(

 

 

 

        dadosResultado.ignorados ?? 0,

 

 

 

      )

 

 

 

      const erros = Array.isArray(

 

 

 

        dadosResultado.erros,

 

 

 

      )

 

 

 

        ? dadosResultado.erros as Array<{

 

 

 

            nome?: string

 

 

 

            mensagem?: string

 

 

 

          }>

 

 

 

        : []

 

 

 

      await carregarColaboradores()

 

 

 

      setPreVisualizacao([])

 

 

 

      setNomeArquivo('')

 

 

 

      if (erros.length > 0) {

 

 

 

        const detalhes = erros

 

 

 

          .slice(0, 5)

 

 

 

          .map(

 

 

 

            (item) =>

 

 

 

              `${item.nome ?? 'Registro'}: ${item.mensagem ?? 'erro'}`,

 

 

 

          )

 

 

 

          .join(' | ')

 

 

 

        setErroImportacao(

 

 

 

          `Importação concluída com avisos: ${criados} criados e ${ignorados} ignorados. ${detalhes}`,

 

 

 

        )

 

 

 

      } else {

 

 

 

        setMensagem(

 

 

 

          `Importação concluída! ${criados} colaboradores criados e ${ignorados} ignorados.`,

 

 

 

        )

 

 

 

      }

 

 

 

    } catch (erro) {

 

 

 

      console.error(

 

 

 

        'Erro ao confirmar importação:',

 

 

 

        erro,

 

 

 

      )

 

 

 

      setErroImportacao(

 

 

 

        erro instanceof Error

 

 

 

          ? erro.message

 

 

 

          : 'Não foi possível importar a planilha. Verifique se a API está ativa.',

 

 

 

      )

 

 

 

    }

 

 

 

  }

 

 

 

  function cancelarImportacao() {

 

 

 

    setPreVisualizacao([])

 

 

 

    setNomeArquivo('')

 

 

 

    setErroImportacao('')

 

 

 

  }

 

 

 

  /* ===================================================

 

 

 

     CADASTRO DIRETO NO SISTEMA

 

 

 

  =================================================== */

 

 

 

  async function adicionarColaborador(

 

 

 

    dados: DadosColaboradorForm,

 

 

 

  ) {

 

 

 

    setMensagem('')

 

 

 

    setErroApi('')

 

 

 

    try {

 

 

 

      const resposta = await fetch(

 

 

 

        `${API_URL}/colaboradores`,

 

 

 

        {

 

 

 

          method: 'POST',

 

 

 

          headers: {

 

 

 

            'Content-Type': 'application/json',

 

 

 

          },

 

 

 

          body: JSON.stringify({

 

 

 

            nome: dados.nome.trim(),

 

 

 

            cargo: dados.cargo.trim(),

 

 

 

            nivel:

 

 

 

              dados.nivel || 'Colaborador',

 

 

 

            email:

 

 

 

              dados.email?.trim() || null,

 

 

 

            setor:

 

 

 

              dados.setor || 'Manutenção',

 

 

 

            centroCusto: 'CC-MANUTENCAO',

 

 

 

            unidade: 'Unidade Principal',

 

 

 

            status: 'Ativo',

 

 

 

          }),

 

 

 

        },

 

 

 

      )

 

 

 

      const resultado: unknown =

 

 

 

        await lerResposta(resposta)

 

 

 

      if (!resposta.ok) {

 

 

 

        throw new Error(

 

 

 

          mensagemDaAPI(resultado) ||

 

 

 

            `Não foi possível cadastrar o colaborador (HTTP ${resposta.status}).`,

 

 

 

        )

 

 

 

      }

 

 

 

      setFormularioAberto(false)

 

 

 

      await carregarColaboradores()

 

 

 

      setMensagem(

 

 

 

        'Colaborador cadastrado com sucesso!',

 

 

 

      )

 

 

 

    } catch (erro) {

 

 

 

      console.error(

 

 

 

        'Erro ao cadastrar colaborador:',

 

 

 

        erro,

 

 

 

      )

 

 

 

      setMensagem(

 

 

 

        erro instanceof Error

 

 

 

          ? erro.message

 

 

 

          : 'Não foi possível cadastrar o colaborador.',

 

 

 

      )

 

 

 

    }

 

 

 

  }

 

 

 

  /* ===================================================

 

 

 

     EDIÇÃO DE COLABORADOR

 

 

 

  =================================================== */

 

 

 

  async function atualizarColaborador(

 

 

 

    dados: DadosColaboradorForm,

 

 

 

  ) {

 

 

 

    if (!colaboradorEmEdicao) return

 

 

 

    setMensagem('')

 

 

 

    setErroApi('')

 

 

 

    try {

 

 

 

      const resposta = await fetch(

 

 

 

        `${API_URL}/colaboradores/${colaboradorEmEdicao.id}`,

 

 

 

        {

 

 

 

          method: 'PATCH',

 

 

 

          headers: {

 

 

 

            'Content-Type': 'application/json',

 

 

 

          },

 

 

 

          body: JSON.stringify({

 

 

 

            nome: dados.nome.trim(),

 

 

 

            cargo: dados.cargo.trim(),

 

 

 

            nivel: dados.nivel || 'Colaborador',

 

 

 

            email: dados.email.trim() || null,

 

 

 

            setor: dados.setor || 'Manutenção',

 

 

 

            gestorId: null,

 

 

 

          }),

 

 

 

        },

 

 

 

      )

 

 

 

      const resultado: unknown = await lerResposta(resposta)

 

 

 

      if (!resposta.ok) {

 

 

 

        throw new Error(

 

 

 

          mensagemDaAPI(resultado) ||

 

 

 

            `Não foi possível atualizar o colaborador (HTTP ${resposta.status}).`,

 

 

 

        )

 

 

 

      }

 

 

 

      setColaboradorEmEdicao(null)

 

 

 

      await carregarColaboradores()

 

 

 

      setMensagem('Colaborador atualizado com sucesso!')

 

 

 

    } catch (erro) {

 

 

 

      console.error('Erro ao atualizar colaborador:', erro)

 

 

 

      setMensagem(

 

 

 

        erro instanceof Error

 

 

 

          ? erro.message

 

 

 

          : 'Não foi possível atualizar o colaborador.',

 

 

 

      )

 

 

 

    }

 

 

 

  }

 

 

 

  /* ===================================================

 

 

 

     EXCLUSÃO DE COLABORADOR

 

 

 

  =================================================== */

 

 

 

  async function excluirColaborador(

 

 

 

    colaborador: Colaborador,

 

 

 

  ) {

 

 

 

    const confirmou = window.confirm(

 

 

 

      `Tem certeza de que deseja excluir ${colaborador.nome}? Esta ação não pode ser desfeita.`,

 

 

 

    )

 

 

 

    if (!confirmou) return

 

 

 

    setMensagem('')

 

 

 

    setErroApi('')

 

 

 

    try {

 

 

 

      const resposta = await fetch(

 

 

 

        `${API_URL}/colaboradores/${colaborador.id}`,

 

 

 

        { method: 'DELETE' },

 

 

 

      )

 

 

 

      const resultado: unknown = await lerResposta(resposta)

 

 

 

      if (!resposta.ok) {

 

 

 

        throw new Error(

 

 

 

          mensagemDaAPI(resultado) ||

 

 

 

            `Não foi possível excluir o colaborador (HTTP ${resposta.status}).`,

 

 

 

        )

 

 

 

      }

 

 

 

      setAcoesAbertasId(null)

 

 

 

      await carregarColaboradores()

 

 

 

      setMensagem('Colaborador excluído com sucesso!')

 

 

 

    } catch (erro) {

 

 

 

      console.error('Erro ao excluir colaborador:', erro)

 

 

 

      setMensagem(

 

 

 

        erro instanceof Error

 

 

 

          ? erro.message

 

 

 

          : 'Não foi possível excluir o colaborador.',

 

 

 

      )

 

 

 

    }

 

 

 

  }

 

 

 

  /* ===================================================

 

 

 

     FILTROS E INDICADORES

 

 

 

  =================================================== */

 

 

 

  // Mantém todos os registros retornados pela API.

 

 

 

  // A tela de início contabiliza os 53 registros; excluir o nível

 

 

 

  // Admin/Master aqui causava a diferença de 1 colaborador.

 

 

 

  const equipeSemAdmin = useMemo(

 

 

 

    () => colaboradores,

 

 

 

    [colaboradores],

 

 

 

  )

 

 

 

  const colaboradoresFiltrados = useMemo(

 

 

 

    () => {

 

 

 

      const termo = busca

 

 

 

        .trim()

 

 

 

        .toLowerCase()

 

 

 

      return equipeSemAdmin.filter(

 

 

 

        (colaborador) => {

 

 

 

          const correspondeBusca =

 

 

 

            !termo ||

 

 

 

            colaborador.nome

 

 

 

              .toLowerCase()

 

 

 

              .includes(termo) ||

 

 

 

            colaborador.email

 

 

 

              .toLowerCase()

 

 

 

              .includes(termo) ||

 

 

 

            colaborador.cargo

 

 

 

              .toLowerCase()

 

 

 

              .includes(termo) ||

 

 

 

            colaborador.nivel

 

 

 

              .toLowerCase()

 

 

 

              .includes(termo) ||

 

 

 

            colaborador.setor

 

 

 

              .toLowerCase()

 

 

 

              .includes(termo)

 

 

 

          const correspondeStatus =

 

 

 

            filtroStatus === 'todos' ||

 

 

 

            colaborador.status.toLowerCase() ===

 

 

 

              filtroStatus

 

 

 

          return (

 

 

 

            correspondeBusca &&

 

 

 

            correspondeStatus

 

 

 

          )

 

 

 

        },

 

 

 

      )

 

 

 

    },

 

 

 

    [

 

 

 

      equipeSemAdmin,

 

 

 

      busca,

 

 

 

      filtroStatus,

 

 

 

    ],

 

 

 

  )

 

 

 

  const totalColaboradores =

 

 

 

    equipeSemAdmin.filter(

 

 

 

      (colaborador) =>

 

 

 

        colaborador.status === 'Ativo',

 

 

 

    ).length

 

 

 

  const totalCoordenadores =

 

 

 

    equipeSemAdmin.filter(

 

 

 

      (colaborador) =>

 

 

 

        normalizarCabecalho(

 

 

 

          colaborador.nivel,

 

 

 

        ) === 'coordenador' &&

 

 

 

        colaborador.status === 'Ativo',

 

 

 

    ).length

 

 

 

  const totalSupervisores =

 

 

 

    equipeSemAdmin.filter(

 

 

 

      (colaborador) =>

 

 

 

        normalizarCabecalho(

 

 

 

          colaborador.nivel,

 

 

 

        ) === 'supervisor' &&

 

 

 

        colaborador.status === 'Ativo',

 

 

 

    ).length

 

 

 

  /* ===================================================

 

 

 

     INTERFACE

 

 

 

  =================================================== */

 

 

 

  return (

 

 

 

    <div className="colaboradores-page">

 

 

 

      {/* CABEÇALHO */}

 

 

 

      <div className="colaboradores-heading">

 

 

 

        <div className="colaboradores-title">

 

 

 

          <span className="page-eyebrow">

 

 

 

            EQUIPE DE MANUTENÇÃO

 

 

 

          </span>

 

 

 

          <h1>Colaboradores</h1>

 

 

 

          <p>

 

 

 

            Gerencie os dados profissionais dos

 

 

 

            colaboradores da equipe.

 

 

 

          </p>

 

 

 

        </div>

 

 

 

        <div className="colaboradores-actions">

 

 

 

          <input

 

 

 

            ref={inputArquivoRef}

 

 

 

            type="file"

 

 

 

            accept=".xlsx,.xls"

 

 

 

            onChange={lerPlanilha}

 

 

 

            style={{ display: 'none' }}

 

 

 

          />

 

 

 

          <button

 

 

 

            className="import-button"

 

 

 

            type="button"

 

 

 

            onClick={abrirSeletorArquivo}

 

 

 

          >

 

 

 

            Importar planilha

 

 

 

          </button>

 

 

 

          <button

 

 

 

            className="new-button"

 

 

 

            type="button"

 

 

 

            onClick={() =>

 

 

 

              setFormularioAberto(true)

 

 

 

            }

 

 

 

          >

 

 

 

            <span

 

 

 

              className="button-plus"

 

 

 

              aria-hidden="true"

 

 

 

            >

 

 

 

              +

 

 

 

            </span>

 

 

 

            Novo colaborador

 

 

 

          </button>

 

 

 

        </div>

 

 

 

      </div>

 

 

 

      {/* ERRO DE CONEXÃO */}

 

 

 

      {erroApi && (

 

 

 

        <div

 

 

 

          className="import-feedback import-error"

 

 

 

          role="alert"

 

 

 

        >

 

 

 

          <div>

 

 

 

            <strong>

 

 

 

              Não foi possível carregar os colaboradores

 

 

 

            </strong>

 

 

 

            <span>{erroApi}</span>

 

 

 

            <button

 

 

 

              type="button"

 

 

 

              onClick={() =>

 

 

 

                void carregarColaboradores()

 

 

 

              }

 

 

 

            >

 

 

 

              Tentar novamente

 

 

 

            </button>

 

 

 

          </div>

 

 

 

        </div>

 

 

 

      )}

 

 

 

      {/* MENSAGEM DE SUCESSO OU OPERAÇÃO */}

 

 

 

      {mensagem && (

 

 

 

        <div

 

 

 

          className="import-feedback"

 

 

 

          role="status"

 

 

 

        >

 

 

 

          {mensagem}

 

 

 

        </div>

 

 

 

      )}

 

 

 

      {/* ERROS DE IMPORTAÇÃO */}

 

 

 

      {erroImportacao && (

 

 

 

        <div

 

 

 

          className="import-feedback import-error"

 

 

 

          role="alert"

 

 

 

        >

 

 

 

          <div>

 

 

 

            <strong>Importação</strong>

 

 

 

            <span>{erroImportacao}</span>

 

 

 

          </div>

 

 

 

        </div>

 

 

 

      )}

 

 

 

      {/* PRÉVIA DA PLANILHA OPCIONAL */}

 

 

 

      {preVisualizacao.length > 0 && (

 

 

 

        <section className="import-preview">

 

 

 

          <div className="import-preview-header">

 

 

 

            <div>

 

 

 

              <span className="import-preview-eyebrow">

 

 

 

                PRÉVIA DA IMPORTAÇÃO

 

 

 

              </span>

 

 

 

              <h2>Planilha carregada</h2>

 

 

 

              <p>{nomeArquivo}</p>

 

 

 

            </div>

 

 

 

            <span className="import-total">

 

 

 

              {preVisualizacao.length} registros encontrados

 

 

 

            </span>

 

 

 

          </div>

 

 

 

          <div className="import-stats">

 

 

 

            <div className="import-stat">

 

 

 

              <span>Registros</span>

 

 

 

              <strong>

 

 

 

                {preVisualizacao.length}

 

 

 

              </strong>

 

 

 

            </div>

 

 

 

            <div className="import-stat">

 

 

 

              <span>Dados completos</span>

 

 

 

              <strong>{registrosValidos}</strong>

 

 

 

            </div>

 

 

 

            <div

 

 

 

              className={

 

 

 

                registrosPendentes.length > 0

 

 

 

                  ? 'import-stat import-stat-warning'

 

 

 

                  : 'import-stat'

 

 

 

              }

 

 

 

            >

 

 

 

              <span>Pendências de e-mail</span>

 

 

 

              <strong>

 

 

 

                {registrosPendentes.length}

 

 

 

              </strong>

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          {registrosPendentes.length > 0 && (

 

 

 

            <div className="import-warning">

 

 

 

              <strong>

 

 

 

                Atenção antes de importar

 

 

 

              </strong>

 

 

 

              <p>

 

 

 

                Existem registros com e-mail pendente

 

 

 

                ou inválido.

 

 

 

              </p>

 

 

 

              {registrosPendentes.map(

 

 

 

                (colaborador) => (

 

 

 

                  <span

 

 

 

                    key={colaborador.id}

 

 

 

                  >

 

 

 

                    {colaborador.nome} —{' '}

 

 

 

                    {colaborador.email ||

 

 

 

                      'E-mail não informado'}

 

 

 

                  </span>

 

 

 

                ),

 

 

 

              )}

 

 

 

            </div>

 

 

 

          )}

 

 

 

          <div className="preview-table-wrapper">

 

 

 

            <table className="preview-table">

 

 

 

              <thead>

 

 

 

                <tr>

 

 

 

                  <th>Nome</th>

 

 

 

                  <th>E-mail</th>

 

 

 

                  <th>Cargo / Função</th>

 

 

 

                  <th>Nível</th>

 

 

 

                  <th>Gestor direto</th>

 

 

 

                </tr>

 

 

 

              </thead>

 

 

 

              <tbody>

 

 

 

                {preVisualizacao

 

 

 

                  .slice(0, 6)

 

 

 

                  .map((colaborador) => (

 

 

 

                    <tr key={colaborador.id}>

 

 

 

                      <td>

 

 

 

                        <strong>

 

 

 

                          {colaborador.nome}

 

 

 

                        </strong>

 

 

 

                      </td>

 

 

 

                      <td>

 

 

 

                        {colaborador.email ||

 

 

 

                          'Não informado'}

 

 

 

                      </td>

 

 

 

                      <td>

 

 

 

                        {colaborador.cargo || '—'}

 

 

 

                      </td>

 

 

 

                      <td>

 

 

 

                        {colaborador.nivel || '—'}

 

 

 

                      </td>

 

 

 

                      <td>

 

 

 

                        {colaborador.gestor || '—'}

 

 

 

                      </td>

 

 

 

                    </tr>

 

 

 

                  ))}

 

 

 

              </tbody>

 

 

 

            </table>

 

 

 

          </div>

 

 

 

          <div className="import-preview-actions">

 

 

 

            <button

 

 

 

              className="cancel-import-button"

 

 

 

              type="button"

 

 

 

              onClick={cancelarImportacao}

 

 

 

            >

 

 

 

              Cancelar

 

 

 

            </button>

 

 

 

            <button

 

 

 

              className="confirm-import-button"

 

 

 

              type="button"

 

 

 

              onClick={() =>

 

 

 

                void confirmarImportacao()

 

 

 

              }

 

 

 

            >

 

 

 

              Confirmar importação

 

 

 

            </button>

 

 

 

          </div>

 

 

 

        </section>

 

 

 

      )}

 

 

 

      {/* INDICADORES DA EQUIPE */}

 

 

 

      <section

 

 

 

        className="colaboradores-summary"

 

 

 

        aria-label="Resumo da equipe de Manutenção"

 

 

 

      >

 

 

 

        <article className="summary-card">

 

 

 

          <div className="summary-card-header">

 

 

 

            <span>Total da equipe</span>

 

 

 

            <div

 

 

 

              className="summary-icon"

 

 

 

              aria-hidden="true"

 

 

 

            >

 

 

 

              {totalColaboradores}

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          <strong>{totalColaboradores}</strong>

 

 

 

          <small>Colaboradores ativos</small>

 

 

 

        </article>

 

 

 

        <article className="summary-card">

 

 

 

          <div className="summary-card-header">

 

 

 

            <span>Coordenação</span>

 

 

 

            <div className="summary-icon summary-icon-neutral">

 

 

 

              {totalCoordenadores}

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          <strong>{totalCoordenadores}</strong>

 

 

 

          <small>Coordenadores ativos</small>

 

 

 

        </article>

 

 

 

        <article className="summary-card">

 

 

 

          <div className="summary-card-header">

 

 

 

            <span>Supervisão</span>

 

 

 

            <div className="summary-icon summary-icon-neutral">

 

 

 

              {totalSupervisores}

 

 

 

            </div>

 

 

 

          </div>

 

 

 

          <strong>{totalSupervisores}</strong>

 

 

 

          <small>Supervisores ativos</small>

 

 

 

        </article>

 

 

 

      </section>

 

 

 

      {/* LISTAGEM PRINCIPAL */}

 

 

 

      <section className="colaboradores-container">

 

 

 

        <div className="colaboradores-list-header">

 

 

 

          <div>

 

 

 

            <span className="list-eyebrow">

 

 

 

              CADASTRO DA EQUIPE

 

 

 

            </span>

 

 

 

            <h2>Colaboradores</h2>

 

 

 

            <p>

 

 

 

              Consulte os dados profissionais e o

 

 

 

              status dos colaboradores.

 

 

 

            </p>

 

 

 

          </div>

 

 

 

          <span className="total-badge">

 

 

 

            {equipeSemAdmin.length} colaboradores

 

 

 

          </span>

 

 

 

        </div>

 

 

 

        {/* PESQUISA E FILTROS */}

 

 

 

        <div className="colaboradores-toolbar">

 

 

 

          <div className="colaboradores-search">

 

 

 

            <span

 

 

 

              className="search-symbol"

 

 

 

              aria-hidden="true"

 

 

 

            >

 

 

 

              ⌕

 

 

 

            </span>

 

 

 

            <input

 

 

 

              type="search"

 

 

 

              value={busca}

 

 

 

              onChange={(event) =>

 

 

 

                setBusca(event.target.value)

 

 

 

              }

 

 

 

              placeholder="Buscar por nome, e-mail, cargo ou nível..."

 

 

 

              aria-label="Buscar colaboradores"

 

 

 

            />

 

 

 

          </div>

 

 

 

          <div className="colaboradores-filters">

 

 

 

            <label

 

 

 

              className="filter-label"

 

 

 

              htmlFor="status-colaborador"

 

 

 

            >

 

 

 

              Status

 

 

 

            </label>

 

 

 

            <select

 

 

 

              id="status-colaborador"

 

 

 

              className="filter-select"

 

 

 

              value={filtroStatus}

 

 

 

              onChange={(event) =>

 

 

 

                setFiltroStatus(

 

 

 

                  event.target.value,

 

 

 

                )

 

 

 

              }

 

 

 

            >

 

 

 

              <option value="todos">Todos</option>

 

 

 

              <option value="ativo">Ativos</option>

 

 

 

              <option value="inativo">Inativos</option>

 

 

 

            </select>

 

 

 

          </div>

 

 

 

          <button

 

 

 

            type="button"

 

 

 

            className="import-button"

 

 

 

            onClick={() =>

 

 

 

              void carregarColaboradores()

 

 

 

            }

 

 

 

            disabled={carregando}

 

 

 

          >

 

 

 

            {carregando

 

 

 

              ? 'Atualizando...'

 

 

 

              : 'Atualizar lista'}

 

 

 

          </button>

 

 

 

        </div>

 

 

 

        {/* TABELA */}

 

 

 

        <div className="table-responsive">

 

 

 

          <table className="colaboradores-table">

 

 

 

            <thead>

 

 

 

              <tr>

 

 

 

                <th>Nome completo</th>

 

 

 

                <th>E-mail</th>

 

 

 

                <th>Cargo / Função</th>

 

 

 

                <th>Nível</th>

 

 

 

                <th>Status</th>

 

 

 

                <th aria-label="Ações">Ações</th>

 

 

 

              </tr>

 

 

 

            </thead>

 

 

 

            <tbody>

 

 

 

              {carregando && (

 

 

 

                <tr>

 

 

 

                  <td colSpan={6}>

 

 

 

                    Carregando colaboradores...

 

 

 

                  </td>

 

 

 

                </tr>

 

 

 

              )}

 

 

 

              {!carregando &&

 

 

 

                !erroApi &&

 

 

 

                colaboradoresFiltrados.length ===

 

 

 

                  0 && (

 

 

 

                  <tr>

 

 

 

                    <td colSpan={6}>

 

 

 

                      <div className="empty-state">

 

 

 

                        <strong>

 

 

 

                          Nenhum colaborador encontrado

 

 

 

                        </strong>

 

 

 

                        <p>

 

 

 

                          Cadastre um colaborador

 

 

 

                          pelo botão “Novo colaborador”

 

 

 

                          ou altere os filtros.

 

 

 

                        </p>

 

 

 

                      </div>

 

 

 

                    </td>

 

 

 

                  </tr>

 

 

 

                )}

 

 

 

              {!carregando &&

 

 

 

                colaboradoresFiltrados.map(

 

 

 

                  (colaborador) => {

 

 

 

                    const emailPendente =

 

 

 

                      emailEstaPendente(

 

 

 

                        colaborador.email,

 

 

 

                      )

 

 

 

                    return (

 

 

 

                      <tr key={colaborador.id}>

 

 

 

                        <td>

 

 

 

                          <strong className="colaborador-name">

 

 

 

                            {colaborador.nome}

 

 

 

                          </strong>

 

 

 

                        </td>

 

 

 

                        <td>

 

 

 

                          <span

 

 

 

                            className={

 

 

 

                              emailPendente

 

 

 

                                ? 'colaborador-email email-pending'

 

 

 

                                : 'colaborador-email'

 

 

 

                            }

 

 

 

                          >

 

 

 

                            {colaborador.email ||

 

 

 

                              'Não informado'}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>

 

 

 

                          <span className="colaborador-cargo">

 

 

 

                            {colaborador.cargo || '—'}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>

 

 

 

                          <span className="nivel-badge-table">

 

 

 

                            {colaborador.nivel ||

 

 

 

                              'Colaborador'}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>

 

 

 

                          <span

 

 

 

                            className={

 

 

 

                              colaborador.status ===

 

 

 

                              'Ativo'

 

 

 

                                ? 'status-badge-table status-active'

 

 

 

                                : 'status-badge-table status-inactive'

 

 

 

                            }

 

 

 

                          >

 

 

 

                            {colaborador.status}

 

 

 

                          </span>

 

 

 

                        </td>

 

 

 

                        <td>

 

 

 

                          <div style={{ position: 'relative', display: 'inline-block' }}>

 

 

 

                            <button

 

 

 

                              className="row-action-button"

 

 

 

                              type="button"

 

 

 

                              title={`Opções de ${colaborador.nome}`}

 

 

 

                              aria-label={`Opções de ${colaborador.nome}`}

 

 

 

                              aria-expanded={acoesAbertasId === colaborador.id}

 

 

 

                              onClick={() =>

 

 

 

                                setAcoesAbertasId(

 

 

 

                                  acoesAbertasId === colaborador.id

 

 

 

                                    ? null

 

 

 

                                    : colaborador.id,

 

 

 

                                )

 

 

 

                              }

 

 

 

                            >

 

 

 

                              ⋯

 

 

 

                            </button>

 

 

 

                            {acoesAbertasId === colaborador.id && (

 

 

 

                              <div

 

 

 

                                style={{

 

 

 

                                  position: 'absolute',

 

 

 

                                  right: 0,

 

 

 

                                  top: 'calc(100% + 6px)',

 

 

 

                                  zIndex: 20,

 

 

 

                                  minWidth: 140,

 

 

 

                                  padding: 6,

 

 

 

                                  background: '#fff',

 

 

 

                                  border: '1px solid #e2e8f0',

 

 

 

                                  borderRadius: 8,

 

 

 

                                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',

 

 

 

                                }}

 

 

 

                              >

 

 

 

                                <button

 

 

 

                                  type="button"

 

 

 

                                  style={{

 

 

 

                                    display: 'block',

 

 

 

                                    width: '100%',

 

 

 

                                    border: 0,

 

 

 

                                    background: 'transparent',

 

 

 

                                    padding: '9px 10px',

 

 

 

                                    textAlign: 'left',

 

 

 

                                    cursor: 'pointer',

 

 

 

                                    borderRadius: 5,

 

 

 

                                  }}

 

 

 

                                  onClick={() => {

 

 

 

                                    setColaboradorEmEdicao(colaborador)

 

 

 

                                    setAcoesAbertasId(null)

 

 

 

                                  }}

 

 

 

                                >

 

 

 

                                  Editar

 

 

 

                                </button>

 

 

 

                                <button

 

 

 

                                  type="button"

 

 

 

                                  style={{

 

 

 

                                    display: 'block',

 

 

 

                                    width: '100%',

 

 

 

                                    border: 0,

 

 

 

                                    background: 'transparent',

 

 

 

                                    color: '#dc2626',

 

 

 

                                    padding: '9px 10px',

 

 

 

                                    textAlign: 'left',

 

 

 

                                    cursor: 'pointer',

 

 

 

                                    borderRadius: 5,

 

 

 

                                  }}

 

 

 

                                  onClick={() => void excluirColaborador(colaborador)}

 

 

 

                                >

 

 

 

                                  Excluir

 

 

 

                                </button>

 

 

 

                              </div>

 

 

 

                            )}

 

 

 

                          </div>

 

 

 

                        </td>

 

 

 

                      </tr>

 

 

 

                    )

 

 

 

                  },

 

 

 

                )}

 

 

 

            </tbody>

 

 

 

          </table>

 

 

 

        </div>

 

 

 

      </section>

 

 

 

      {/* FORMULÁRIO DE CADASTRO */}

 

 

 

      <ColaboradorForm

 

 

 

        aberto={formularioAberto}

 

 

 

        onClose={() => setFormularioAberto(false)}

 

 

 

        onSave={adicionarColaborador}

 

 

 

      />

 

 

 

      <ColaboradorForm

 

 

 

        aberto={colaboradorEmEdicao !== null}

 

 

 

        initialData={

 

 

 

          colaboradorEmEdicao

 

 

 

            ? {

 

 

 

                nome: colaboradorEmEdicao.nome,

 

 

 

                email: colaboradorEmEdicao.email,

 

 

 

                cargo: colaboradorEmEdicao.cargo,

 

 

 

                setor: colaboradorEmEdicao.setor,

 

 

 

                nivel: colaboradorEmEdicao.nivel,

 

 

 

                gestor: colaboradorEmEdicao.gestor,

 

 

 

                cargoGestor: colaboradorEmEdicao.cargoGestor, 

 

 

 

              }

 

 

 

            : null

 

 

 

        }

 

 

 

        onClose={() => setColaboradorEmEdicao(null)}

 

 

 

        onSave={atualizarColaborador}

 

 

 

      />

 

 

 

    </div>

 

 

 

  )

 

 

 

}

 

 

 

export default Colaboradores