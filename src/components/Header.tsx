import styles from '../styles.module.css'
import type { PageId } from '../action.module'
import Icon from './Icon'

const links: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Historia' },
  { id: 'adopt', label: 'Adoptar' },
  { id: 'tips', label: 'Tips y cuidados' },
  { id: 'shelters', label: 'Albergues' },
]

type HeaderProps = {
  currentPage: PageId
  onNavigate: (page: PageId) => void
}

function Header({ currentPage, onNavigate }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={`${styles.container} ${styles.headerInner}`}>
        <button
          type="button"
          className={styles.logo}
          onClick={() => onNavigate('home')}
          aria-label="Huellas Cálidas, ir al inicio"
        >
          <span className={styles.logoIcon}>
            <Icon name="pets" filled />
          </span>
          <span className={styles.logoText}>Huellas Cálidas</span>
        </button>

        <nav className={styles.nav} aria-label="Navegación principal">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              className={`${styles.navLink} ${
                currentPage === link.id ? styles.navLinkActive : ''
              }`.trim()}
              aria-current={currentPage === link.id ? 'page' : undefined}
              onClick={() => onNavigate(link.id)}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={`${styles.btnSecondary} ${styles.headerAdmin} ${
              currentPage === 'admin' ? styles.headerAdminActive : ''
            }`.trim()}
            onClick={() => onNavigate('admin')}
            aria-label="Acceso para administradores"
          >
            <Icon name="admin_panel_settings" />
            Admin
          </button>

          <button
            type="button"
            className={`${styles.btnPrimary} ${styles.headerCta}`}
            onClick={() => onNavigate('join')}
          >
            Únete
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
