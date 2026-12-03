import styles from '../styles.module.css'
import Icon from './Icon'

export type Tip = {
  id: string
  title: string
  categoryLabel: string
  description: string
  extra: string
  icon: string
  categories: string[]
}

type TipCardProps = {
  tip: Tip
  expanded: boolean
  onToggle: () => void
}

function TipCard({ tip, expanded, onToggle }: TipCardProps) {
  return (
    <article className={styles.tipCard}>
      <div className={styles.tipContent}>
        <header className={styles.tipHeader}>
          <span className={styles.tipIconBox}>
            <Icon name={tip.icon} className={styles.tipIcon} />
          </span>
          <div>
            <h2 className={styles.tipTitle}>{tip.title}</h2>
            <p className={styles.tipCategory}>{tip.categoryLabel}</p>
          </div>
        </header>

        <p className={styles.tipText}>{tip.description}</p>
        {expanded && <p className={styles.tipExtra}>{tip.extra}</p>}
      </div>

      <footer className={styles.tipFooter}>
        <button
          type="button"
          className={styles.tipButton}
          onClick={onToggle}
          aria-expanded={expanded}
        >
          {expanded ? 'Ver menos' : 'Ver más'}
        </button>
      </footer>
    </article>
  )
}

export default TipCard
