
import './Header.css'

function Header() {
  return (
    <header className="header">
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
