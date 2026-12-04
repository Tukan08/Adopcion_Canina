import type { Dog } from './action.module'
import {
  dogSizeFilters,
  filterDogs,
  filterShelters,
  filterTips,
  useAppActions,
} from './action.module.js'
import styles from './styles.module.css'
import Header from './components/Header'
import Footer from './components/Footer'
import AdminPage from './components/AdminPage'
import SearchBar from './components/SearchBar'
import DogCard from './components/DogCard'
import TipCard from './components/TipCard'
import Icon from './components/Icon'
import { careTipCategories, careTipGroups, careTips } from './data/careTips'
import adopcionVideo from './assets/adopcion-video.mp4'
import adopcionVideoPoster from './assets/adopcion-video-poster.jpg'
import canelaImage from './assets/perro-canela.jpg'
import tobyImage from './assets/perro-toby.jpg'
import solImage from './assets/perro-sol.jpg'
import brunoImage from './assets/perro-bruno.jpg'

const dogImageFallbacks: Record<string, string> = {
  canela: canelaImage,
  toby: tobyImage,
  sol: solImage,
  bruno: brunoImage,
}

const adoptionStatusLabels: Record<string, string> = {
  pendiente: 'Pendiente de revisión',
  revisando: 'En revisión',
  aprobada: 'Aprobada',
  rechazada: 'No aprobada',
  cancelada: 'Cancelada',
  completada: 'Completada',
}

function formatAdoptionDate(value: string) {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
  }).format(new Date(value))
}

function getDogImage(dog: Dog) {
  return dog.imageUrl || dogImageFallbacks[dog.slug] || canelaImage
}

function getLookupNote(status: string) {
  if (status === 'aprobada') {
    return '¡Buenas noticias! El albergue aprobó tu solicitud. Contacta al albergue para coordinar la entrevista y la entrega presencial.'
  }

  if (status === 'completada') {
    return '¡Felicidades! La adopción se completó. Gracias por darle un hogar a este perrito.'
  }

  if (status === 'rechazada') {
    return 'El albergue no pudo aprobar esta solicitud. Puedes consultar otros perritos disponibles o comunicarte con el albergue para más información.'
  }

  if (status === 'cancelada') {
    return 'Esta solicitud fue cancelada. Si fue un error, comunícate con el albergue para recibir orientación.'
  }

  return 'El albergue está revisando tu solicitud. Te contactará usando el correo o teléfono que registraste.'
}

