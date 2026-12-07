
import { useState } from "react";

interface ConfiguracaoNotificacao {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  habilitada: boolean;
}

const notificacoesIniciais: ConfiguracaoNotificacao[] = [
  {
    id: "reunioes",
    titulo: "Lembretes de reuniões 1:1",
    descricao: "Avisar sobre reuniões agendadas e próximas.",
    categoria: "Reuniões",
    habilitada: true,
  },
  {
    id: "planos",
    titulo: "Prazos dos planos de ação",
    descricao: "Alertar sobre ações próximas do vencimento.",
    categoria: "Planos de ação",
    habilitada: true,
  },
  {
    id: "atrasos",
    titulo: "Planos de ação atrasados",
    descricao: "Avisar quando uma ação ultrapassar o prazo.",
    categoria: "Planos de ação",
    habilitada: true,
  },
  {
    id: "avaliacoes",
    titulo: "Ciclos de avaliação",
    descricao: "Notificar sobre ciclos de avaliação em andamento.",
    categoria: "Avaliações",
    habilitada: true,
  },
  {
    id: "feedbacks",
    titulo: "Novos feedbacks",
    descricao: "Avisar quando houver novos feedbacks registrados.",
    categoria: "Feedbacks",
    habilitada: true,
  },
  {
    id: "sistema",
    titulo: "Avisos do sistema",
    descricao: "Receber comunicados e atualizações importantes.",
    categoria: "Sistema",
    habilitada: true,
  },
];

function Notificacoes() {
  const [notificacoes, setNotificacoes] = useState<
    ConfiguracaoNotificacao[]
  >(() => {
    const salvas = localStorage.getItem(
      "configuracoesNotificacoes"
    );

    if (salvas) {
      try {
        return JSON.parse(salvas);
      } catch {
        return notificacoesIniciais;
      }
    }

    return notificacoesIniciais;
  });

  const [canal, setCanal] = useState(() => {
    return localStorage.getItem("canalNotificacoes") || "sistema";
  });

  const [antecedencia, setAntecedencia] = useState(() => {
    return localStorage.getItem("antecedenciaNotificacoes") || "30";
  });

  const [mensagem, setMensagem] = useState("");

  function alternarNotificacao(id: string) {
    setNotificacoes((atuais) =>
      atuais.map((item) =>
        item.id === id
          ? { ...item, habilitada: !item.habilitada }
          : item
      )
    );

    setMensagem("");
  }

  function salvarConfiguracoes() {
    localStorage.setItem(
      "configuracoesNotificacoes",
      JSON.stringify(notificacoes)
    );

    localStorage.setItem("canalNotificacoes", canal);
    localStorage.setItem(
      "antecedenciaNotificacoes",
      antecedencia
    );

    setMensagem("Configurações de notificações salvas com sucesso!");
  }

  function restaurarPadrao() {
    const confirmar = window.confirm(
      "Deseja restaurar as configurações padrão de notificações?"
    );

    if (!confirmar) return;

    setNotificacoes(notificacoesIniciais);
    setCanal("sistema");
    setAntecedencia("30");

    localStorage.removeItem("configuracoesNotificacoes");
    localStorage.removeItem("canalNotificacoes");
    localStorage.removeItem("antecedenciaNotificacoes");

    setMensagem("Configurações padrão restauradas.");
  }

  const totalAtivas = notificacoes.filter(
    (item) => item.habilitada
  ).length;

  return (
    <div className="notificacoes-page">
      <div className="notificacoes-intro">
        <div>
          <h3>Central de notificações</h3>
          <p>
            Gerencie os avisos e lembretes do Gestão da Manutenção.
          </p>
        </div>

        <div className="notificacoes-resumo">
          <strong>{totalAtivas}</strong>
          <span>de {notificacoes.length} notificações ativas</span>
        </div>
      </div>

      <section className="notificacoes-card">
        <div className="notificacoes-card-header">
          <div>
            <h3>Tipos de notificações</h3>
            <p>
              Ative ou desative os avisos conforme a necessidade.
            </p>
          </div>
        </div>

        <div className="notificacoes-lista">
          {notificacoes.map((item) => (
            <div className="notificacoes-item" key={item.id}>
              <div className="notificacoes-item-icone">
                {item.id === "reunioes"
                  ? "📅"
                  : item.id === "planos" || item.id === "atrasos"
                  ? "🎯"
                  : item.id === "avaliacoes"
                  ? "📊"
                  : item.id === "feedbacks"
                  ? "💬"
                  : "🔔"}
              </div>

              <div className="notificacoes-item-info">
                <strong>{item.titulo}</strong>
                <p>{item.descricao}</p>
                <span>{item.categoria}</span>
              </div>

              <label className="notificacoes-switch">
                <input
                  type="checkbox"
                  checked={item.habilitada}
                  onChange={() => alternarNotificacao(item.id)}
                />
                <span className="notificacoes-switch-slider" />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="notificacoes-card">
        <div className="notificacoes-card-header">
          <div>
            <h3>Preferências de recebimento</h3>
            <p>
              Defina como e quando os avisos deverão ser apresentados.
            </p>
          </div>
        </div>

        <div className="notificacoes-form-grid">
          <div className="notificacoes-campo">
            <label htmlFor="canal-notificacao">
              Canal de notificação
            </label>

            <select
              id="canal-notificacao"
              value={canal}
              onChange={(e) => {
                setCanal(e.target.value);
                setMensagem("");
              }}
            >
              <option value="sistema">
                Dentro do sistema
              </option>
              <option value="email">
                E-mail
              </option>
              <option value="ambos">
                Sistema e e-mail
              </option>
            </select>

            <small>
              A integração com e-mail será implementada posteriormente.
            </small>
          </div>

          <div className="notificacoes-campo">
            <label htmlFor="antecedencia-notificacao">
              Antecedência dos lembretes de reunião
            </label>

            <select
              id="antecedencia-notificacao"
              value={antecedencia}
              onChange={(e) => {
                setAntecedencia(e.target.value);
                setMensagem("");
              }}
            >
              <option value="15">15 minutos antes</option>
              <option value="30">30 minutos antes</option>
              <option value="60">1 hora antes</option>
              <option value="1440">1 dia antes</option>
            </select>

            <small>
              Preferência de antecedência para futuros lembretes.
            </small>
          </div>
        </div>
      </section>

      <div className="notificacoes-acoes">
        <button
          type="button"
          className="notificacoes-btn-secundario"
          onClick={restaurarPadrao}
        >
          Restaurar padrão
        </button>

        <button
          type="button"
          className="notificacoes-btn-principal"
          onClick={salvarConfiguracoes}
        >
          ✓ Salvar configurações
        </button>
      </div>

      {mensagem && (
        <div className="notificacoes-mensagem">
          ✓ {mensagem}
        </div>
      )}

      <div className="notificacoes-aviso">
        <span>ℹ️</span>
        <p>
          Nesta etapa, as preferências ficam salvas no navegador.
          O envio automático de e-mails e a geração de alertas
          dependerão de futuras integrações com o backend.
        </p>
      </div>
    </div>
  );
}

export default Notificacoes;
