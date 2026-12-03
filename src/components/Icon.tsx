import styles from '../styles.module.css'

type IconProps = {
  name: string
  filled?: boolean
  className?: string
}

function Icon({ name, filled = false, className = '' }: IconProps) {
  return (
    <span
      className={`${styles.icon} ${filled ? styles.iconFilled : ''} ${className}`.trim()}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}

export default Icon
