import { useEffect, useMemo, useState } from 'react'

 

 

 

type Registro = Record<string, unknown>

 

 

 

type RelatorioConfig = {

 

  id: string

 

  titulo: string

 

  descricao: string

 

  endpoint: string

 

  icone: string

 

  nomeArquivo: string

 

}

 

 

 

const API_URL = 'https://gestao-manutencao-fullstack.onrender.com'

 

 

 

const relatorios: RelatorioConfig[] = [

 

  {

 

    id: 'colaboradores',

 

    titulo: 'Colaboradores',

 

    descricao: 'Cadastro, cargos, setores e situaÃ§Ã£o dos colaboradores.',

 

    endpoint: '/colaboradores?pagina=1&limite=100',

 

    icone: 'â™™',

 

    nomeArquivo: 'relatorio-colaboradores',

 

  },

 

  {

 

    id: 'avaliacoes',

 

    titulo: 'AvaliaÃ§Ãµes de desempenho',

 

    descricao: 'Registros de avaliaÃ§Ãµes e respectivos resultados.',

 

    endpoint: '/avaliacoes',

 

    icone: 'â˜…',

 

    nomeArquivo: 'relatorio-avaliacoes',

 

  },

 

  {

 

    id: 'feedbacks',

 

    titulo: 'Feedbacks',

 

    descricao: 'HistÃ³rico de feedbacks registrados no sistema.',

 

    endpoint: '/feedback',

 

    icone: 'â–¤',

 

    nomeArquivo: 'relatorio-feedbacks',

 

  },

 

  {

 

    id: 'reunioes',

 

    titulo: 'ReuniÃµes 1:1',

 

    descricao: 'ReuniÃµes agendadas, realizadas e canceladas.',

 

    endpoint: '/reunioes',

 

    icone: 'â—·',

 

    nomeArquivo: 'relatorio-reunioes',

 

  },

 

]

 

 

 

function extrairRegistros(resposta: unknown): Registro[] {

 

  if (Array.isArray(resposta)) return resposta as Registro[]

 

 

 

  if (resposta && typeof resposta === 'object') {

 

    const objeto = resposta as Record<string, unknown>

 

    for (const chave of ['dados', 'items', 'resultados', 'registros']) {

 

      if (Array.isArray(objeto[chave])) return objeto[chave] as Registro[]

 

    }

 

  }

 

 

 

  return []

 

}

 

 

 

function valorTexto(valor: unknown): string {

 

  if (valor === null || valor === undefined) return ''

 

  if (typeof valor === 'object') return JSON.stringify(valor)

 

  return String(valor)

 

}

 

 

 

