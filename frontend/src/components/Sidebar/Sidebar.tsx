import './Sidebar.css'

import logoLets from '../../assets/imagens/logo-lets.jpeg'

import logoManutencao from '../../assets/imagens/logo-manutencao.jpeg'

import type { Pagina } from '../../App'

/* ========================================

   PROPRIEDADES

======================================== */

type SidebarProps = {

  paginaAtual: Pagina

  onNavigate: (pagina: Pagina) => void

  isOpen: boolean

  onClose: () => void

}

type IconName =

  | 'home'

  | 'users'

  | 'hierarchy'

  | 'star'

  | 'message'

  | 'calendar'

  | 'clipboard'

  | 'cycle'

  | 'chart'

  | 'report'

  | 'settings'

  | 'chevron'

type MenuItemConfig = {

  icon: IconName

  label: string

  pagina?: Pagina

  disabled?: boolean

}

/* ========================================

   ÍCONES SVG

======================================== */

function Icon({ name }: { name: IconName }) {

  const commonProps = {

    width: 20,

    height: 20,

    viewBox: '0 0 24 24',

    fill: 'none',

    stroke: 'currentColor',

    strokeWidth: 1.8,

    strokeLinecap: 'round' as const,

    strokeLinejoin: 'round' as const,

    'aria-hidden': true as const,

    focusable: false as const,

  }

  switch (name) {

    case 'home':

      return (

        <svg {...commonProps}>

          <path d="m3 10 9-7 9 7" />

          <path d="M5 9v11h14V9" />

          <path d="M9 20v-6h6v6" />

        </svg>

      )

    case 'users':

      return (

        <svg {...commonProps}>

          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />

          <circle cx="10" cy="7" r="4" />

          <path d="M20 21v-2a4 4 0 0 0-3-3.87" />

          <path d="M16 3.13a4 4 0 0 1 0 7.75" />

        </svg>

      )

    case 'hierarchy':

      return (

        <svg {...commonProps}>

          <rect x="9" y="3" width="6" height="5" rx="1" />

          <rect x="2" y="16" width="6" height="5" rx="1" />

          <rect x="16" y="16" width="6" height="5" rx="1" />

          <path d="M12 8v4" />

          <path d="M5 16v-4h14v4" />

        </svg>

      )

    case 'star':

      return (

        <svg {...commonProps}>

          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />

        </svg>

      )

    case 'message':

      return (

        <svg {...commonProps}>

          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />

        </svg>

      )

    case 'calendar':

      return (

        <svg {...commonProps}>

          <rect x="3" y="5" width="18" height="16" rx="2" />

          <path d="M16 3v4M8 3v4M3 10h18" />

          <path d="m9 15 2 2 4-4" />

        </svg>

      )

    case 'clipboard':

      return (

        <svg {...commonProps}>

          <rect x="5" y="4" width="14" height="17" rx="2" />

          <path d="M9 4.5V3h6v1.5" />

          <path d="M9 10h6M9 14h6M9 18h3" />

        </svg>

      )

    case 'cycle':

      return (

        <svg {...commonProps}>

          <path d="M20 7v5h-5" />

          <path d="M4 17v-5h5" />

          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />

          <path d="M4 12l2.8 5a7 7 0 0 0 11.6-2" />

        </svg>

      )

    case 'chart':

      return (

        <svg {...commonProps}>

          <path d="M3 3v18h18" />

          <rect x="6" y="12" width="3" height="5" rx=".5" />

          <rect x="12" y="8" width="3" height="9" rx=".5" />

          <rect x="18" y="4" width="3" height="13" rx=".5" />

        </svg>

      )

    case 'report':

      return (

        <svg {...commonProps}>

          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />

          <path d="M14 2v6h6M8 13h8M8 17h8" />

        </svg>

      )

    case 'settings':

      return (

        <svg {...commonProps}>

          <circle cx="12" cy="12" r="3" />

          <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" />

        </svg>

      )

    case 'chevron':

      return (

        <svg {...commonProps}>

          <path d="m9 18 6-6-6-6" />

        </svg>

      )

    default:

      return null

  }

}

/* ========================================

   ITEM DO MENU

======================================== */

type MenuItemProps = {

  icon: IconName

  label: string

  active?: boolean

  disabled?: boolean

  onClick?: () => void

}

function MenuItem({

  icon,

  label,

  active = false,

  disabled = false,

  onClick,

}: MenuItemProps) {

  const classes = [

    'menu-item',

    active && 'active',

    disabled && 'disabled',

  ]

    .filter(Boolean)

    .join(' ')

  return (

    <button

      className={classes}

      type="button"

      onClick={onClick}

      disabled={disabled}

      aria-current={active ? 'page' : undefined}

      aria-label={label}

      title={

        disabled

          ? `${label} — módulo em desenvolvimento`

          : label

      }

    >

      <span className="menu-icon">

        <Icon name={icon} />

      </span>

      <span className="menu-label">{label}</span>

      {active && (

        <span className="menu-active-indicator">

          <Icon name="chevron" />

        </span>

      )}

      {disabled && (

        <span className="menu-coming-soon">

          Em breve

        </span>

      )}

    </button>

  )

}

