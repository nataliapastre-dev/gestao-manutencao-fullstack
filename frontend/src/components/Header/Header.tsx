
import './Header.css'

interface HeaderProps {
  onMenuClick: () => void
}

function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="header">

      <div className="header-left">
        {/* BOTÃO DO MENU MOBILE */}
        <button
          className="mobile-menu-button"
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menu de navegação"
          title="Abrir menu"
        >
          <span />
          <span />
          <span />
        </button>

        {/* CAMPO DE BUSCA */}
        <div className="header-search">
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>

          <input
            type="search"
            placeholder="Buscar colaboradores..."
            aria-label="Buscar colaboradores"
          />
        </div>
      </div>

      {/* AÇÕES DO CABEÇALHO */}
      <div className="header-actions">

        <button
          className="notification-button"
          type="button"
          aria-label="Notificações"
          title="Notificações"
        >
          <span aria-hidden="true">♢</span>

          <span
            className="notification-dot"
            aria-hidden="true"
          />
        </button>

        {/* IDENTIFICAÇÃO DO PAINEL */}
        <div
          className="header-user"
          aria-label="Gestão da Manutenção"
        >
          <div className="user-avatar" aria-hidden="true">
            GM
          </div>

          <div className="user-info">
            <strong>Gestão da Manutenção</strong>
            <span>Painel administrativo</span>
          </div>
        </div>

      </div>
    </header>
  )
}

export default Header
