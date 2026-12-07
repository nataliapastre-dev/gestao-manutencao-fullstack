
import { useCallback, useState } from 'react'

import Sidebar from './components/Sidebar/Sidebar'
import Header from './components/Header/Header'

import Home from './pages/Home/Home'
import Colaboradores from './pages/Colaboradores/Colaboradores'
import Estrutura from './pages/Estrutura/Estrutura'
import ModelosAvaliacao from './pages/ModelosAvaliacao/ModelosAvaliacao'
import CiclosAvaliacao from './pages/CiclosAvaliacao/CiclosAvaliacao'
import AvaliacoesDesempenho from './pages/AvaliacoesDesempenho/AvaliacoesDesempenho'
import Feedback from './pages/Feedback/Feedback'
import Reunioes from './pages/Reunioes/Reunioes'
import Indicadores from './pages/Indicadores/Indicadores'
import Relatorios from './pages/Relatorios/Relatorios'

// Configurações
import Configuracoes from './components/Configuracoes/Configuracoes'

import './App.css'

/* ========================================
   TIPOS DE PÁGINAS
======================================== */

export type Pagina =
  | 'inicio'
  | 'colaboradores'
  | 'estrutura'
  | 'modelos-avaliacao'
  | 'ciclos-avaliacao'
  | 'avaliacoes-desempenho'
  | 'feedback'
  | 'reunioes'
  | 'indicadores'
  | 'relatorios'
  | 'configuracoes'

/* ========================================
   RENDERIZAÇÃO DAS PÁGINAS
======================================== */

interface RenderizarPaginaProps {
  pagina: Pagina
  navegar: (pagina: Pagina) => void
}

function renderizarPagina({
  pagina,
  navegar,
}: RenderizarPaginaProps) {
  switch (pagina) {
    case 'inicio':
      return <Home onNavigate={navegar} />

    case 'colaboradores':
      return <Colaboradores />

    case 'estrutura':
      return <Estrutura />

    case 'modelos-avaliacao':
      return <ModelosAvaliacao />

    case 'ciclos-avaliacao':
      return <CiclosAvaliacao />

    case 'avaliacoes-desempenho':
      return <AvaliacoesDesempenho />

    case 'feedback':
      return <Feedback />

    case 'reunioes':
      return <Reunioes />

    case 'indicadores':
      return <Indicadores />

    case 'relatorios':
      return <Relatorios />

    case 'configuracoes':
      return <Configuracoes />

    default:
      return <Home onNavigate={navegar} />
  }
}

/* ========================================
   APLICAÇÃO PRINCIPAL
======================================== */

function App() {
  const [paginaAtual, setPaginaAtual] = useState<Pagina>('inicio')

  /* ======================================
     NAVEGAÇÃO ENTRE PÁGINAS
  ====================================== */

  const navegar = useCallback((pagina: Pagina) => {
    setPaginaAtual(pagina)

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })
  }, [])

  /* ======================================
     LAYOUT PRINCIPAL
  ====================================== */

  return (
    <div className="app">
      <Sidebar
        paginaAtual={paginaAtual}
        onNavigate={navegar}
      />

      <div className="app-content">
        <Header />

        <main className="main-content">
          <div
            className="main-content-inner"
            key={paginaAtual}
          >
            {renderizarPagina({
              pagina: paginaAtual,
              navegar,
            })}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