function baixarCSV(registros: Registro[], nomeArquivo: string) {

 

  if (!registros.length) return

 

 

 

  const colunas = Array.from(

 

    new Set(registros.flatMap((registro) => Object.keys(registro))),

 

  )

 

 

 

  const escapar = (valor: unknown) => {

 

    const texto = valorTexto(valor).replace(/"/g, '""')

 

    return `"${texto}"`

 

  }

 

 

 

  const linhas = [

 

    colunas.map(escapar).join(';'),

 

    ...registros.map((registro) =>

 

      colunas.map((coluna) => escapar(registro[coluna])).join(';'),

 

    ),

 

  ]

 

 

 

  const conteudo = '\uFEFF' + linhas.join('\r\n')

 

  const arquivo = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' })

 

  const url = URL.createObjectURL(arquivo)

 

  const link = document.createElement('a')

 

  link.href = url

 

  link.download = `${nomeArquivo}.csv`

 

  document.body.appendChild(link)

 

  link.click()

 

  link.remove()

 

  URL.revokeObjectURL(url)

 

}

 

 

 

export default function Relatorios() {

 

  const [dados, setDados] = useState<Record<string, Registro[]>>({})

 

  const [carregando, setCarregando] = useState(true)

 

  const [erro, setErro] = useState('')

 

 

 

  useEffect(() => {

 

    let ativo = true

 

 

 

    async function carregarRelatorios() {

 

      setCarregando(true)

 

      setErro('')

 

 

 

      const resultados = await Promise.all(

 

        relatorios.map(async (relatorio) => {

 

          try {

 

            const resposta = await fetch(`${API_URL}${relatorio.endpoint}`, {

 

              headers: { Accept: 'application/json' },

 

            })

 

 

 

            if (!resposta.ok) {

 

              throw new Error(`Falha ao consultar ${relatorio.titulo} (${resposta.status}).`)

 

            }

 

 

 

            const json: unknown = await resposta.json()

 

            return [relatorio.id, extrairRegistros(json)] as const

 

          } catch (erroConsulta) {

 

            const mensagem =

 

              erroConsulta instanceof Error

 

                ? erroConsulta.message

 

                : `NÃ£o foi possÃ­vel consultar ${relatorio.titulo}.`

 

            return [relatorio.id, null, mensagem] as const

 

          }

 

        }),

 

      )

 

 

 

      if (!ativo) return

 

 

 

      const novosDados: Record<string, Registro[]> = {}

 

      const falhas: string[] = []

 

 

 

      resultados.forEach((resultado) => {

 

        const [id, registros, mensagem] = resultado

 

        if (registros) novosDados[id] = registros

 

        if (mensagem) falhas.push(mensagem)

 

      })

 

 

 

      setDados(novosDados)

 

      if (falhas.length) setErro(falhas.join(' '))

 

      setCarregando(false)

 

    }

 

 

 

    carregarRelatorios()

 

 

 

    return () => {

 

      ativo = false

 

    }

 

  }, [])

 

 

 

  const totalRegistros = useMemo(

 

    () => Object.values(dados).reduce((total, registros) => total + registros.length, 0),

 

    [dados],

 

  )

 

 

 

  return (

 

    <main className="relatorios-page">

 

      <style>{`

 

        .relatorios-page{width:100%;max-width:1500px;margin:0 auto;padding:28px 30px 40px;color:#252a32;box-sizing:border-box}

 

        .relatorios-page *{box-sizing:border-box}

 

        .relatorios-eyebrow{display:block;margin-bottom:8px;color:#e87519;font-size:10px;font-weight:800;letter-spacing:1.15px;text-transform:uppercase}

 

        .relatorios-header{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:24px}

 

        .relatorios-header h1{margin:0;color:#252a32;font-size:clamp(24px,2.2vw,30px);font-weight:750;line-height:1.2}

 

        .relatorios-header p{margin:8px 0 0;color:#7b818b;font-size:13px;line-height:1.5}

 

        .relatorios-resumo{display:flex;align-items:center;gap:9px;padding:10px 13px;border:1px solid #edf0f3;border-radius:9px;background:#fff;color:#68717d;font-size:11px;white-space:nowrap}

 

        .relatorios-resumo strong{color:#252b34;font-size:17px}

 

        .relatorios-section-title{margin:0 0 5px;color:#303640;font-size:15px;font-weight:750}

 

        .relatorios-section-subtitle{margin:0 0 15px;color:#8a9099;font-size:11px}

 

        .relatorios-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}

 

        .relatorio-card{display:flex;min-width:0;flex-direction:column;padding:19px 20px;border:1px solid #edf0f3;border-radius:12px;background:#fff;box-shadow:0 3px 12px rgba(26,35,50,.035);transition:transform .2s ease,box-shadow .2s ease}

 

        .relatorio-card:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(26,35,50,.07)}

 

        .relatorio-card-top{display:flex;align-items:flex-start;gap:13px}

 

        .relatorio-icon{display:grid;width:42px;height:42px;flex:0 0 42px;place-items:center;border-radius:11px;background:#fff2e8;color:#df741d;font-size:21px;font-weight:700}

 

        .relatorio-card h3{margin:1px 0 5px;color:#303640;font-size:14px;font-weight:750}

 

        .relatorio-card p{margin:0;color:#858d97;font-size:11px;line-height:1.55}

 

        .relatorio-card-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:19px;padding-top:13px;border-top:1px solid #f0f1f3}

 

        .relatorio-count{color:#858d97;font-size:11px}

 

        .relatorio-count strong{color:#343a43;font-size:14px}

 

        .relatorio-button{min-height:34px;padding:0 13px;border:0;border-radius:7px;background:#e87519;color:#fff;font-size:11px;font-weight:700;cursor:pointer;transition:background .2s ease,transform .2s ease}

 

        .relatorio-button:hover:not(:disabled){background:#cf6412;transform:translateY(-1px)}

 

        .relatorio-button:disabled{background:#e7e9ec;color:#9299a2;cursor:not-allowed}

 

        .relatorios-alert{margin:0 0 17px;padding:11px 13px;border:1px solid #f2dfc9;border-radius:8px;background:#fffaf5;color:#795b43;font-size:11px;line-height:1.55}

 

        .relatorios-loading{padding:28px;border:1px solid #edf0f3;border-radius:10px;background:#fff;color:#858d97;text-align:center;font-size:12px}

 

        .relatorios-print{margin-top:18px;color:#9aa0a8;font-size:10px;line-height:1.5}

 

        @media(max-width:850px){.relatorios-header{align-items:flex-start;flex-direction:column}.relatorios-grid{grid-template-columns:1fr}}

 

        @media(max-width:600px){.relatorios-page{padding:20px 15px 30px}.relatorio-card{padding:16px}.relatorio-card-footer{align-items:flex-start;flex-direction:column}.relatorio-button{width:100%}}

 

        @media print{.relatorios-page{max-width:none;padding:0}.relatorio-button{display:none}.relatorio-card{break-inside:avoid;box-shadow:none}}

 

      `}</style>

 

 

 

      <header className="relatorios-header">

 

        <div>

 

          <span className="relatorios-eyebrow">AnÃ¡lises</span>

 

          <h1>RelatÃ³rios</h1>

 

          <p>Consulte e organize relatÃ³rios de gestÃ£o de pessoas.</p>

 

        </div>

 

        <div className="relatorios-resumo">

 

          <strong>{totalRegistros}</strong>

 

          registros consultados na API

 

        </div>

 

      </header>

 

 

 

      <section aria-labelledby="central-relatorios">

 

        <h2 className="relatorios-section-title" id="central-relatorios">

 

          Central de relatÃ³rios

 

        </h2>

 

        <p className="relatorios-section-subtitle">

 

          Selecione um mÃ³dulo para exportar os registros disponÃ­veis.

 

        </p>

 

 

 

        {erro && <div className="relatorios-alert">{erro}</div>}

 

 

 

        {carregando ? (

 

          <div className="relatorios-loading">Carregando dados dos mÃ³dulos...</div>

 

        ) : (

 

          <div className="relatorios-grid">

 

            {relatorios.map((relatorio) => {

 

              const quantidade = dados[relatorio.id]?.length ?? 0

 

 

 

              return (

 

                <article className="relatorio-card" key={relatorio.id}>

 

                  <div className="relatorio-card-top">

 

                    <div className="relatorio-icon" aria-hidden="true">

 

                      {relatorio.icone}

 

                    </div>

 

                    <div>

 

                      <h3>{relatorio.titulo}</h3>

 

                      <p>{relatorio.descricao}</p>

 

                    </div>

 

                  </div>

 

 

 

                  <div className="relatorio-card-footer">

 

                    <span className="relatorio-count">

 

                      <strong>{quantidade}</strong>{' '}

 

                      {quantidade === 1 ? 'registro disponÃ­vel' : 'registros disponÃ­veis'}

 

                    </span>

 

                    <button

 

                      className="relatorio-button"

 

                      type="button"

 

                      disabled={quantidade === 0}

 

                      onClick={() => baixarCSV(dados[relatorio.id] ?? [], relatorio.nomeArquivo)}

 

                    >

 

                      Exportar CSV

 

                    </button>

 

                  </div>

 

                </article>

 

              )

 

            })}

 

          </div>

 

        )}

 

 

 

        <p className="relatorios-print">

 

          Os arquivos CSV podem ser abertos no Excel. Os nÃºmeros exibidos representam os

 

          registros retornados pela API no momento da consulta.

 

        </p>

 

      </section>

 

    </main>

 

  )

 

}