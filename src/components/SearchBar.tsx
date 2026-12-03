import type { ChangeEvent, FormEvent } from 'react'
import styles from '../styles.module.css'
import Icon from './Icon'

type SearchBarProps = {
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  placeholder: string
  ariaLabel: string
  className?: string
}

function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  ariaLabel,
  className = '',
}: SearchBarProps) {
  return (
    <form
      className={`${styles.searchForm} ${className}`.trim()}
      role="search"
      onSubmit={onSubmit}
    >
      <Icon name="search" className={styles.searchIcon} />
      <input
        className={styles.searchInput}
        type="search"
        value={value}
        onChange={onChange}
        aria-label={ariaLabel}
        placeholder={placeholder}
      />
      <button type="submit" className={styles.searchButton} aria-label="Buscar">
        Buscar
      </button>
    </form>
  )
}

export default SearchBar
