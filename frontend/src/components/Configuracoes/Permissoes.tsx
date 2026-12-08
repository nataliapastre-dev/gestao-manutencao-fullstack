import { useEffect, useState } from "react";

 

type Perfil =

  | "Administrador"

  | "Gerente"

  | "Coordenador"

  | "Supervisor"

  | "Colaborador";

 

interface Permissao {

  modulo: string;

  descricao: string;

}

 

interface ModuloApi {

  modulo: string;

  habilitado: boolean;

}

 

interface PerfilApi {

  perfil: Perfil;

  modulos: ModuloApi[];

}

 

const API_BASE_URL = "https://gestao-manutencao-fullstack.onrender.com";

 

const perfis: Perfil[] = [

  "Administrador",

  "Gerente",

  "Coordenador",

  "Supervisor",

  "Colaborador",

];

 

const modulos: Permissao[] = [

  {

    modulo: "Dashboard",

    descricao: "Visualizar indicadores e informaÃ§Ãµes gerais.",

  },

  {

    modulo: "Colaboradores",

    descricao: "Consultar e gerenciar colaboradores.",

  },

  {

    modulo: "Estrutura",

    descricao: "Visualizar equipes e hierarquia organizacional.",

  },

  {

    modulo: "AvaliaÃ§Ãµes",

    descricao: "Consultar e acompanhar avaliaÃ§Ãµes de desempenho.",

  },

  {

    modulo: "Feedbacks",

    descricao: "Consultar e registrar feedbacks.",

  },

  {

    modulo: "ReuniÃµes 1:1",

    descricao: "Agendar reuniÃµes e acompanhar planos de aÃ§Ã£o.",

  },

  {

    modulo: "RelatÃ³rios",

    descricao: "Consultar e exportar relatÃ³rios.",

  },

  {

    modulo: "ConfiguraÃ§Ãµes",

    descricao: "Administrar parÃ¢metros e acessos do sistema.",

  },

];

 

const permissoesIniciais: Record<Perfil, string[]> = {

  Administrador: modulos.map((item) => item.modulo),

  Gerente: [

    "Dashboard",

    "Colaboradores",

    "Estrutura",

    "AvaliaÃ§Ãµes",

    "Feedbacks",

    "ReuniÃµes 1:1",

    "RelatÃ³rios",

  ],

  Coordenador: [

    "Dashboard",

    "Colaboradores",

    "Estrutura",

    "AvaliaÃ§Ãµes",

    "Feedbacks",

    "ReuniÃµes 1:1",

    "RelatÃ³rios",

  ],

  Supervisor: [

    "Dashboard",

    "Colaboradores",

    "AvaliaÃ§Ãµes",

    "Feedbacks",

    "ReuniÃµes 1:1",

  ],

  Colaborador: [

    "Dashboard",

    "AvaliaÃ§Ãµes",

    "Feedbacks",

    "ReuniÃµes 1:1",

  ],

};

 

function criarEstadoInicial(): Record<Perfil, string[]> {

  return {

    Administrador: [...permissoesIniciais.Administrador],

    Gerente: [...permissoesIniciais.Gerente],

    Coordenador: [...permissoesIniciais.Coordenador],

    Supervisor: [...permissoesIniciais.Supervisor],

    Colaborador: [...permissoesIniciais.Colaborador],

  };

}

 

function obterMensagemErro(erro: unknown): string {

  return erro instanceof Error

    ? erro.message

    : "Ocorreu um erro inesperado.";

}

 

