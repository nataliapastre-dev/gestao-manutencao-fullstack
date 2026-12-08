
import { useEffect, useMemo, useState } from "react";

interface Colaborador {
  id: number;
  nome: string;
  cargo: string;
  nivel?: string;
  email?: string | null;
  setor?: string;
  status?: string;
}

interface RespostaColaboradores {
  dados: Colaborador[];
  paginacao?: {
    total: number;
    totalPaginas: number;
  };
}

function UsuariosAcessos() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroNivel, setFiltroNivel] = useState("Todos");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function buscarColaboradores() {
      try {
        setCarregando(true);
        setErro("");

        const resposta = await fetch(
          "https://gestao-manutencao-fullstack.onrender.com/colaboradores?limite=100"
        );

        if (!resposta.ok) {
          throw new Error("NÃ£o foi possÃ­vel carregar os colaboradores.");
        }

        const dados: RespostaColaboradores = await resposta.json();

        setColaboradores(dados.dados || []);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao consultar colaboradores."
        );
      } finally {
        setCarregando(false);
      }
    }

    buscarColaboradores();
  }, []);

  const colaboradoresFiltrados = useMemo(() => {
    return colaboradores.filter((colaborador) => {
      const termo = busca.toLowerCase();

      const correspondeBusca =
        colaborador.nome.toLowerCase().includes(termo) ||
        colaborador.cargo.toLowerCase().includes(termo) ||
        (colaborador.email || "").toLowerCase().includes(termo);

      const nivel = colaborador.nivel || "Colaborador";

      const correspondeNivel =
        filtroNivel === "Todos" || nivel === filtroNivel;

      return correspondeBusca && correspondeNivel;
    });
  }, [colaboradores, busca, filtroNivel]);

  const totalAtivos = colaboradores.filter(
    (item) => item.status === "Ativo"
  ).length;

  const totalInativos = colaboradores.filter(
    (item) => item.status !== "Ativo"
  ).length;

  const niveis = [
    "Todos",
    "Administrador",
    "Gerente",
    "Coordenador",
    "Supervisor",
    "Colaborador",
  ];

  function obterClasseNivel(nivel?: string) {
    switch (nivel?.toLowerCase()) {
      case "administrador":
        return "admin";
      case "gerente":
        return "gerente";
      case "coordenador":
        return "coordenador";
      case "supervisor":
        return "supervisor";
      default:
        return "colaborador";
    }
  }

  return (
    <div className="usuarios-acessos">
      <div className="usuarios-resumo">
        <div className="usuarios-resumo-card">
          <span className="usuarios-resumo-icone">ðŸ‘¥</span>
          <div>
            <span>Total de colaboradores</span>
            <strong>{colaboradores.length}</strong>
          </div>
        </div>

        <div className="usuarios-resumo-card">
          <span className="usuarios-resumo-icone ativo">âœ“</span>
          <div>
            <span>Ativos</span>
            <strong>{totalAtivos}</strong>
          </div>
        </div>

        <div className="usuarios-resumo-card">
          <span className="usuarios-resumo-icone inativo">!</span>
          <div>
            <span>Inativos</span>
            <strong>{totalInativos}</strong>
          </div>
        </div>
      </div>

      <section className="usuarios-lista">
        <div className="usuarios-lista-header">
          <div>
            <h3>UsuÃ¡rios cadastrados</h3>
            <p>
              Consulte os colaboradores e seus nÃ­veis organizacionais.
            </p>
          </div>

          <span className="usuarios-contador">
            {colaboradoresFiltrados.length} registros
          </span>
        </div>

        <div className="usuarios-filtros">
          <div className="usuarios-busca">
            <span>âŒ•</span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, cargo ou e-mail..."
            />
          </div>

          <select
            value={filtroNivel}
            onChange={(e) => setFiltroNivel(e.target.value)}
          >
            {niveis.map((nivel) => (
              <option key={nivel} value={nivel}>
                {nivel === "Todos" ? "Todos os nÃ­veis" : nivel}
              </option>
            ))}
          </select>
        </div>

        {carregando ? (
          <div className="usuarios-estado">
            <span className="usuarios-loading" />
            <p>Carregando colaboradores...</p>
          </div>
        ) : erro ? (
          <div className="usuarios-estado usuarios-erro">
            <span>âš ï¸</span>
            <p>{erro}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Tentar novamente
            </button>
          </div>
        ) : colaboradoresFiltrados.length === 0 ? (
          <div className="usuarios-estado">
            <span>ðŸ”Ž</span>
            <p>Nenhum colaborador encontrado.</p>
          </div>
        ) : (
          <div className="usuarios-tabela-container">
            <table className="usuarios-tabela">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Cargo</th>
                  <th>Setor</th>
                  <th>NÃ­vel</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {colaboradoresFiltrados.map((colaborador) => (
                  <tr key={colaborador.id}>
                    <td>
                      <div className="usuario-identificacao">
                        <div className="usuario-avatar">
                          {colaborador.nome
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{colaborador.nome}</strong>
                          <small>
                            {colaborador.email || "Sem e-mail"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{colaborador.cargo}</td>
                    <td>{colaborador.setor || "â€”"}</td>

                    <td>
                      <span
                        className={`usuario-nivel ${obterClasseNivel(
                          colaborador.nivel
                        )}`}
                      >
                        {colaborador.nivel || "Colaborador"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`usuario-status ${
                          colaborador.status === "Ativo"
                            ? "status-ativo"
                            : "status-inativo"
                        }`}
                      >
                        {colaborador.status || "NÃ£o informado"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="usuarios-aviso">
        <span>â„¹ï¸</span>
        <p>
          Esta tela consulta os colaboradores cadastrados.
          Os nÃ­veis exibidos representam os dados organizacionais
          registrados no sistema, nÃ£o necessariamente contas de
          login ou permissÃµes efetivas de acesso.
        </p>
      </div>
    </div>
  );
}

export default UsuariosAcessos;