function App() {
  const actions = useAppActions()
  const {
    page,
    dogQuery,
    dogSizeFilter,
    dogs,
    dogsStatus,
    dogsError,
    selectedDogId,
    adoptionStep,
    adoptionResult,
    lookupStatus,
    lookupResult,
    lookupError,
    tipsQuery,
    tipFilter,
    expandedTip,
    shelterQuery,
    shelterFilters,
    selectedShelterId,
    formStatus,
    formError,
    shelters,
    sheltersStatus,
    userLocation,
    locationStatus,
    joinTab,
    rescuerStatus,
    rescuerError,
    shelterStatus,
    shelterError,
    draftCoords,
    geocodeQuery,
    geocodeStatus,
    geocodeLabel,
    mapRef,
    pickerMapRef,
    navigate,
    openJoin,
    openAdoptionForDog,
    selectAdoptionDog,
    continueAdoptionStep,
    backToAdopterStep,
    selectJoinTab,
    onDogQueryChange,
    selectDogSizeFilter,
    onTipsQueryChange,
    onShelterQueryChange,
    selectTipFilter,
    toggleTip,
    selectShelter,
    onShelterFilterChange,
    preventSubmit,
    locateUser,
    onGeocodeQueryChange,
    handleGeocode,
    handleRescuerSubmit,
    handleShelterSubmit,
    handleAdoptionSubmit,
    handleLookupSubmit,
    reloadShelters,
    reloadDogs,
  } = actions

  const visibleDogs = filterDogs(dogs, dogQuery, dogSizeFilter)
  const visibleTips = filterTips(careTips, tipsQuery, tipFilter)
  const activeTipCategory =
    careTipCategories.find((category) => category.id === tipFilter) ??
    careTipCategories[0]
  const visibleShelters = filterShelters(
    shelters,
    shelterQuery,
    shelterFilters,
  )
  const activeShelter =
    visibleShelters.find(
      (shelter) => shelter.id === selectedShelterId,
    ) ??
    visibleShelters[0] ??
    null
  const selectedDog =
    dogs.find((dog) => dog.id === selectedDogId) ?? null
  const visibleAdoptionDogs = filterDogs(dogs, '', dogSizeFilter)
  const activeShelterDogs = activeShelter
    ? dogs.filter((dog) => dog.shelterId === activeShelter.id)
    : []
  const shelterStates = Array.from(
    new Set(shelters.map((shelter) => shelter.state)),
  ).sort((a, b) => a.localeCompare(b, 'es'))
  const shelterCities = Array.from(
    new Set(shelters.map((shelter) => shelter.city)),
  ).sort((a, b) => a.localeCompare(b, 'es'))
  const shelterMunicipios = Array.from(
    new Set(shelters.map((shelter) => shelter.municipio)),
  ).sort((a, b) => a.localeCompare(b, 'es'))

  return (
    <div className={styles.page}>
      <Header currentPage={page} onNavigate={navigate} />

      <main
        className={`${styles.main} ${
          page === 'adopt' || page === 'join' || page === 'seguimiento'
            ? styles.mainNarrow
            : ''
        }`.trim()}
      >
        {page === 'home' && (
          <>
            <section className={styles.hero} aria-labelledby="hero-title">
              <div className={styles.heroMedia}>
                <video
                  className={styles.heroVideo}
                  src={adopcionVideo}
                  poster={adopcionVideoPoster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  preload="auto"
                  aria-label="Video de apoyo a la adopción: voluntarios y rescatistas acompañan a un perrito rescatado."
                />
                <div className={styles.heroVideoTop}>
                  <span className={styles.heroBadge}>Apoyo a la adopción</span>
                  <span className={styles.heroDuration}>00:12</span>
                </div>
              </div>

              <div className={styles.heroContent}>
                <div className={styles.heroText}>
                  <span className={styles.eyebrow}>Adopción y Rescate</span>
                  <h1 id="hero-title" className={styles.heroTitle}>
                    Invitación a adoptar o convertirte en rescatista
                  </h1>
                  <p className={styles.heroLead}>
                    Cada perro merece un hogar cálido. Da el primer paso
                    llenando tu solicitud de adopción o únete a nuestra red de
                    voluntarios y hogares temporales.
                  </p>
                </div>

                <div className={styles.heroActions}>
                  <button
                    type="button"
                    className={`${styles.btnPrimary} ${styles.heroPrimary}`}
                    onClick={() => navigate('adopt')}
                  >
                    <Icon name="pets" className={styles.heroPrimaryIcon} />
                    Ingresar
                  </button>
                  <button
                    type="button"
                    className={`${styles.btnSecondary} ${styles.heroSecondary}`}
                    onClick={() => navigate('shelters')}
                  >
                    Ver albergues
                  </button>
                </div>
              </div>
            </section>

            <section
              className={styles.dogsSection}
              aria-labelledby="dogs-title"
            >
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeading}>
                  <h2 id="dogs-title" className={styles.headlineLg}>
                    Buscador de animales en adopción
                  </h2>
                  <p className={styles.bodyMuted}>
                    Encuentra a tu próximo compañero por nombre, tamaño o
                    carácter.
                  </p>
                </div>

                <SearchBar
                  value={dogQuery}
                  onChange={onDogQueryChange}
                  onSubmit={preventSubmit}
                  placeholder="Buscar por nombre o carácter..."
                  ariaLabel="Buscar perritos en adopción"
                  className={styles.dogSearch}
                />
              </div>

              <div
                className={styles.dogSizeFilter}
                role="group"
                aria-label="Filtrar perros por tamaño"
              >
                <span className={styles.dogSizeFilterLabel}>Tamaño</span>
                <div className={styles.chips}>
                  {dogSizeFilters.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      className={`${styles.chip} ${
                        dogSizeFilter === filter.id ? styles.chipActive : ''
                      }`.trim()}
                      aria-pressed={dogSizeFilter === filter.id}
                      onClick={() => selectDogSizeFilter(filter.id)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {dogsStatus === 'loading' && (
                <div className={styles.dogsLoading} role="status">
                  <Icon name="pets" className={styles.dogsLoadingIcon} />
                  <p>Cargando perritos disponibles...</p>
                </div>
              )}

              {dogsStatus === 'error' && (
                <div className={styles.dogsError} role="alert">
                  <p>
                    No pudimos cargar los perritos disponibles
                    {dogsError ? `: ${dogsError}` : '.'}
                  </p>
                  <button
                    type="button"
                    className={styles.retryButton}
                    onClick={() => reloadDogs()}
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {dogsStatus === 'ready' && (
                <div className={styles.dogGrid}>
                  {visibleDogs.map((dog) => (
                    <DogCard
                      key={dog.id}
                      dog={dog}
                      fallbackImage={
                        dogImageFallbacks[dog.slug] ?? canelaImage
                      }
                      onAdopt={() => openAdoptionForDog(dog.id)}
                    />
                  ))}
                </div>
              )}

              {dogsStatus === 'ready' && visibleDogs.length === 0 && (
                <p className={styles.emptyState}>
                  No encontramos perritos con esa búsqueda. Prueba con otro
                  nombre, tamaño o carácter.
                </p>
              )}
            </section>
          </>
        )}

        {page === 'adopt' && (
          <>
            <div className={styles.pageIntro}>
              <span className={styles.eyebrow}>Formulario de Adopción</span>
              <h1 className={styles.displayTitle}>Llena tu Solicitud</h1>
              <p className={styles.pageLead}>
                Cuéntanos sobre ti y tu hogar, elige al perrito que quieres
                adoptar y guarda tu folio para dar seguimiento a tu solicitud.
              </p>
            </div>

            <div className={styles.formSteps} aria-label="Pasos de la solicitud">
              <div
                className={`${styles.formStep} ${
                  adoptionStep === 1 ? styles.formStepActive : styles.formStepDone
                }`.trim()}
                aria-current={adoptionStep === 1 ? 'step' : undefined}
              >
                <span className={styles.formStepNumber}>1</span>
                <div>
                  <p className={styles.formStepTitle}>Tus datos</p>
                  <p className={styles.formStepText}>Cuéntanos sobre tu hogar</p>
                </div>
              </div>
              <span className={styles.formStepLine} aria-hidden="true" />
              <div
                className={`${styles.formStep} ${
                  adoptionStep === 2 ? styles.formStepActive : ''
                }`.trim()}
                aria-current={adoptionStep === 2 ? 'step' : undefined}
              >
                <span className={styles.formStepNumber}>2</span>
                <div>
                  <p className={styles.formStepTitle}>Elige tu perrito</p>
                  <p className={styles.formStepText}>Confirma la solicitud</p>
                </div>
              </div>
            </div>

            <section className={styles.formCard} aria-label="Formulario de adopción">
              <form
                className={styles.adoptionForm}
                onSubmit={handleAdoptionSubmit}
                aria-busy={formStatus === 'submitting'}
              >
                <div
                  className={
                    adoptionStep === 1
                      ? styles.adoptionStepPanel
                      : styles.adoptionStepPanelHidden
                  }
                >
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Nombre</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="nombre"
                      required
                      placeholder="Ej. Sofía"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Apellido</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="apellido"
                      required
                      placeholder="Ej. Martínez"
                    />
                  </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Correo Electrónico</span>
                  <div className={styles.inputWrap}>
                    <Icon name="mail" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="email"
                      name="correo"
                      required
                      autoComplete="email"
                      placeholder="Ej. sofia@correo.com"
                    />
                  </div>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Teléfono</span>
                  <div className={styles.inputWrap}>
                    <Icon name="call" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="tel"
                      name="telefono"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="Ej. 55 1234 5678"
                    />
                  </div>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Ocupación</span>
                  <div className={styles.inputWrap}>
                    <Icon name="work" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="text"
                      name="ocupacion"
                      required
                      placeholder="Ej. Diseñadora gráfica"
                    />
                  </div>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Estado Civil</span>
                  <select
                    className={styles.select}
                    name="estado_civil"
                    required
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Selecciona una opción
                    </option>
                    <option value="soltero">Soltero / a</option>
                    <option value="casado">Casado / a</option>
                    <option value="union_libre">Unión libre</option>
                    <option value="otro">Otro</option>
                  </select>
                </label>

                <label className={`${styles.field} ${styles.fieldWide}`}>
                  <span className={styles.fieldLabel}>Salario Estimado</span>
                  <div className={styles.inputWrap}>
                    <Icon name="payments" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="text"
                      name="salario"
                      required
                      inputMode="numeric"
                      placeholder="Ej. $18,000 MXN mensuales"
                    />
                  </div>
                  <span className={styles.helper}>
                    Nos ayuda a confirmar que podrás cubrir alimentación y
                    cuidados veterinarios.
                  </span>
                </label>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>
                    ¿Tienes Espacio para Albergar un Canino?
                  </legend>
                  <div className={styles.radioGrid}>
                    <label className={styles.radioOption}>
                      <input
                        className={styles.radioInput}
                        type="radio"
                        name="espacio"
                        value="casa_patio"
                        required
                      />
                      <span className={styles.radioText}>Casa con patio</span>
                    </label>
                    <label className={styles.radioOption}>
                      <input
                        className={styles.radioInput}
                        type="radio"
                        name="espacio"
                        value="departamento"
                      />
                      <span className={styles.radioText}>
                        Departamento amplio
                      </span>
                    </label>
                    <label className={styles.radioOption}>
                      <input
                        className={styles.radioInput}
                        type="radio"
                        name="espacio"
                        value="sin_espacio"
                      />
                      <span className={styles.radioText}>Espacio limitado</span>
                    </label>
                  </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>¿Tienes Hijos?</legend>
                  <div className={`${styles.radioGrid} ${styles.radioGridTwo}`}>
                    <label className={styles.radioOption}>
                      <input
                        className={styles.radioInput}
                        type="radio"
                        name="hijos"
                        value="si"
                        required
                      />
                      <span className={styles.radioText}>
                        Sí, convivirían con el perro
                      </span>
                    </label>
                    <label className={styles.radioOption}>
                      <input
                        className={styles.radioInput}
                        type="radio"
                        name="hijos"
                        value="no"
                      />
                      <span className={styles.radioText}>No tengo hijos</span>
                    </label>
                  </div>
                </fieldset>
                </div>

                {adoptionStep === 2 && (
                  <div className={styles.adoptionStepPanel}>
                    <div className={styles.dogPickerHeader}>
                      <div>
                        <h2 className={styles.dogPickerTitle}>
                          Elige a tu nuevo compañero
                        </h2>
                        <p className={styles.bodyMuted}>
                          Solo mostramos perritos disponibles en albergues
                          aprobados. Puedes cambiar tu elección antes de enviar.
                        </p>
                      </div>
                      <button
                        type="button"
                        className={styles.linkButton}
                        onClick={backToAdopterStep}
                      >
                        <Icon name="edit" />
                        Editar mis datos
                      </button>
                    </div>

                    <div
                      className={styles.dogSizeFilter}
                      role="group"
                      aria-label="Filtrar perros por tamaño"
                    >
                      <span className={styles.dogSizeFilterLabel}>Tamaño</span>
                      <div className={styles.chips}>
                        {dogSizeFilters.map((filter) => (
                          <button
                            key={filter.id}
                            type="button"
                            className={`${styles.chip} ${
                              dogSizeFilter === filter.id
                                ? styles.chipActive
                                : ''
                            }`.trim()}
                            aria-pressed={dogSizeFilter === filter.id}
                            onClick={() => selectDogSizeFilter(filter.id)}
                          >
                            {filter.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {dogsStatus === 'loading' && (
                      <p className={styles.pickerMessage} role="status">
                        Cargando perritos disponibles...
                      </p>
                    )}

                    {dogsStatus === 'error' && (
                      <div className={styles.pickerMessage} role="alert">
                        <p>No pudimos cargar los perritos disponibles.</p>
                        <button
                          type="button"
                          className={styles.retryButton}
                          onClick={() => reloadDogs()}
                        >
                          Reintentar
                        </button>
                      </div>
                    )}

                    {dogsStatus === 'ready' && dogs.length === 0 && (
                      <p className={styles.pickerMessage}>
                        Por ahora no hay perritos disponibles. Vuelve pronto o
                        consulta los albergues para más información.
                      </p>
                    )}

                    {dogsStatus === 'ready' &&
                      dogs.length > 0 &&
                      visibleAdoptionDogs.length === 0 && (
                        <p className={styles.pickerMessage}>
                          No hay perros de este tamaño disponibles. Prueba con
                          otra opción.
                        </p>
                      )}

                    {dogsStatus === 'ready' &&
                      visibleAdoptionDogs.length > 0 && (
                      <div
                        className={styles.dogPickerGrid}
                        role="radiogroup"
                        aria-label="Perritos disponibles para adopción"
                      >
                        {visibleAdoptionDogs.map((dog) => {
                          const isSelected = dog.id === selectedDogId
                          return (
                            <button
                              key={dog.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              className={`${styles.dogPickerCard} ${
                                isSelected ? styles.dogPickerCardSelected : ''
                              }`.trim()}
                              onClick={() => selectAdoptionDog(dog.id)}
                            >
                              <img
                                className={styles.dogPickerImage}
                                src={getDogImage(dog)}
                                alt={`${dog.name}, perrito en adopción`}
                                loading="lazy"
                              />
                              <span className={styles.dogPickerBody}>
                                <span className={styles.dogPickerName}>
                                  {dog.name}
                                  {isSelected && (
                                    <Icon
                                      name="check_circle"
                                      className={styles.dogPickerCheck}
                                    />
                                  )}
                                </span>
                                <span className={styles.dogPickerMeta}>
                                  {dog.size} · {dog.age}
                                </span>
                                <span className={styles.dogPickerShelter}>
                                  {dog.shelterName}
                                </span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {selectedDog && (
                      <div className={styles.selectedDogNote}>
                        <Icon name="pets" />
                        <p>
                          Seleccionaste a <strong>{selectedDog.name}</strong> de{' '}
                          <strong>{selectedDog.shelterName}</strong>. Al enviar
                          tu solicitud recibirás un folio para consultar el
                          estado.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={
                      adoptionStep === 1
                        ? () => navigate('home')
                        : backToAdopterStep
                    }
                  >
                    {adoptionStep === 1 ? 'Volver al inicio' : 'Atrás'}
                  </button>
                  {adoptionStep === 1 ? (
                    <button
                      type="button"
                      className={styles.submitButton}
                      onClick={continueAdoptionStep}
                    >
                      Continuar
                      <Icon
                        name="arrow_forward"
                        className={styles.submitIcon}
                      />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className={styles.submitButton}
                      disabled={
                        formStatus === 'submitting' || !selectedDogId
                      }
                    >
                      <Icon
                        name={
                          formStatus === 'submitting'
                            ? 'hourglass_top'
                            : 'pets'
                        }
                        className={styles.submitIcon}
                      />
                      {formStatus === 'submitting'
                        ? 'Enviando...'
                        : 'Enviar solicitud'}
                    </button>
                  )}
                </div>
              </form>

              {formStatus === 'success' && (
                <div
                  id="adoption-success"
                  className={styles.successBanner}
                  role="status"
                >
                  <Icon name="check_circle" className={styles.successIcon} />
                  <div>
                    <p className={styles.successTitle}>
                      ¡Solicitud recibida con éxito!
                    </p>
                    {adoptionResult && (
                      <>
                        <p className={styles.successText}>
                          Tu solicitud para adoptar a{' '}
                          <strong>{adoptionResult.perro_nombre}</strong> fue
                          registrada con el albergue{' '}
                          <strong>{adoptionResult.albergue_nombre}</strong>.
                        </p>
                        <p className={styles.folioLine}>
                          Folio:{' '}
                          <strong className={styles.folioCode}>
                            {adoptionResult.folio}
                          </strong>
                        </p>
                      </>
                    )}
                    <p className={styles.successText}>
                      Guarda tu folio. El albergue revisará tu solicitud y podrás
                      consultar el estado en cualquier momento.
                    </p>
                    <button
                      type="button"
                      className={styles.successLink}
                      onClick={() => navigate('seguimiento')}
                    >
                      Consultar mi solicitud
                      <Icon name="arrow_forward" />
                    </button>
                  </div>
                </div>
              )}

              {formStatus === 'error' && (
                <div className={styles.errorBanner} role="alert">
                  <Icon name="error" className={styles.errorIcon} />
                  <div>
                    <p className={styles.errorTitle}>
                      No pudimos enviar tu solicitud
                    </p>
                    <p className={styles.errorText}>
                      {formError ||
                        'Revisa tu conexión e inténtalo de nuevo. Tus datos siguen en el formulario.'}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {page === 'seguimiento' && (
          <>
            <div className={styles.pageIntro}>
              <span className={styles.eyebrow}>Seguimiento de adopción</span>
              <h1 className={styles.displayTitle}>Consulta tu solicitud</h1>
              <p className={styles.pageLead}>
                Ingresa el correo con el que enviaste tu solicitud y el folio
                que recibiste para conocer su estado.
              </p>
            </div>

            <section className={styles.formCard} aria-label="Consultar solicitud">
              <form
                className={`${styles.adoptionForm} ${styles.lookupForm}`}
                onSubmit={handleLookupSubmit}
                aria-busy={lookupStatus === 'loading'}
              >
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Correo Electrónico</span>
                  <div className={styles.inputWrap}>
                    <Icon name="mail" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="email"
                      name="correo"
                      required
                      autoComplete="email"
                      placeholder="El correo de tu solicitud"
                    />
                  </div>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Folio</span>
                  <div className={styles.inputWrap}>
                    <Icon name="confirmation_number" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon} ${styles.folioInput}`}
                      type="text"
                      name="folio"
                      required
                      autoCapitalize="characters"
                      placeholder="Ej. HC-1A2B3C4D"
                    />
                  </div>
                </label>

                <div className={`${styles.formActions} ${styles.lookupActions}`}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => navigate('home')}
                  >
                    Volver al inicio
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={lookupStatus === 'loading'}
                  >
                    <Icon
                      name={
                        lookupStatus === 'loading'
                          ? 'hourglass_top'
                          : 'search'
                      }
                      className={styles.submitIcon}
                    />
                    {lookupStatus === 'loading'
                      ? 'Consultando...'
                      : 'Consultar estado'}
                  </button>
                </div>
              </form>

              {lookupStatus === 'empty' && (
                <div className={styles.lookupMessage} role="status">
                  <Icon name="search_off" />
                  <p>
                    No encontramos una solicitud con ese correo y folio.
                    Revisa que estén escritos exactamente como los recibiste.
                  </p>
                </div>
              )}

              {lookupStatus === 'error' && (
                <div className={styles.errorBanner} role="alert">
                  <Icon name="error" className={styles.errorIcon} />
                  <div>
                    <p className={styles.errorTitle}>
                      No pudimos consultar tu solicitud
                    </p>
                    <p className={styles.errorText}>
                      {lookupError ||
                        'Revisa tu conexión e inténtalo de nuevo.'}
                    </p>
                  </div>
                </div>
              )}

              {lookupStatus === 'success' && lookupResult && (
                <div id="lookup-result" className={styles.lookupResult}>
                  <div className={styles.lookupResultHeader}>
                    <div>
                      <p className={styles.eyebrow}>Solicitud encontrada</p>
                      <h2 className={styles.lookupDogName}>
                        {lookupResult.perro_nombre ??
                          'Solicitud sin perrito asignado'}
                      </h2>
                      <p className={styles.bodyMuted}>
                        {lookupResult.albergue_nombre ??
                          'El albergue revisará tu solicitud'}
                      </p>
                    </div>
                    <span
                      className={styles.lookupStatusBadge}
                      data-status={lookupResult.estado}
                    >
                      {adoptionStatusLabels[lookupResult.estado] ??
                        lookupResult.estado}
                    </span>
                  </div>

                  <dl className={styles.lookupGrid}>
                    <div>
                      <dt>Folio</dt>
                      <dd className={styles.folioCode}>
                        {lookupResult.folio}
                      </dd>
                    </div>
                    <div>
                      <dt>Solicitud enviada</dt>
                      <dd>{formatAdoptionDate(lookupResult.created_at)}</dd>
                    </div>
                    <div>
                      <dt>Última actualización</dt>
                      <dd>{formatAdoptionDate(lookupResult.updated_at)}</dd>
                    </div>
                  </dl>

                  <p className={styles.lookupNote}>
                    {getLookupNote(lookupResult.estado)}
                  </p>

                  <button
                    type="button"
                    className={styles.successLink}
                    onClick={() => navigate('adopt')}
                  >
                    Ver perritos en adopción
                    <Icon name="arrow_forward" />
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {page === 'admin' && <AdminPage actions={actions} />}

        {page === 'join' && (
          <>
            <div className={styles.pageIntro}>
              <span className={styles.eyebrow}>Únete a la red</span>
              <h1 className={styles.displayTitle}>Ayúdanos a cambiar vidas</h1>
              <p className={styles.pageLead}>
                Regístrate como rescatista o suma tu albergue a nuestro mapa de
                refugios reales en México.
              </p>
            </div>

            <div
              className={styles.joinTabs}
              role="tablist"
              aria-label="Tipo de registro"
            >
              <button
                type="button"
                role="tab"
                aria-selected={joinTab === 'rescuer'}
                className={`${styles.joinTab} ${
                  joinTab === 'rescuer' ? styles.joinTabActive : ''
                }`.trim()}
                onClick={() => selectJoinTab('rescuer')}
              >
                <Icon name="volunteer_activism" />
                Soy rescatista
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={joinTab === 'shelter'}
                className={`${styles.joinTab} ${
                  joinTab === 'shelter' ? styles.joinTabActive : ''
                }`.trim()}
                onClick={() => selectJoinTab('shelter')}
              >
                <Icon name="home_work" />
                Registrar albergue
              </button>
            </div>

            {joinTab === 'rescuer' && (
              <section
                className={styles.formCard}
                role="tabpanel"
                aria-label="Registro de rescatista"
              >
                <form
                  className={styles.adoptionForm}
                  onSubmit={handleRescuerSubmit}
                  aria-busy={rescuerStatus === 'submitting'}
                >
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Nombre</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="nombre"
                      required
                      autoComplete="given-name"
                      placeholder="Ej. Sofía"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Apellido</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="apellido"
                      required
                      autoComplete="family-name"
                      placeholder="Ej. Martínez"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      Correo Electrónico
                    </span>
                    <div className={styles.inputWrap}>
                      <Icon name="mail" className={styles.inputIcon} />
                      <input
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type="email"
                        name="correo"
                        required
                        autoComplete="email"
                        placeholder="Ej. sofia@correo.com"
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Teléfono</span>
                    <div className={styles.inputWrap}>
                      <Icon name="call" className={styles.inputIcon} />
                      <input
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type="tel"
                        name="telefono"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="Ej. 55 1234 5678"
                      />
                    </div>
                  </label>

                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>
                      Albergue al que te vinculas
                    </span>
                    <select
                      className={styles.select}
                      name="albergue_id"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Selecciona un albergue aprobado
                      </option>
                      {shelters.map((shelter) => (
                        <option key={shelter.id} value={shelter.id}>
                          {shelter.name} — {shelter.municipio}, {shelter.state}
                        </option>
                      ))}
                    </select>
                    {shelters.length === 0 && (
                      <span className={styles.geocodeError}>
                        Aún no hay albergues aprobados. Registra uno primero
                        para poder vincularte.
                      </span>
                    )}
                  </label>

                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>
                      ¿Cómo quieres apoyar?
                    </span>
                    <textarea
                      className={`${styles.input} ${styles.textarea}`}
                      name="mensaje"
                      rows={4}
                      placeholder="Cuéntanos tu experiencia, disponibilidad o el tipo de apoyo que puedes brindar."
                    />
                  </label>

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.backButton}
                      onClick={() => navigate('shelters')}
                    >
                      Ver albergues
                    </button>
                    <button
                      type="submit"
                      className={styles.submitButton}
                      disabled={
                        shelters.length === 0 ||
                        rescuerStatus === 'submitting'
                      }
                    >
                      <Icon
                        name={
                          rescuerStatus === 'submitting'
                            ? 'hourglass_top'
                            : 'volunteer_activism'
                        }
                        className={styles.submitIcon}
                      />
                      {rescuerStatus === 'submitting'
                        ? 'Enviando...'
                        : 'Enviar registro'}
                    </button>
                  </div>
                </form>

                {rescuerStatus === 'success' && (
                  <div
                    id="rescuer-success"
                    className={styles.successBanner}
                    role="status"
                  >
                    <Icon name="check_circle" className={styles.successIcon} />
                    <div>
                      <p className={styles.successTitle}>
                        ¡Registro enviado con éxito!
                      </p>
                      <p className={styles.successText}>
                        Tu solicitud quedó pendiente. El albergue y el equipo de
                        Huellas Cálidas la revisarán para vincular tu perfil.
                      </p>
                    </div>
                  </div>
                )}

                {rescuerStatus === 'error' && (
                  <div className={styles.errorBanner} role="alert">
                    <Icon name="error" className={styles.errorIcon} />
                    <div>
                      <p className={styles.errorTitle}>
                        No pudimos enviar tu registro
                      </p>
                      <p className={styles.errorText}>{rescuerError}</p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {joinTab === 'shelter' && (
              <section
                className={styles.formCard}
                role="tabpanel"
                aria-label="Registro de albergue"
              >
                <form
                  className={styles.adoptionForm}
                  onSubmit={handleShelterSubmit}
                  aria-busy={shelterStatus === 'submitting'}
                >
                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>
                      Nombre del albergue
                    </span>
                    <input
                      className={styles.input}
                      type="text"
                      name="nombre"
                      required
                      placeholder="Ej. Refugio Patitas Felices"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      Persona responsable
                    </span>
                    <input
                      className={styles.input}
                      type="text"
                      name="responsable"
                      required
                      placeholder="Ej. Ana López"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      Correo Electrónico
                    </span>
                    <div className={styles.inputWrap}>
                      <Icon name="mail" className={styles.inputIcon} />
                      <input
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type="email"
                        name="correo"
                        required
                        placeholder="Ej. contacto@albergue.org"
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Teléfono</span>
                    <div className={styles.inputWrap}>
                      <Icon name="call" className={styles.inputIcon} />
                      <input
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type="tel"
                        name="telefono"
                        required
                        inputMode="tel"
                        placeholder="Ej. 55 1234 5678"
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      Alcaldía / Municipio
                    </span>
                    <input
                      className={styles.input}
                      type="text"
                      name="municipio"
                      required
                      placeholder="Ej. Benito Juárez"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Ciudad</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="ciudad"
                      required
                      placeholder="Ej. Ciudad de México"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Estado</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="estado"
                      required
                      placeholder="Ej. CDMX"
                    />
                  </label>

                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>Dirección</span>
                    <div className={styles.inputWrap}>
                      <Icon name="location_on" className={styles.inputIcon} />
                      <input
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type="text"
                        name="direccion"
                        required
                        placeholder="Calle, número y colonia"
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Horario</span>
                    <input
                      className={styles.input}
                      type="text"
                      name="horario"
                      required
                      placeholder="Ej. Lun a Vie 09:00 - 17:00"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Costo</span>
                    <select
                      className={styles.select}
                      name="costo"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Selecciona una opción
                      </option>
                      <option value="sin_cuota">Sin cuota</option>
                      <option value="cuota_simbolica">Cuota simbólica</option>
                    </select>
                  </label>

                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>Descripción</span>
                    <textarea
                      className={`${styles.input} ${styles.textarea}`}
                      name="descripcion"
                      rows={4}
                      required
                      placeholder="Cuéntanos sobre el albergue, los animales que rescata y cómo se puede apoyar."
                    />
                  </label>

                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.fieldLabel}>
                      Ubicación en el mapa
                    </span>
                    <div className={styles.geocodeRow}>
                      <input
                        className={styles.input}
                        type="text"
                        value={geocodeQuery}
                        onChange={onGeocodeQueryChange}
                        placeholder="Buscar dirección o alcaldía"
                      />
                      <button
                        type="button"
                        className={styles.backButton}
                        onClick={handleGeocode}
                        disabled={geocodeStatus === 'loading'}
                      >
                        {geocodeStatus === 'loading'
                          ? 'Buscando...'
                          : 'Buscar'}
                      </button>
                    </div>

                    {geocodeStatus === 'empty' && (
                      <span className={styles.geocodeError}>
                        No encontramos esa dirección. Intenta con una más
                        específica o marca el punto manualmente.
                      </span>
                    )}
                    {geocodeStatus === 'error' && (
                      <span className={styles.geocodeError}>
                        No pudimos consultar el buscador. Marca la ubicación
                        directamente en el mapa.
                      </span>
                    )}
                    {geocodeStatus === 'ready' && geocodeLabel && (
                      <span className={styles.helper}>{geocodeLabel}</span>
                    )}

                    <div
                      ref={pickerMapRef}
                      className={styles.pickerMap}
                      aria-label="Mapa para marcar la ubicación del albergue"
                    />

                    <span className={styles.helper}>
                      Haz clic en el mapa o arrastra el marcador para ubicar el
                      albergue.
                      {draftCoords
                        ? ` Coordenadas: ${draftCoords.lat.toFixed(6)}, ${draftCoords.lng.toFixed(6)}.`
                        : ' Aún no has marcado la ubicación.'}
                    </span>
                  </div>

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.backButton}
                      onClick={() => navigate('shelters')}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className={styles.submitButton}
                      disabled={shelterStatus === 'submitting'}
                    >
                      <Icon
                        name={
                          shelterStatus === 'submitting'
                            ? 'hourglass_top'
                            : 'home_work'
                        }
                        className={styles.submitIcon}
                      />
                      {shelterStatus === 'submitting'
                        ? 'Enviando...'
                        : 'Enviar albergue'}
                    </button>
                  </div>
                </form>

                {shelterStatus === 'success' && (
                  <div
                    id="shelter-success"
                    className={styles.successBanner}
                    role="status"
                  >
                    <Icon name="check_circle" className={styles.successIcon} />
                    <div>
                      <p className={styles.successTitle}>
                        ¡Albergue enviado a revisión!
                      </p>
                      <p className={styles.successText}>
                        Aparecerá en el mapa cuando el equipo de Huellas Cálidas
                        verifique la información.
                      </p>
                    </div>
                  </div>
                )}

                {shelterStatus === 'error' && (
                  <div className={styles.errorBanner} role="alert">
                    <Icon name="error" className={styles.errorIcon} />
                    <div>
                      <p className={styles.errorTitle}>
                        No pudimos enviar el registro
                      </p>
                      <p className={styles.errorText}>{shelterError}</p>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {page === 'tips' && (
          <>
            <section className={styles.tipsHero}>
              <div className={styles.tipsTop}>
                <div className={styles.pageIntro}>
                  <span className={styles.eyebrow}>Tips y Cuidados</span>
                  <h1 className={styles.displayTitle}>
                    Guía de Cuidados por Tamaño y Raza
                  </h1>
                  <p className={styles.pageLead}>
                    Elige una categoría y descubre 15 consejos prácticos para
                    el día a día de tu perro.
                  </p>
                </div>
                <div className={styles.tipsMascot} aria-hidden="true">
                  <Icon
                    name="pets"
                    filled
                    className={styles.tipsMascotPaw}
                  />
                  <Icon
                    name="favorite"
                    filled
                    className={styles.tipsMascotHeart}
                  />
                </div>
              </div>

              <SearchBar
                value={tipsQuery}
                onChange={onTipsQueryChange}
                onSubmit={preventSubmit}
                placeholder="Buscar dentro de la categoría (ej. dental, paseo, calor...)"
                ariaLabel="Buscar un consejo"
                className={styles.tipsSearch}
              />

              <div className={styles.tipFilterGroups}>
                {careTipGroups.map((group) => (
                  <div className={styles.tipFilterGroup} key={group.id}>
                    <span className={styles.tipFilterLabel}>
                      {group.label}
                    </span>
                    <div
                      className={styles.chips}
                      role="group"
                      aria-label={`Filtrar tips ${group.label.toLowerCase()}`}
                    >
                      {group.categories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          className={`${styles.chip} ${
                            tipFilter === category.id
                              ? styles.chipActive
                              : ''
                          }`.trim()}
                          aria-pressed={tipFilter === category.id}
                          onClick={() => selectTipFilter(category.id)}
                        >
                          {category.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className={styles.tipsResultHeader}>
              <div className={styles.pageIntro}>
                <span className={styles.eyebrow}>
                  {activeTipCategory.group === 'tamano'
                    ? 'Cuidados por tamaño'
                    : 'Cuidados por raza'}
                </span>
                <h2 className={styles.headlineSm}>
                  {activeTipCategory.label}
                </h2>
                <p className={styles.pageLead}>
                  {activeTipCategory.intro}
                </p>
              </div>
              <span className={styles.tipsCount} aria-live="polite">
                {visibleTips.length} tips
              </span>
            </div>

            <section className={styles.tipsLayout}>
              <div className={styles.tipsGrid}>
                {visibleTips.map((tip) => (
                  <TipCard
                    key={tip.id}
                    tip={tip}
                    expanded={expandedTip === tip.id}
                    onToggle={() => toggleTip(tip.id)}
                  />
                ))}

                {visibleTips.length === 0 && (
                  <p className={`${styles.emptyState} ${styles.emptyWide}`}>
                    No encontramos consejos con esa búsqueda. Prueba con otra
                    palabra o categoría.
                  </p>
                )}
              </div>

              <aside className={styles.aside}>
                <div className={styles.asideHeading}>
                  <Icon
                    name="star"
                    filled
                    className={styles.asideHeadingIcon}
                  />
                  <h2 className={styles.headlineSm}>Consejos Destacados</h2>
                </div>

                <div className={styles.asideCard}>
                  <div>
                    <span className={styles.ruleBadge}>Regla 3-3-3</span>
                    <h3 className={styles.ruleTitle}>Adaptación inicial</h3>
                  </div>

                  <ul className={styles.ruleList}>
                    <li className={styles.ruleItem}>
                      <span className={styles.ruleTime}>3 días</span>
                      <span className={styles.ruleText}>
                        De descanso para bajar el estrés del traslado.
                      </span>
                    </li>
                    <li className={styles.ruleItem}>
                      <span className={styles.ruleTime}>3 semanas</span>
                      <span className={styles.ruleText}>
                        De exploración y aprendizaje de rutinas.
                      </span>
                    </li>
                    <li className={styles.ruleItem}>
                      <span className={styles.ruleTime}>3 meses</span>
                      <span className={styles.ruleText}>
                        De integración plena y confianza con su familia.
                      </span>
                    </li>
                  </ul>
                </div>
              </aside>
            </section>
          </>
        )}

        {page === 'shelters' && (
          <>
            <section className={styles.sheltersTop}>
              <div className={styles.pageIntro}>
                <span className={styles.eyebrow}>Albergues</span>
                <h1 className={styles.displayTitle}>
                  ¿Necesitas consultar albergues cercanos?
                </h1>
                <p className={styles.pageLead}>
                  Ubicaciones cercanas verificadas para visitar, adoptar o
                  colaborar.
                </p>
              </div>

              <SearchBar
                value={shelterQuery}
                onChange={onShelterQueryChange}
                onSubmit={preventSubmit}
                placeholder="Buscador de albergues..."
                ariaLabel="Buscador de albergues"
                className={styles.shelterSearch}
              />

              <div className={styles.shelterActions}>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={() => openJoin('shelter')}
                >
                  <Icon
                    name="add_location_alt"
                    className={styles.submitIcon}
                  />
                  Registrar albergue
                </button>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => openJoin('rescuer')}
                >
                  <Icon
                    name="volunteer_activism"
                    className={styles.submitIcon}
                  />
                  Quiero ser rescatista
                </button>
              </div>
            </section>

            <section className={styles.shelterLayout}>
              <div
                className={styles.shelterList}
                role="list"
                aria-label="Ubicaciones cercanas"
              >
                <h2 className={`${styles.headlineSm} ${styles.shelterListTitle}`}>
                  Albergues en el mapa
                </h2>

                {sheltersStatus === 'loading' && (
                  <p className={styles.emptyState}>Cargando albergues...</p>
                )}

                {sheltersStatus === 'error' && (
                  <div className={styles.emptyState}>
                    <p>
                      No pudimos cargar los albergues. Revisa tu conexión e
                      inténtalo de nuevo.
                    </p>
                    <button
                      type="button"
                      className={styles.backButton}
                      onClick={() => reloadShelters()}
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                {sheltersStatus === 'ready' &&
                  visibleShelters.map((shelter) => (
                    <button
                      key={shelter.id}
                      type="button"
                      className={`${styles.shelterItem} ${
                        activeShelter?.id === shelter.id
                          ? styles.shelterItemActive
                          : ''
                      }`.trim()}
                      onClick={() => selectShelter(shelter.id)}
                    >
                      <div className={styles.shelterRow}>
                        <span className={styles.shelterName}>
                          {shelter.name}
                        </span>
                        <span className={styles.shelterDistance}>
                          {shelter.distance}
                        </span>
                      </div>
                      <p className={styles.shelterSub}>
                        {shelter.municipio}, {shelter.state}
                      </p>
                    </button>
                  ))}

                {sheltersStatus === 'ready' &&
                  visibleShelters.length === 0 && (
                    <p className={styles.emptyState}>
                      No hay albergues que coincidan con la búsqueda o los
                      filtros.
                    </p>
                  )}
              </div>

              <div className={styles.mapPanel}>
                <div className={styles.mapHeader}>
                  <div className={styles.mapTitleWrap}>
                    <Icon name="location_on" className={styles.mapIcon} />
                    <span className={styles.mapTitle}>
                      Mapa de albergues reales
                    </span>
                  </div>
                  <div className={styles.mapTools}>
                    <button
                      type="button"
                      className={styles.mapLocate}
                      onClick={locateUser}
                      disabled={locationStatus === 'loading'}
                    >
                      <Icon
                        name="my_location"
                        className={styles.mapLocateIcon}
                      />
                      {locationStatus === 'loading'
                        ? 'Ubicando...'
                        : 'Mi ubicación'}
                    </button>
                  </div>
                </div>

                <div className={styles.mapArea}>
                  <div
                    ref={mapRef}
                    className={styles.mapCanvas}
                    aria-label="Mapa interactivo de albergues"
                  />
                  {sheltersStatus === 'loading' && (
                    <div className={styles.mapOverlay}>Cargando mapa...</div>
                  )}
                  {sheltersStatus === 'error' && (
                    <div className={styles.mapOverlay}>
                      No se pudo cargar el mapa.
                    </div>
                  )}
                </div>

                {locationStatus === 'ready' && (
                  <p className={styles.mapStatus}>
                    Distancias calculadas desde tu ubicación.
                  </p>
                )}
                {locationStatus === 'error' && (
                  <p className={styles.geocodeError}>
                    No pudimos obtener tu ubicación. Puedes explorar el mapa
                    manualmente.
                  </p>
                )}
              </div>

              <div className={styles.shelterSide}>
                <article className={styles.detailsCard}>
                  {activeShelter ? (
                    <>
                      <header className={styles.detailsHeader}>
                        <div>
                          <h2 className={styles.detailTitle}>
                            {activeShelter.name}
                          </h2>
                          <p className={styles.detailSub}>
                            {activeShelter.municipio}, {activeShelter.state}
                          </p>
                        </div>
                      </header>

                      <dl className={styles.detailsList}>
                        <div className={styles.detailRow}>
                          <dt className={styles.detailTerm}>
                            <Icon
                              name="distance"
                              className={styles.detailTermIcon}
                            />
                            <span>Distancia</span>
                          </dt>
                          <dd className={styles.detailValue}>
                            {activeShelter.distance}
                          </dd>
                        </div>

                        <div className={styles.detailRow}>
                          <dt className={styles.detailTerm}>
                            <Icon
                              name="schedule"
                              className={styles.detailTermIcon}
                            />
                            <span>Horario</span>
                          </dt>
                          <dd className={styles.detailValue}>
                            {activeShelter.hours}
                          </dd>
                        </div>

                        <div className={styles.detailRow}>
                          <dt className={styles.detailTerm}>
                            <Icon
                              name="location_on"
                              className={styles.detailTermIcon}
                            />
                            <span>Ubicación</span>
                          </dt>
                          <dd className={styles.detailValue}>
                            {activeShelter.address}
                            {activeShelter.approximate && (
                              <span className={styles.detailNote}>
                                Ubicación aproximada
                              </span>
                            )}
                          </dd>
                        </div>

                        {activeShelter.phone && (
                          <div className={styles.detailRow}>
                            <dt className={styles.detailTerm}>
                              <Icon
                                name="call"
                                className={styles.detailTermIcon}
                              />
                              <span>Teléfono</span>
                            </dt>
                            <dd className={styles.detailValue}>
                              {activeShelter.phone}
                            </dd>
                          </div>
                        )}

                        {activeShelter.email && (
                          <div className={styles.detailRow}>
                            <dt className={styles.detailTerm}>
                              <Icon
                                name="mail"
                                className={styles.detailTermIcon}
                              />
                              <span>Correo</span>
                            </dt>
                            <dd className={styles.detailValue}>
                              <a
                                className={styles.detailLink}
                                href={`mailto:${activeShelter.email}`}
                              >
                                {activeShelter.email}
                              </a>
                            </dd>
                          </div>
                        )}

                        <div className={styles.detailRow}>
                          <dt className={styles.detailTerm}>
                            <Icon
                              name="payments"
                              className={styles.detailTermIcon}
                            />
                            <span>Costo</span>
                          </dt>
                          <dd className={styles.detailValue}>
                            {activeShelter.cost === 'sin_cuota'
                              ? 'Sin cuota'
                              : 'Cuota simbólica'}
                          </dd>
                        </div>
                      </dl>

                      {activeShelter.description && (
                        <p className={styles.detailDescription}>
                          {activeShelter.description}
                        </p>
                      )}

                      {dogsStatus === 'loading' && (
                        <p className={styles.shelterDogsEmpty}>
                          Cargando perritos de este albergue...
                        </p>
                      )}

                      {dogsStatus === 'ready' &&
                        activeShelterDogs.length > 0 && (
                          <div className={styles.shelterDogs}>
                            <h3 className={styles.shelterDogsTitle}>
                              Perritos en adopción
                            </h3>
                            <div className={styles.shelterDogsList}>
                              {activeShelterDogs.map((dog) => (
                                <div
                                  key={dog.id}
                                  className={styles.shelterDogRow}
                                >
                                  <img
                                    className={styles.shelterDogImage}
                                    src={getDogImage(dog)}
                                    alt={`${dog.name}, perrito en adopción`}
                                    loading="lazy"
                                  />
                                  <div className={styles.shelterDogInfo}>
                                    <p className={styles.shelterDogName}>
                                      {dog.name}
                                    </p>
                                    <p className={styles.shelterDogMeta}>
                                      {dog.size} · {dog.age}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    className={styles.shelterDogButton}
                                    onClick={() =>
                                      openAdoptionForDog(dog.id)
                                    }
                                  >
                                    Adoptar
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {dogsStatus === 'ready' &&
                        activeShelterDogs.length === 0 && (
                          <p className={styles.shelterDogsEmpty}>
                            Este albergue no tiene perritos disponibles por
                            ahora. Contáctalo para conocer otros casos.
                          </p>
                        )}

                      <div className={styles.detailActions}>
                        {activeShelter.lat !== null &&
                          activeShelter.lng !== null && (
                            <a
                              className={styles.btnPrimary}
                              href={`https://www.openstreetmap.org/directions?from=&to=${activeShelter.lat}%2C${activeShelter.lng}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Icon name="directions" />
                              Cómo llegar
                            </a>
                          )}
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => navigate('adopt')}
                        >
                          <Icon name="pets" />
                          Solicitar adopción
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className={styles.emptyState}>
                      Selecciona otro albergue o limpia los filtros para ver
                      sus detalles.
                    </p>
                  )}
                </article>

                <section className={styles.filtersCard}>
                  <div className={styles.filtersHeader}>
                    <Icon name="tune" className={styles.filtersHeaderIcon} />
                    <h2 className={styles.headlineSm}>Filtros</h2>
                  </div>

                  <div className={styles.filtersGrid}>
                    <div className={styles.filterColumn}>
                      <label className={styles.filterField}>
                        <span className={styles.filterLabel}>
                          Alcaldía / Municipio
                        </span>
                        <select
                          className={styles.filterSelect}
                          name="municipio"
                          value={shelterFilters.municipio}
                          onChange={onShelterFilterChange}
                        >
                          <option value="todos">Todos</option>
                          {shelterMunicipios.map((municipio) => (
                            <option key={municipio} value={municipio}>
                              {municipio}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className={styles.filterField}>
                        <span className={styles.filterLabel}>Estado</span>
                        <select
                          className={styles.filterSelect}
                          name="state"
                          value={shelterFilters.state}
                          onChange={onShelterFilterChange}
                        >
                          <option value="todos">Todos</option>
                          {shelterStates.map((state) => (
                            <option key={state} value={state}>
                              {state}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className={styles.filterField}>
                        <span className={styles.filterLabel}>Ciudad</span>
                        <select
                          className={styles.filterSelect}
                          name="city"
                          value={shelterFilters.city}
                          onChange={onShelterFilterChange}
                        >
                          <option value="todas">Todas</option>
                          {shelterCities.map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className={styles.filterColumn}>
                      <label className={styles.filterField}>
                        <span className={styles.filterLabel}>Costos</span>
                        <select
                          className={styles.filterSelect}
                          name="cost"
                          value={shelterFilters.cost}
                          onChange={onShelterFilterChange}
                        >
                          <option value="todos">Todos</option>
                          <option value="sin_cuota">Sin cuota</option>
                          <option value="cuota_simbolica">
                            Cuota simbólica
                          </option>
                        </select>
                      </label>

                      <label className={styles.filterField}>
                        <span className={styles.filterLabel}>Distancia</span>
                        <select
                          className={styles.filterSelect}
                          name="distance"
                          value={shelterFilters.distance}
                          onChange={onShelterFilterChange}
                          disabled={!userLocation}
                        >
                          <option value="todas">Todas</option>
                          <option value="15">&lt; 15 km</option>
                          <option value="30">&lt; 30 km</option>
                          <option value="50">&lt; 50 km</option>
                          <option value="100">&lt; 100 km</option>
                        </select>
                        {!userLocation && (
                          <span className={styles.filterHint}>
                            Activa “Mi ubicación” en el mapa para filtrar por
                            distancia.
                          </span>
                        )}
                      </label>
                    </div>
                  </div>
                </section>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  )
}

export default App