function Permissoes() {

  const [perfilSelecionado, setPerfilSelecionado] =

    useState<Perfil>("Administrador");

 

  const [permissoes, setPermissoes] =

    useState<Record<Perfil, string[]>>(criarEstadoInicial);

 

  const [mensagem, setMensagem] = useState("");

  const [carregando, setCarregando] = useState(true);

  const [salvando, setSalvando] = useState(false);

 

  const permissoesAtivas = permissoes[perfilSelecionado];

  const perfilAdministrador = perfilSelecionado === "Administrador";

 

  async function carregarPermissoes() {

    setCarregando(true);

 

    try {

      const resposta = await fetch(`${API_BASE_URL}/permissoes`, {

        headers: { Accept: "application/json" },

      });

 

      if (!resposta.ok) {

        throw new Error(`NÃ£o foi possÃ­vel carregar as permissÃµes (${resposta.status}).`);

      }

 

      const dados: PerfilApi[] = await resposta.json();

      const estadoAtualizado = criarEstadoInicial();

 

      dados.forEach((item) => {

        if (!perfis.includes(item.perfil)) return;

 

        estadoAtualizado[item.perfil] = item.modulos

          .filter(

            (modulo) =>

              modulo.habilitado &&

              modulos.some((conhecido) => conhecido.modulo === modulo.modulo)

          )

          .map((modulo) => modulo.modulo);

      });

 

      // O perfil Administrador sempre mantÃ©m acesso a todos os mÃ³dulos.

      estadoAtualizado.Administrador = [...permissoesIniciais.Administrador];

 

      setPermissoes(estadoAtualizado);

      setMensagem("");

    } catch (erro) {

      setMensagem(`Erro ao carregar permissÃµes: ${obterMensagemErro(erro)}`);

    } finally {

      setCarregando(false);

    }

  }

 

  useEffect(() => {

    void carregarPermissoes();

  }, []);

 

  function alternarPermissao(modulo: string) {

    if (perfilAdministrador || carregando || salvando) return;

 

    setPermissoes((estadoAtual) => {

      const atuais = estadoAtual[perfilSelecionado];

      const atualizadas = atuais.includes(modulo)

        ? atuais.filter((item) => item !== modulo)

        : [...atuais, modulo];

 

      return {

        ...estadoAtual,

        [perfilSelecionado]: atualizadas,

      };

    });

 

    setMensagem("");

  }

 

  async function salvarPermissoes() {

    if (perfilAdministrador || carregando || salvando) return;

 

    setSalvando(true);

    setMensagem("");

 

    try {

      const resposta = await fetch(

        `${API_BASE_URL}/permissoes/${encodeURIComponent(perfilSelecionado)}`,

        {

          method: "PUT",

          headers: {

            Accept: "application/json",

            "Content-Type": "application/json",

          },

          body: JSON.stringify({

            modulos: permissoes[perfilSelecionado],

          }),

        }

      );

 

      const resultado = await resposta.json();

 

      if (!resposta.ok) {

        throw new Error(

          resultado?.mensagem || `Falha ao salvar (${resposta.status}).`

        );

      }

 

      const modulosSalvos = (resultado.modulos as ModuloApi[])

        .filter((item) => item.habilitado)

        .map((item) => item.modulo);

 

      setPermissoes((estadoAtual) => ({

        ...estadoAtual,

        [perfilSelecionado]: modulosSalvos,

      }));

 

      setMensagem("PermissÃµes salvas com sucesso no banco de dados.");

    } catch (erro) {

      setMensagem(`Erro ao salvar permissÃµes: ${obterMensagemErro(erro)}`);

    } finally {

      setSalvando(false);

    }

  }

 

  async function restaurarPadrao() {

    const confirmar = window.confirm(

      "Deseja restaurar as permissÃµes padrÃ£o de todos os perfis? Essa aÃ§Ã£o substituirÃ¡ as configuraÃ§Ãµes personalizadas."

    );

 

    if (!confirmar || carregando || salvando) return;

 

    setSalvando(true);

    setMensagem("");

 

    try {

      const resposta = await fetch(

        `${API_BASE_URL}/permissoes/restaurar-padrao`,

        {

          method: "POST",

          headers: { Accept: "application/json" },

        }

      );

 

      const resultado = await resposta.json().catch(() => null);

 

      if (!resposta.ok) {

        throw new Error(

          resultado?.mensagem || `Falha ao restaurar (${resposta.status}).`

        );

      }

 

      await carregarPermissoes();

      setMensagem("PermissÃµes padrÃ£o restauradas com sucesso no banco de dados.");

    } catch (erro) {

      setMensagem(`Erro ao restaurar permissÃµes: ${obterMensagemErro(erro)}`);

    } finally {

      setSalvando(false);

    }

  }

 

  function obterIcone(perfil: Perfil) {

    switch (perfil) {

      case "Administrador":

        return "ðŸ›¡ï¸";

      case "Gerente":

        return "ðŸ‘”";

      case "Coordenador":

        return "ðŸ“‹";

      case "Supervisor":

        return "ðŸ‘¥";

      case "Colaborador":

        return "ðŸ‘¤";

      default:

        return "ðŸ‘¤";

    }

  }

 

  function obterDescricaoPerfil(perfil: Perfil) {

    switch (perfil) {

      case "Administrador":

        return "Acesso completo a todos os mÃ³dulos do sistema.";

      case "Gerente":

        return "Acompanha equipes, resultados e indicadores gerenciais.";

      case "Coordenador":

        return "Gerencia a estrutura e as equipes sob sua coordenaÃ§Ã£o.";

      case "Supervisor":

        return "Acompanha colaboradores e atividades da sua equipe.";

      case "Colaborador":

        return "Acessa informaÃ§Ãµes e atividades relacionadas ao prÃ³prio perfil.";

      default:

        return "";

    }

  }

 

  return (

    <div className="permissoes-page">

      <div className="permissoes-intro">

        <div>

          <h3>Perfis de acesso</h3>

          <p>

            Consulte e configure os mÃ³dulos disponÃ­veis

            para cada perfil organizacional.

          </p>

        </div>

      </div>

 

      {/* PERFIS */}

      <div className="permissoes-perfis">

        {perfis.map((perfil) => (

          <button

            key={perfil}

            type="button"

            className={`permissoes-perfil-card ${

              perfilSelecionado === perfil ? "ativo" : ""

            }`}

            onClick={() => {

              setPerfilSelecionado(perfil);

              setMensagem("");

            }}

          >

            <span className="permissoes-perfil-icone">

              {obterIcone(perfil)}

            </span>

            <strong>{perfil}</strong>

            <small>

              {permissoes[perfil].length} mÃ³dulos habilitados

            </small>

          </button>

        ))}

      </div>

 

      {/* PAINEL DE PERMISSÃ•ES */}

      <section className="permissoes-painel">

        <div className="permissoes-painel-header">

          <div>

            <span>PERFIL SELECIONADO</span>

            <h3>{perfilSelecionado}</h3>

            <p>{obterDescricaoPerfil(perfilSelecionado)}</p>

            <p>

              {perfilAdministrador

                ? "O administrador possui acesso obrigatÃ³rio a todos os mÃ³dulos."

                : "Selecione os mÃ³dulos que estarÃ£o disponÃ­veis para este perfil."}

            </p>

          </div>

 

          <div className="permissoes-total">

            <strong>{permissoesAtivas.length}</strong>

            <small>de {modulos.length} mÃ³dulos</small>

          </div>

        </div>

 

        {carregando ? (

          <div className="permissoes-mensagem">

            Carregando permissÃµes do banco de dados...

          </div>

        ) : (

          <>

            {/* LISTA DE MÃ“DULOS */}

            <div className="permissoes-lista">

              {modulos.map((item) => {

                const habilitada = permissoesAtivas.includes(item.modulo);

 

                return (

                  <div key={item.modulo} className="permissoes-item">

                    <div className="permissoes-item-info">

                      <strong>{item.modulo}</strong>

                      <p>{item.descricao}</p>

                    </div>

 

                    <label className="permissoes-switch">

                      <input

                        type="checkbox"

                        checked={habilitada}

                        disabled={perfilAdministrador || salvando}

                        onChange={() => alternarPermissao(item.modulo)}

                      />

                      <span className="permissoes-switch-slider" />

                    </label>

                  </div>

                );

              })}

            </div>

 

            {/* BOTÃ•ES */}

            <div className="permissoes-acoes">

              <button

                type="button"

                className="permissoes-btn-secundario"

                onClick={restaurarPadrao}

                disabled={salvando}

              >

                {salvando ? "Processando..." : "Restaurar padrÃ£o"}

              </button>

 

              <button

                type="button"

                className="permissoes-btn-principal"

                onClick={salvarPermissoes}

                disabled={perfilAdministrador || salvando}

              >

                {salvando ? "Salvando..." : "âœ“ Salvar permissÃµes"}

              </button>

            </div>

          </>

        )}

 

        {mensagem && (

          <div className="permissoes-mensagem">

            {mensagem}

          </div>

        )}

      </section>

 

      {/* AVISO */}

      <div className="permissoes-aviso">

        <span>â„¹ï¸</span>

        <p>

          As permissÃµes sÃ£o carregadas e salvas no banco de dados SQLite

          por meio da API. A aplicaÃ§Ã£o ainda precisa aplicar essas regras

          nos acessos e nas rotas dos usuÃ¡rios autenticados.

        </p>

      </div>

    </div>

  );

}

 

export default Permissoes;