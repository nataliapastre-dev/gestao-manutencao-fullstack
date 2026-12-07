
import { useState } from "react";

interface ConfiguracoesGeraisProps {
  className?: string;
}

function ConfiguracoesGerais({
  className = "",
}: ConfiguracoesGeraisProps) {
  const [nomeSistema, setNomeSistema] = useState(
    "Gestão da Manutenção"
  );

  const [nomeEmpresa, setNomeEmpresa] = useState(
    "Let's Terceirização de Frota"
  );

  const [emailContato, setEmailContato] = useState(
    ""
  );

  const [telefoneContato, setTelefoneContato] = useState(
    ""
  );

  const [descricao, setDescricao] = useState(
    "Sistema de gestão de pessoas e desenvolvimento organizacional."
  );

  const [idioma, setIdioma] = useState("pt-BR");
  const [formatoData, setFormatoData] = useState("dd/MM/yyyy");
  const [mensagem, setMensagem] = useState("");

  function salvarConfiguracoes() {
    const configuracoes = {
      nomeSistema,
      nomeEmpresa,
      emailContato,
      telefoneContato,
      descricao,
      idioma,
      formatoData,
    };

    localStorage.setItem(
      "configuracoesGerais",
      JSON.stringify(configuracoes)
    );

    setMensagem("Configurações salvas com sucesso!");

    setTimeout(() => {
      setMensagem("");
    }, 4000);
  }

  function restaurarConfiguracoes() {
    const confirmar = window.confirm(
      "Deseja restaurar os valores padrão desta tela?"
    );

    if (!confirmar) return;

    setNomeSistema("Gestão da Manutenção");
    setNomeEmpresa("Let's Terceirização de Frota");
    setEmailContato("");
    setTelefoneContato("");
    setDescricao(
      "Sistema de gestão de pessoas e desenvolvimento organizacional."
    );
    setIdioma("pt-BR");
    setFormatoData("dd/MM/yyyy");

    localStorage.removeItem("configuracoesGerais");

    setMensagem("Valores padrão restaurados!");

    setTimeout(() => {
      setMensagem("");
    }, 4000);
  }

  return (
    <div className={`config-gerais ${className}`}>
      {mensagem && (
        <div className="config-gerais-mensagem">
          <span>✓</span>
          {mensagem}
        </div>
      )}

      <section className="config-gerais-secao">
        <div className="config-gerais-secao-titulo">
          <div className="config-gerais-icone">🏢</div>

          <div>
            <h3>Identificação do sistema</h3>
            <p>
              Defina as informações principais da aplicação.
            </p>
          </div>
        </div>

        <div className="config-gerais-grid">
          <div className="config-gerais-campo">
            <label htmlFor="nomeSistema">
              Nome do sistema
            </label>

            <input
              id="nomeSistema"
              type="text"
              value={nomeSistema}
              onChange={(e) =>
                setNomeSistema(e.target.value)
              }
              placeholder="Digite o nome do sistema"
            />
          </div>

          <div className="config-gerais-campo">
            <label htmlFor="nomeEmpresa">
              Nome da empresa
            </label>

            <input
              id="nomeEmpresa"
              type="text"
              value={nomeEmpresa}
              onChange={(e) =>
                setNomeEmpresa(e.target.value)
              }
              placeholder="Digite o nome da empresa"
            />
          </div>

          <div className="config-gerais-campo">
            <label htmlFor="emailContato">
              E-mail de contato
            </label>

            <input
              id="emailContato"
              type="email"
              value={emailContato}
              onChange={(e) =>
                setEmailContato(e.target.value)
              }
              placeholder="contato@empresa.com.br"
            />
          </div>

          <div className="config-gerais-campo">
            <label htmlFor="telefoneContato">
              Telefone de contato
            </label>

            <input
              id="telefoneContato"
              type="tel"
              value={telefoneContato}
              onChange={(e) =>
                setTelefoneContato(e.target.value)
              }
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className="config-gerais-campo config-gerais-campo-largo">
            <label htmlFor="descricao">
              Descrição do sistema
            </label>

            <textarea
              id="descricao"
              value={descricao}
              onChange={(e) =>
                setDescricao(e.target.value)
              }
              rows={3}
              placeholder="Descreva a finalidade do sistema"
            />
          </div>
        </div>
      </section>

      <section className="config-gerais-secao">
        <div className="config-gerais-secao-titulo">
          <div className="config-gerais-icone">🌎</div>

          <div>
            <h3>Preferências regionais</h3>
            <p>
              Configure idioma e apresentação das datas.
            </p>
          </div>
        </div>

        <div className="config-gerais-grid">
          <div className="config-gerais-campo">
            <label htmlFor="idioma">
              Idioma do sistema
            </label>

            <select
              id="idioma"
              value={idioma}
              onChange={(e) => setIdioma(e.target.value)}
            >
              <option value="pt-BR">
                Português (Brasil)
              </option>
              <option value="en-US">
                Inglês (Estados Unidos)
              </option>
              <option value="es-ES">
                Espanhol
              </option>
            </select>
          </div>

          <div className="config-gerais-campo">
            <label htmlFor="formatoData">
              Formato de data
            </label>

            <select
              id="formatoData"
              value={formatoData}
              onChange={(e) =>
                setFormatoData(e.target.value)
              }
            >
              <option value="dd/MM/yyyy">
                31/12/2026
              </option>
              <option value="MM/dd/yyyy">
                12/31/2026
              </option>
              <option value="yyyy-MM-dd">
                2026-12-31
              </option>
            </select>
          </div>
        </div>
      </section>

      <div className="config-gerais-acoes">
        <button
          type="button"
          className="config-gerais-btn-secundario"
          onClick={restaurarConfiguracoes}
        >
          Restaurar padrão
        </button>

        <button
          type="button"
          className="config-gerais-btn-principal"
          onClick={salvarConfiguracoes}
        >
          <span>✓</span>
          Salvar configurações
        </button>
      </div>
    </div>
  );
}

export default ConfiguracoesGerais;
