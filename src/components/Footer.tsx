import styles from '../styles.module.css'
import type { PageId } from '../action.module'
import Icon from './Icon'

const links: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Inicio' },
  { id: 'adopt', label: 'Solicitud' },
  { id: 'seguimiento', label: 'Mi solicitud' },
  { id: 'tips', label: 'Tips y cuidados' },
  { id: 'shelters', label: 'Albergues' },
  { id: 'join', label: 'Únete' },
]

type FooterProps = {
  onNavigate: (page: PageId) => void
}

function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerInner}`}>
        <div className={styles.footerBrand}>
          <Icon name="pets" className={styles.footerIcon} />
          <span>Huellas Cálidas — Adopción canina responsable</span>
        </div>

        <div className={styles.footerLinks}>
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              className={styles.footerLink}
              onClick={() => onNavigate(link.id)}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default Footer
