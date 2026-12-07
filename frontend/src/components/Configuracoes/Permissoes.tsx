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

 

const API_BASE_URL = "http://localhost:3333";

 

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

    descricao: "Visualizar indicadores e informações gerais.",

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

    modulo: "Avaliações",

    descricao: "Consultar e acompanhar avaliações de desempenho.",

  },

  {

    modulo: "Feedbacks",

    descricao: "Consultar e registrar feedbacks.",

  },

  {

    modulo: "Reuniões 1:1",

    descricao: "Agendar reuniões e acompanhar planos de ação.",

  },

  {

    modulo: "Relatórios",

    descricao: "Consultar e exportar relatórios.",

  },

  {

    modulo: "Configurações",

    descricao: "Administrar parâmetros e acessos do sistema.",

  },

];

 

const permissoesIniciais: Record<Perfil, string[]> = {

  Administrador: modulos.map((item) => item.modulo),

  Gerente: [

    "Dashboard",

    "Colaboradores",

    "Estrutura",

    "Avaliações",

    "Feedbacks",

    "Reuniões 1:1",

    "Relatórios",

  ],

  Coordenador: [

    "Dashboard",

    "Colaboradores",

    "Estrutura",

    "Avaliações",

    "Feedbacks",

    "Reuniões 1:1",

    "Relatórios",

  ],

  Supervisor: [

    "Dashboard",

    "Colaboradores",

    "Avaliações",

    "Feedbacks",

    "Reuniões 1:1",

  ],

  Colaborador: [

    "Dashboard",

    "Avaliações",

    "Feedbacks",

    "Reuniões 1:1",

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

        throw new Error(`Não foi possível carregar as permissões (${resposta.status}).`);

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

 

      // O perfil Administrador sempre mantém acesso a todos os módulos.

      estadoAtualizado.Administrador = [...permissoesIniciais.Administrador];

 

      setPermissoes(estadoAtualizado);

      setMensagem("");

    } catch (erro) {

      setMensagem(`Erro ao carregar permissões: ${obterMensagemErro(erro)}`);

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

 

      setMensagem("Permissões salvas com sucesso no banco de dados.");

    } catch (erro) {

      setMensagem(`Erro ao salvar permissões: ${obterMensagemErro(erro)}`);

    } finally {

      setSalvando(false);

    }

  }

 

  async function restaurarPadrao() {

    const confirmar = window.confirm(

      "Deseja restaurar as permissões padrão de todos os perfis? Essa ação substituirá as configurações personalizadas."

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

      setMensagem("Permissões padrão restauradas com sucesso no banco de dados.");

    } catch (erro) {

      setMensagem(`Erro ao restaurar permissões: ${obterMensagemErro(erro)}`);

    } finally {

      setSalvando(false);

    }

  }

 

  function obterIcone(perfil: Perfil) {

    switch (perfil) {

      case "Administrador":

        return "🛡️";

      case "Gerente":

        return "👔";

      case "Coordenador":

        return "📋";

      case "Supervisor":

        return "👥";

      case "Colaborador":

        return "👤";

      default:

        return "👤";

    }

  }

 

  function obterDescricaoPerfil(perfil: Perfil) {

    switch (perfil) {

      case "Administrador":

        return "Acesso completo a todos os módulos do sistema.";

      case "Gerente":

        return "Acompanha equipes, resultados e indicadores gerenciais.";

      case "Coordenador":

        return "Gerencia a estrutura e as equipes sob sua coordenação.";

      case "Supervisor":

        return "Acompanha colaboradores e atividades da sua equipe.";

      case "Colaborador":

        return "Acessa informações e atividades relacionadas ao próprio perfil.";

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

            Consulte e configure os módulos disponíveis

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

              {permissoes[perfil].length} módulos habilitados

            </small>

          </button>

        ))}

      </div>

 

      {/* PAINEL DE PERMISSÕES */}

      <section className="permissoes-painel">

        <div className="permissoes-painel-header">

          <div>

            <span>PERFIL SELECIONADO</span>

            <h3>{perfilSelecionado}</h3>

            <p>{obterDescricaoPerfil(perfilSelecionado)}</p>

            <p>

              {perfilAdministrador

                ? "O administrador possui acesso obrigatório a todos os módulos."

                : "Selecione os módulos que estarão disponíveis para este perfil."}

            </p>

          </div>

 

          <div className="permissoes-total">

            <strong>{permissoesAtivas.length}</strong>

            <small>de {modulos.length} módulos</small>

          </div>

        </div>

 

        {carregando ? (

          <div className="permissoes-mensagem">

            Carregando permissões do banco de dados...

          </div>

        ) : (

          <>

            {/* LISTA DE MÓDULOS */}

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

 

            {/* BOTÕES */}

            <div className="permissoes-acoes">

              <button

                type="button"

                className="permissoes-btn-secundario"

                onClick={restaurarPadrao}

                disabled={salvando}

              >

                {salvando ? "Processando..." : "Restaurar padrão"}

              </button>

 

              <button

                type="button"

                className="permissoes-btn-principal"

                onClick={salvarPermissoes}

                disabled={perfilAdministrador || salvando}

              >

                {salvando ? "Salvando..." : "✓ Salvar permissões"}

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

        <span>ℹ️</span>

        <p>

          As permissões são carregadas e salvas no banco de dados SQLite

          por meio da API. A aplicação ainda precisa aplicar essas regras

          nos acessos e nas rotas dos usuários autenticados.

        </p>

      </div>

    </div>

  );

}

 

export default Permissoes;