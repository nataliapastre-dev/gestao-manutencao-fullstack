
import { useState } from "react";
import "./Configuracoes.css";

import ConfiguracoesGerais from "./ConfiguracoesGerais";
import UsuariosAcessos from "./UsuariosAcessos";
import Permissoes from "./Permissoes";
import Notificacoes from "./Notificacoes";
import SistemaDados from "./SistemaDados";

type SecaoConfiguracao =
  | "gerais"
  | "usuarios"
  | "permissoes"
  | "notificacoes"
  | "sistema";

const secoes = [
  {
    id: "gerais" as const,
    titulo: "Configurações gerais",
    descricao: "Personalize as informações e preferências da aplicação.",
    icone: "⚙️",
  },
  {
    id: "usuarios" as const,
    titulo: "Usuários e acessos",
    descricao: "Gerencie os usuários que acessam o sistema.",
    icone: "👥",
  },
  {
    id: "permissoes" as const,
    titulo: "Perfis e permissões",
    descricao: "Configure os níveis de acesso de cada perfil.",
    icone: "🛡️",
  },
  {
    id: "notificacoes" as const,
    titulo: "Notificações",
    descricao: "Gerencie lembretes e avisos do sistema.",
    icone: "🔔",
  },
  {
    id: "sistema" as const,
    titulo: "Sistema e dados",
    descricao: "Consulte informações técnicas e manutenção.",
    icone: "🗄️",
  },
];

function Configuracoes() {
  const [secaoAtiva, setSecaoAtiva] =
    useState<SecaoConfiguracao>("gerais");

  const secaoSelecionada = secoes.find(
    (secao) => secao.id === secaoAtiva
  );

  function renderizarConteudo() {
    switch (secaoAtiva) {
      case "gerais":
        return <ConfiguracoesGerais />;

      case "usuarios":
        return <UsuariosAcessos />;

      case "permissoes":
        return <Permissoes />;

      case "notificacoes":
        return <Notificacoes />;

      case "sistema":
        return <SistemaDados />;

      default:
        return <ConfiguracoesGerais />;
    }
  }

  return (
    <main className="configuracoes-page">
      <header className="configuracoes-header">
        <div>
          <span className="configuracoes-eyebrow">
            SISTEMA
          </span>

          <h1>Configurações</h1>

          <p>
            Gerencie as preferências e os parâmetros gerais
            da aplicação.
          </p>
        </div>
      </header>

      <section className="configuracoes-conteudo">
        <div className="configuracoes-intro">
          <h2>Central de configurações</h2>

          <p>
            Selecione uma categoria para visualizar e
            administrar suas configurações.
          </p>
        </div>

        <div className="configuracoes-layout">
          <aside className="configuracoes-menu">
            <h3>GERENCIAMENTO</h3>

            {secoes.map((secao) => (
              <button
                key={secao.id}
                type="button"
                className={`configuracoes-menu-item ${
                  secaoAtiva === secao.id ? "ativo" : ""
                }`}
                onClick={() => setSecaoAtiva(secao.id)}
              >
                <span className="configuracoes-menu-icone">
                  {secao.icone}
                </span>

                <span className="configuracoes-menu-texto">
                  <strong>{secao.titulo}</strong>
                  <small>{secao.descricao}</small>
                </span>

                <span className="configuracoes-menu-seta">
                  ›
                </span>
              </button>
            ))}
          </aside>

          <section className="configuracoes-painel">
            <div className="configuracoes-painel-header">
              <div>
                <span className="configuracoes-painel-categoria">
                  CONFIGURAÇÕES
                </span>

                <h2>{secaoSelecionada?.titulo}</h2>

                <p>{secaoSelecionada?.descricao}</p>
              </div>
            </div>

            <div className="configuracoes-painel-conteudo">
              {renderizarConteudo()}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

export default Configuracoes;
