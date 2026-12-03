import { useState } from 'react'
import type { Dog } from '../action.module'
import styles from '../styles.module.css'
import Icon from './Icon'

type DogCardProps = {
  dog: Dog
  fallbackImage: string
  onAdopt: () => void
}

function DogCard({ dog, fallbackImage, onAdopt }: DogCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageSource =
    imageFailed || !dog.imageUrl ? fallbackImage : dog.imageUrl

  return (
    <article className={styles.dogCard}>
      <div>
        <div className={styles.dogMedia}>
          <img
            className={styles.dogImage}
            src={imageSource}
            alt={`${dog.name}, perrito en adopción`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
          <span className={styles.ageBadge}>{dog.age}</span>
        </div>

        <div className={styles.dogBody}>
          <header className={styles.dogHeader}>
            <h3 className={styles.dogName}>{dog.name}</h3>
            <span className={styles.dogSize}>{dog.size}</span>
          </header>
          <p className={styles.dogDescription}>{dog.description}</p>
          <p className={styles.dogShelter}>
            <Icon name="location_on" className={styles.dogShelterIcon} />
            {dog.shelterName}
          </p>
        </div>
      </div>

      <div className={styles.dogFooter}>
        <button type="button" className={styles.adoptButton} onClick={onAdopt}>
          Solicitar adopción
        </button>
      </div>
    </article>
  )
}

export default DogCard
