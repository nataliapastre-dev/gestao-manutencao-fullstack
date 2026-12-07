
import { useState } from "react";

function SistemaDados() {
  const [mensagem, setMensagem] = useState("");

  const versao = "1.0.0";
  const bancoDados = "SQLite";
  const backend = "Fastify + Prisma";
  const frontend = "React + TypeScript";

  function verificarSistema() {
    setMensagem("Sistema em funcionamento. Verificação local concluída.");
  }

  return (
    <div className="sistema-dados-page">
      <div className="sistema-dados-intro">
        <div>
          <h3>Sistema e dados</h3>
          <p>
            Consulte informações técnicas e gerencie as configurações
            relacionadas à aplicação.
          </p>
        </div>
      </div>

      <section className="sistema-dados-card">
        <div className="sistema-dados-card-header">
          <div>
            <h3>Informações do sistema</h3>
            <p>Dados gerais da aplicação.</p>
          </div>
          <span className="sistema-dados-status">
            ● Aplicação
          </span>
        </div>

        <div className="sistema-dados-grid">
          <div className="sistema-dados-info">
            <span>Nome do sistema</span>
            <strong>Gestão da Manutenção</strong>
          </div>

          <div className="sistema-dados-info">
            <span>Versão</span>
            <strong>{versao}</strong>
          </div>

          <div className="sistema-dados-info">
            <span>Frontend</span>
            <strong>{frontend}</strong>
          </div>

          <div className="sistema-dados-info">
            <span>Backend</span>
            <strong>{backend}</strong>
          </div>

          <div className="sistema-dados-info">
            <span>Banco de dados</span>
            <strong>{bancoDados}</strong>
          </div>

          <div className="sistema-dados-info">
            <span>ORM</span>
            <strong>Prisma</strong>
          </div>
        </div>
      </section>

      <section className="sistema-dados-card">
        <div className="sistema-dados-card-header">
          <div>
            <h3>Banco de dados</h3>
            <p>
              Informações sobre o armazenamento da aplicação.
            </p>
          </div>
        </div>

        <div className="sistema-dados-recurso">
          <div className="sistema-dados-recurso-icone">
            🗄️
          </div>

          <div className="sistema-dados-recurso-info">
            <strong>SQLite</strong>
            <p>
              Banco de dados utilizado para armazenar as informações
              do Gestão da Manutenção.
            </p>
          </div>

          <span className="sistema-dados-tag">
            Configurado
          </span>
        </div>

        <div className="sistema-dados-recurso">
          <div className="sistema-dados-recurso-icone">
            🔄
          </div>

          <div className="sistema-dados-recurso-info">
            <strong>Backup e restauração</strong>
            <p>
              Estrutura preparada para futuras rotinas de backup
              e recuperação dos dados.
            </p>
          </div>

          <span className="sistema-dados-tag pendente">
            Em desenvolvimento
          </span>
        </div>
      </section>

      <section className="sistema-dados-card">
        <div className="sistema-dados-card-header">
          <div>
            <h3>Manutenção do sistema</h3>
            <p>
              Ferramentas de acompanhamento e diagnóstico.
            </p>
          </div>
        </div>

        <div className="sistema-dados-acoes">
          <div>
            <strong>Verificação do sistema</strong>
            <p>
              Executa uma verificação local da interface.
            </p>
          </div>

          <button
            type="button"
            className="sistema-dados-btn"
            onClick={verificarSistema}
          >
            Verificar sistema
          </button>
        </div>

        <div className="sistema-dados-acoes">
          <div>
            <strong>Limpeza de dados temporários</strong>
            <p>
              Recurso reservado para uma futura rotina de manutenção.
            </p>
          </div>

          <span className="sistema-dados-tag pendente">
            Em desenvolvimento
          </span>
        </div>
      </section>

      {mensagem && (
        <div className="sistema-dados-mensagem">
          ✓ {mensagem}
        </div>
      )}

      <div className="sistema-dados-aviso">
        <span>ℹ️</span>
        <p>
          As opções de backup, restauração e manutenção ainda não
          executam operações no banco de dados. Essas funcionalidades
          precisarão de implementação segura no backend.
        </p>
      </div>
    </div>
  );
}

export default SistemaDados;