/* ========================================

   CONFIGURAÇÃO DOS MENUS

======================================== */

const menusPrincipais: MenuItemConfig[] = [

  {

    icon: 'home',

    label: 'Início',

    pagina: 'inicio',

  },

  {

    icon: 'users',

    label: 'Colaboradores',

    pagina: 'colaboradores',

  },

  {

    icon: 'hierarchy',

    label: 'Estrutura organizacional',

    pagina: 'estrutura',

  },

]

const menusDesempenho: MenuItemConfig[] = [

  {

    icon: 'star',

    label: 'Avaliações de Desempenho',

    pagina: 'avaliacoes-desempenho',

  },

  {

    icon: 'message',

    label: 'Feedbacks',

    pagina: 'feedback',

  },

  {

    icon: 'calendar',

    label: 'Reuniões 1:1',

    pagina: 'reunioes',

  },

  {

    icon: 'clipboard',

    label: 'Modelos de avaliação',

    pagina: 'modelos-avaliacao',

  },

  {

    icon: 'cycle',

    label: 'Ciclos de avaliação',

    pagina: 'ciclos-avaliacao',

  },

]

const menusAnalises: MenuItemConfig[] = [

  {

    icon: 'chart',

    label: 'Indicadores',

    pagina: 'indicadores',

  },

  {

    icon: 'report',

    label: 'Relatórios',

    pagina: 'relatorios',

  },

]

/* ========================================

   RENDERIZAÇÃO DOS MENUS

======================================== */

function MenuGroup({

  titulo,

  itens,

  paginaAtual,

  onNavigate,

  onClose,

}: {

  titulo: string

  itens: MenuItemConfig[]

  paginaAtual: Pagina

  onNavigate: (pagina: Pagina) => void

  onClose: () => void

}) {

  return (

    <>

      <span className="sidebar-section-title">

        {titulo}

      </span>

      {itens.map((item) => (

        <MenuItem

          key={item.label}

          icon={item.icon}

          label={item.label}

          active={

            item.pagina !== undefined &&

            paginaAtual === item.pagina

          }

          disabled={item.disabled}

          onClick={

            item.pagina

              ? () => {

                  onNavigate(item.pagina!)

                  onClose()

                }

              : undefined

          }

        />

      ))}

    </>

  )

}

/* ========================================

   SIDEBAR PRINCIPAL

======================================== */

function Sidebar({

  paginaAtual,

  onNavigate,

  isOpen,

  onClose,

}: SidebarProps) {

  return (

    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>

      <div className="sidebar-brand">

        {/* As dimensões e a visibilidade das logos são controladas pelo Sidebar.css. */}

      <div className="brand-row">

        <div className="brand-logo-lets">

          <img

            className="brand-lets"

            src={logoLets}

            alt="Logo Let's"

            loading="eager"

            decoding="async"

          />

        </div>

 

        <span className="brand-separator" aria-hidden="true" />

 

        <div className="brand-logo-manutencao">

          <img

            className="brand-manutencao"

            src={logoManutencao}

            alt="Logo Gestão da Manutenção"

            loading="eager"

            decoding="async"

          />

        </div>

      </div>

      <div className="sidebar-brand-text">

          <strong>Gestão da Manutenção</strong>

          <span>

            Pessoas · Desenvolvimento · Resultados

          </span>

        </div>

      </div>

      <nav

        className="sidebar-menu"

        aria-label="Menu principal"

      >

        <MenuGroup

          titulo="Menu principal"

          itens={menusPrincipais}

          paginaAtual={paginaAtual}

          onNavigate={onNavigate}

          onClose={onClose}

        />

        <MenuGroup

          titulo="Desempenho"

          itens={menusDesempenho}

          paginaAtual={paginaAtual}

          onNavigate={onNavigate}

          onClose={onClose}

        />

        <MenuGroup

          titulo="Análises"

          itens={menusAnalises}

          paginaAtual={paginaAtual}

          onNavigate={onNavigate}

          onClose={onClose}

        />

      </nav>

      <div className="sidebar-footer">

        <MenuItem

          icon="settings"

          label="Configurações"

          active={paginaAtual === 'configuracoes'}

          onClick={() => {

            onNavigate('configuracoes')

            onClose()

          }}

        />

        <div className="sidebar-footer-brand">

          <span className="footer-brand-line" />

          <p>

            <strong>Let's</strong>

            <span>Manutenção em boas mãos.</span>

          </p>

        </div>

      </div>

    </aside>

  )

}

export default Sidebar