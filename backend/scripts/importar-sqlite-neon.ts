
import 'dotenv/config'

import Database from 'better-sqlite3'
import { Pool } from 'pg'
import path from 'node:path'

const tabelas = [
  'Colaborador',
  'Equipe',
  'MembroEquipe',
  'ModeloAvaliacao',
  'CicloAvaliacao',
  'CriterioAvaliacao',
  'OpcaoResposta',
  'Avaliacao',
  'RespostaAvaliacao',
  'Feedback',
  'ReuniaoUmAUm',
  'MetaDesenvolvimento',
  'PermissaoPerfil',
]

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl || !databaseUrl.startsWith('postgresql://')) {
  throw new Error('Configure DATABASE_URL com a conexão PostgreSQL do Neon.')
}

const caminhoSQLite = path.resolve(process.cwd(), 'dev.db')

const sqlite = new Database(caminhoSQLite, {
  readonly: true,
  fileMustExist: true,
})

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
})

function identificador(nome: string) {
  return `"${nome.replace(/"/g, '""')}"`
}

async function importar() {
  const client = await pool.connect()

  try {
    console.log('\nVerificando banco de origem...')

    const integridade = sqlite
      .prepare('PRAGMA integrity_check')
      .get() as { integrity_check: string }

    if (integridade.integrity_check !== 'ok') {
      throw new Error('O SQLite não passou na verificação de integridade.')
    }

    console.log('SQLite íntegro.')

    console.log('\nVerificando tabelas do Neon...')

    const contagensDestino: Record<string, number> = {}

    for (const tabela of tabelas) {
      const resultado = await client.query(
        `SELECT COUNT(*)::int AS total FROM "public".${identificador(tabela)}`
      )

      contagensDestino[tabela] = resultado.rows[0].total

      if (contagensDestino[tabela] > 0) {
        throw new Error(
          `A tabela ${tabela} já possui ${contagensDestino[tabela]} registro(s). Importação cancelada para evitar duplicações.`
        )
      }
    }

    console.log('Todas as tabelas do Neon estão vazias.')

    console.log('\nLendo os registros do SQLite...')

    const dados: Record<string, any[]> = {}

    for (const tabela of tabelas) {
      const existe = sqlite
        .prepare(
          `SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?`
        )
        .get(tabela)

      if (!existe) {
        throw new Error(`A tabela ${tabela} não existe no SQLite.`)
      }

      dados[tabela] = sqlite
        .prepare(`SELECT * FROM ${identificador(tabela)}`)
        .all() as any[]

      console.log(`${tabela}: ${dados[tabela].length} registro(s)`)
    }

    const colunasBooleanas: Record<string, Set<string>> = {}

    for (const tabela of tabelas) {
      const resultado = await client.query(
        `SELECT column_name
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = $1
           AND data_type = 'boolean'`,
        [tabela]
      )

      colunasBooleanas[tabela] = new Set(
        resultado.rows.map((linha) => linha.column_name)
      )
    }

    console.log('\nIniciando importação...')

    await client.query('BEGIN')

    try {
      for (const tabela of tabelas) {
        const registros = dados[tabela]

        if (registros.length === 0) {
          continue
        }

        const colunasResultado = await client.query(
          `SELECT column_name
           FROM information_schema.columns
           WHERE table_schema = 'public'
             AND table_name = $1
           ORDER BY ordinal_position`,
          [tabela]
        )

        const colunasDestino = colunasResultado.rows.map(
          (linha) => linha.column_name as string
        )

        for (const registro of registros) {
          const colunas = Object.keys(registro).filter(
            (coluna) =>
              colunasDestino.includes(coluna) &&
              !(tabela === 'Colaborador' && coluna === 'gestorId')
          )

          if (colunas.length === 0) {
            continue
          }

          const valores = colunas.map((coluna) => {
            const valor = registro[coluna]

            if (
              valor !== null &&
              valor !== undefined &&
              colunasBooleanas[tabela]?.has(coluna)
            ) {
              return Boolean(valor)
            }

            return valor
          })

          const nomesSQL = colunas.map(identificador).join(', ')
          const parametros = valores.map((_, indice) => `$${indice + 1}`).join(', ')

          await client.query(
            `INSERT INTO "public".${identificador(tabela)}
             (${nomesSQL})
             VALUES (${parametros})`,
            valores
          )
        }

        console.log(`${tabela}: importada com sucesso.`)
      }

      // Restaura os gestores somente depois de inserir todos os colaboradores.
      for (const colaborador of dados.Colaborador) {
        if (colaborador.gestorId !== null && colaborador.gestorId !== undefined) {
          await client.query(
            `UPDATE "public"."Colaborador"
             SET "gestorId" = $1
             WHERE "id" = $2`,
            [colaborador.gestorId, colaborador.id]
          )
        }
      }

      // Ajusta as sequências dos IDs para os próximos cadastros.
      for (const tabela of tabelas) {
        const nomeCompleto = `"public"."${tabela}"`

        await client.query(
          `SELECT setval(
             pg_get_serial_sequence($1, 'id'),
             COALESCE((SELECT MAX("id") FROM "public".${identificador(tabela)}), 1),
             EXISTS(SELECT 1 FROM "public".${identificador(tabela)})
           )`,
          [nomeCompleto]
        )
      }

      await client.query('COMMIT')

      console.log('\nImportação concluída com sucesso!')
    } catch (erro) {
      await client.query('ROLLBACK')
      throw erro
    }

    console.log('\nConferindo os registros no Neon...')

    for (const tabela of tabelas) {
      const resultado = await client.query(
        `SELECT COUNT(*)::int AS total FROM "public".${identificador(tabela)}`
      )

      console.log(
        `${tabela}: SQLite ${dados[tabela].length} | Neon ${resultado.rows[0].total}`
      )

      if (dados[tabela].length !== resultado.rows[0].total) {
        throw new Error(`A quantidade de registros de ${tabela} não confere.`)
      }
    }

    console.log('\nTodos os totais conferem!')
  } finally {
    client.release()
    sqlite.close()
    await pool.end()
  }
}

importar().catch((erro) => {
  console.error('\nERRO NA IMPORTAÇÃO:')
  console.error(erro)
  process.exitCode = 1
})
