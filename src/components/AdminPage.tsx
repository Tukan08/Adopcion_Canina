import type { AdminEntityStatus, AppActions, Dog } from '../action.module'
import styles from '../styles.module.css'
import Icon from './Icon'
import canelaImage from '../assets/perro-canela.jpg'
import tobyImage from '../assets/perro-toby.jpg'
import solImage from '../assets/perro-sol.jpg'
import brunoImage from '../assets/perro-bruno.jpg'

const dogImageFallbacks: Record<string, string> = {
  canela: canelaImage,
  toby: tobyImage,
  sol: solImage,
  bruno: brunoImage,
}

const adoptionStatusLabels: Record<string, string> = {
  pendiente: 'Pendiente',
  revisando: 'En revisión',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  completada: 'Completada',
}

const dogStatusLabels: Record<string, string> = {
  disponible: 'Disponible',
  en_proceso: 'En proceso',
  adoptado: 'Adoptado',
}

const entityStatusLabels: Record<string, string> = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
}

const spaceLabels: Record<string, string> = {
  casa_patio: 'Casa con patio',
  departamento: 'Departamento',
  sin_espacio: 'Sin espacio exterior',
}

const civilStatusLabels: Record<string, string> = {
  soltero: 'Soltero(a)',
  casado: 'Casado(a)',
  union_libre: 'Unión libre',
  otro: 'Otro',
}

const dogSizeLabels: Record<string, string> = {
  pequeno: 'Pequeño',
  mediano: 'Mediano',
  grande: 'Grande',
}

const adminTabs = [
  { id: 'solicitudes', label: 'Solicitudes', icon: 'fact_check' },
  { id: 'perros', label: 'Perritos', icon: 'pets' },
  { id: 'rescatistas', label: 'Rescatistas', icon: 'volunteer_activism' },
  { id: 'albergues', label: 'Albergues', icon: 'home_work' },
  { id: 'cuenta', label: 'Mi cuenta', icon: 'manage_accounts' },
] as const

function formatAdminDate(value: string) {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function getAdminDogImage(dog: { imagen_url: string | null; slug: string }) {
  return dog.imagen_url || dogImageFallbacks[dog.slug] || canelaImage
}

type AdminPageProps = {
  actions: AppActions
}

function AdminPage({ actions }: AdminPageProps) {
  const {
    adminStatus,
    adminProfile,
    adminError,
    adminView,
    adminSolicitudes,
    adminDogs,
    adminRescatistas,
    adminAlbergues,
    adminDataStatus,
    adminDataError,
    adminActionId,
    adminNotice,
    adminLoginStatus,
    adminLoginError,
    adminFormStatus,
    adminFormError,
    adminPasswordStatus,
    adminPasswordError,
    adminSolicitudFilter,
    handleAdminLogin,
    handleAdminLogout,
    handleAdminPasswordSubmit,
    handleAdminCreateDog,
    handleAdminSolicitudStatus,
    handleAdminAssignDog,
    handleAdminDogStatus,
    handleAdminRescatistaStatus,
    handleAdminShelterStatus,
    selectAdminView,
    onAdminSolicitudFilterChange,
    reloadAdminData,
  } = actions

  const filteredSolicitudes = adminSolicitudes.filter(
    (solicitud) =>
      adminSolicitudFilter === 'todas' ||
      solicitud.estado === adminSolicitudFilter,
  )
  const pendingSolicitudes = adminSolicitudes.filter(
    (solicitud) =>
      solicitud.estado === 'pendiente' || solicitud.estado === 'revisando',
  ).length
  const availableDogs = adminDogs.filter((dog) => dog.estado === 'disponible')
  const approvedShelters = adminAlbergues.filter(
    (shelter) => shelter.estado_registro === 'aprobado',
  )
  const pendingRescatistas = adminRescatistas.filter(
    (rescatista) => rescatista.estado === 'pendiente',
  ).length
  const pendingShelters = adminAlbergues.filter(
    (shelter) => shelter.estado_registro === 'pendiente',
  ).length
  const hasAdminData =
    adminDataStatus === 'ready' || adminSolicitudes.length > 0

  return (
    <div className={styles.adminPage}>
      {adminStatus !== 'ready' && (
        <>
          <div className={styles.pageIntro}>
            <span className={styles.eyebrow}>Administración</span>
            <h1 className={styles.displayTitle}>Panel de administración</h1>
            <p className={styles.pageLead}>
              Accede con una cuenta autorizada para gestionar adopciones,
              perritos, rescatistas y albergues.
            </p>
          </div>

          {adminStatus === 'checking' && (
            <div className={styles.adminAuthCard} role="status">
              <span className={styles.adminAuthIcon}>
                <Icon name="progress_activity" className={styles.spin} />
              </span>
              <h2>Validando tu acceso</h2>
              <p>Estamos revisando tu sesión de administrador.</p>
            </div>
          )}

          {adminStatus === 'anonymous' && (
            <div className={styles.adminAuthCard}>
              <span className={styles.adminAuthIcon}>
                <Icon name="admin_panel_settings" />
              </span>
              <h2>Acceso para administradores</h2>
              <p>
                Ingresa con el correo y la contraseña de una cuenta autorizada.
              </p>

              {adminLoginError && (
                <div className={styles.adminInlineError} role="alert">
                  <Icon name="error" />
                  <span>{adminLoginError}</span>
                </div>
              )}

              <form
                className={styles.adminLoginForm}
                onSubmit={handleAdminLogin}
                aria-busy={adminLoginStatus === 'submitting'}
              >
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Correo electrónico</span>
                  <div className={styles.inputWrap}>
                    <Icon name="mail" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="email"
                      name="correo"
                      required
                      autoComplete="email"
                      placeholder="admin@correo.com"
                    />
                  </div>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Contraseña</span>
                  <div className={styles.inputWrap}>
                    <Icon name="lock" className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${styles.inputWithIcon}`}
                      type="password"
                      name="password"
                      required
                      autoComplete="current-password"
                      placeholder="Tu contraseña"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  className={`${styles.submitButton} ${styles.adminLoginButton}`}
                  disabled={adminLoginStatus === 'submitting'}
                >
                  <Icon
                    name={
                      adminLoginStatus === 'submitting'
                        ? 'hourglass_top'
                        : 'login'
                    }
                    className={styles.submitIcon}
                  />
                  {adminLoginStatus === 'submitting'
                    ? 'Ingresando...'
                    : 'Entrar al panel'}
                </button>
              </form>

              <p className={styles.adminAuthHint}>
                Si necesitas acceso, solicítalo al equipo de Huellas Cálidas.
              </p>
            </div>
          )}

          {adminStatus === 'unauthorized' && (
            <div className={styles.adminAuthCard}>
              <span className={styles.adminAuthIcon}>
                <Icon name="shield_lock" />
              </span>
              <h2>Esta cuenta no tiene permisos</h2>
              <p>
                La sesión inició correctamente, pero el correo no está
                registrado como administrador. Cierra sesión e inténtalo con
                otra cuenta.
              </p>
              <button
                type="button"
                className={styles.submitButton}
                onClick={handleAdminLogout}
              >
                <Icon name="logout" className={styles.submitIcon} />
                Cerrar sesión
              </button>
            </div>
          )}

          {adminStatus === 'error' && (
            <div className={styles.adminAuthCard}>
              <span className={styles.adminAuthIcon}>
                <Icon name="error" />
              </span>
              <h2>No pudimos validar tu acceso</h2>
              <p>{adminError}</p>
              <div className={styles.adminAuthActions}>
                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={() => window.location.reload()}
                >
                  Reintentar
                </button>
                <button
                  type="button"
                  className={styles.backButton}
                  onClick={handleAdminLogout}
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {adminStatus === 'ready' && (
        <>
          <div className={styles.adminHero}>
            <div>
              <span className={styles.eyebrow}>Panel de administración</span>
              <h1 className={styles.displayTitle}>
                Hola, {adminProfile?.nombre ?? 'administrador'}
              </h1>
              <p className={styles.pageLead}>
                Da seguimiento a las solicitudes y mantén actualizada la
                información de la red de adopción.
              </p>
            </div>

            <div className={styles.adminHeroActions}>
              <span className={styles.adminRoleBadge}>
                {adminProfile?.rol === 'superadmin'
                  ? 'Superadministrador'
                  : 'Administrador'}
              </span>
              <button
                type="button"
                className={styles.backButton}
                onClick={() => reloadAdminData()}
                disabled={adminDataStatus === 'loading'}
              >
                <Icon name="refresh" className={styles.submitIcon} />
                Actualizar
              </button>
              <button
                type="button"
                className={styles.backButton}
                onClick={handleAdminLogout}
              >
                <Icon name="logout" className={styles.submitIcon} />
                Cerrar sesión
              </button>
            </div>
          </div>

          <div className={styles.adminStats}>
            <article className={styles.adminStatCard}>
              <Icon name="fact_check" />
              <div>
                <strong>{pendingSolicitudes}</strong>
                <span>Solicitudes por atender</span>
              </div>
            </article>
            <article className={styles.adminStatCard}>
              <Icon name="pets" />
              <div>
                <strong>{availableDogs.length}</strong>
                <span>Perritos disponibles</span>
              </div>
            </article>
            <article className={styles.adminStatCard}>
              <Icon name="volunteer_activism" />
              <div>
                <strong>{pendingRescatistas}</strong>
                <span>Rescatistas por confirmar</span>
              </div>
            </article>
            <article className={styles.adminStatCard}>
              <Icon name="home_work" />
              <div>
                <strong>{pendingShelters}</strong>
                <span>Albergues por confirmar</span>
              </div>
            </article>
          </div>

          <div
            className={styles.adminTabs}
            role="tablist"
            aria-label="Secciones del panel"
          >
            {adminTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={adminView === tab.id}
                className={`${styles.adminTab} ${
                  adminView === tab.id ? styles.adminTabActive : ''
                }`.trim()}
                onClick={() => selectAdminView(tab.id)}
              >
                <Icon name={tab.icon} />
                {tab.label}
                {tab.id === 'solicitudes' && pendingSolicitudes > 0 && (
                  <span className={styles.adminTabCount}>
                    {pendingSolicitudes}
                  </span>
                )}
                {tab.id === 'rescatistas' && pendingRescatistas > 0 && (
                  <span className={styles.adminTabCount}>
                    {pendingRescatistas}
                  </span>
                )}
                {tab.id === 'albergues' && pendingShelters > 0 && (
                  <span className={styles.adminTabCount}>
                    {pendingShelters}
                  </span>
                )}
              </button>
            ))}
          </div>

          {adminNotice && (
            <div className={styles.adminNotice} role="status">
              <Icon name="check_circle" />
              <span>{adminNotice}</span>
            </div>
          )}

          {adminDataError && (
            <div className={styles.adminInlineError} role="alert">
              <Icon name="error" />
              <span>{adminDataError}</span>
            </div>
          )}

          {adminDataStatus === 'loading' && adminSolicitudes.length === 0 && (
            <div className={styles.adminLoading} role="status">
              <Icon name="progress_activity" className={styles.spin} />
              <p>Cargando información del panel...</p>
            </div>
          )}

          {adminDataStatus === 'loading' && adminSolicitudes.length > 0 && (
            <p className={styles.adminUpdating}>Actualizando información...</p>
          )}

          {adminDataStatus === 'error' && adminSolicitudes.length === 0 && (
            <div className={styles.adminLoading} role="alert">
              <Icon name="cloud_off" />
              <p>{adminDataError}</p>
              <button
                type="button"
                className={styles.retryButton}
                onClick={() => reloadAdminData()}
              >
                Reintentar
              </button>
            </div>
          )}

          {hasAdminData && adminView === 'solicitudes' && (
            <section className={styles.adminSection}>
              <div className={styles.adminSectionHeader}>
                <div>
                  <h2>Solicitudes de adopción</h2>
                  <p>
                    {filteredSolicitudes.length} de {adminSolicitudes.length}{' '}
                    solicitudes
                  </p>
                </div>
                <label className={styles.adminFilter}>
                  <span>Filtrar por estado</span>
                  <select
                    className={styles.filterSelect}
                    value={adminSolicitudFilter}
                    onChange={onAdminSolicitudFilterChange}
                  >
                    <option value="todas">Todas</option>
                    {Object.entries(adoptionStatusLabels).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              </div>

              {filteredSolicitudes.length === 0 && (
                <p className={styles.emptyState}>
                  No hay solicitudes con ese estado.
                </p>
              )}

              <div className={styles.adminCards}>
                {filteredSolicitudes.map((solicitud) => (
                  <article key={solicitud.id} className={styles.adminCard}>
                    <div className={styles.adminCardTop}>
                      <div className={styles.adminCardBadges}>
                        <span className={styles.adminFolio}>
                          {solicitud.folio}
                        </span>
                        <span
                          className={styles.adminStatus}
                          data-status={solicitud.estado}
                        >
                          {adoptionStatusLabels[solicitud.estado] ??
                            solicitud.estado}
                        </span>
                      </div>
                      <span className={styles.adminDate}>
                        {formatAdminDate(solicitud.created_at)}
                      </span>
                    </div>

                    <div className={styles.adminApplicant}>
                      <div>
                        <h3>
                          {solicitud.nombre} {solicitud.apellido}
                        </h3>
                        <p>
                          <Icon name="mail" />
                          {solicitud.correo}
                        </p>
                        <p>
                          <Icon name="call" />
                          {solicitud.telefono}
                        </p>
                      </div>
                      <div className={styles.adminMeta}>
                        <p>
                          <strong>Perrito:</strong>{' '}
                          {solicitud.perro_nombre ?? 'Sin asignar'}
                        </p>
                        <p>
                          <strong>Albergue:</strong>{' '}
                          {solicitud.albergue_nombre ?? 'Sin asignar'}
                        </p>
                        <p>
                          <strong>Vivienda:</strong>{' '}
                          {spaceLabels[solicitud.espacio] ?? solicitud.espacio}
                        </p>
                      </div>
                    </div>

                    <details className={styles.adminDetails}>
                      <summary>Ver datos completos</summary>
                      <dl className={styles.adminDetailsGrid}>
                        <div>
                          <dt>Ocupación</dt>
                          <dd>{solicitud.ocupacion}</dd>
                        </div>
                        <div>
                          <dt>Estado civil</dt>
                          <dd>
                            {civilStatusLabels[solicitud.estado_civil] ??
                              solicitud.estado_civil}
                          </dd>
                        </div>
                        <div>
                          <dt>Ingreso estimado</dt>
                          <dd>{solicitud.salario_estimado}</dd>
                        </div>
                        <div>
                          <dt>¿Hay niños en casa?</dt>
                          <dd>{solicitud.hijos === 'si' ? 'Sí' : 'No'}</dd>
                        </div>
                        <div>
                          <dt>Última actualización</dt>
                          <dd>{formatAdminDate(solicitud.updated_at)}</dd>
                        </div>
                        <div>
                          <dt>ID de solicitud</dt>
                          <dd className={styles.adminUuid}>{solicitud.id}</dd>
                        </div>
                      </dl>
                      {solicitud.notas && (
                        <p className={styles.adminNotes}>
                          <strong>Notas:</strong> {solicitud.notas}
                        </p>
                      )}
                    </details>

                    {!solicitud.perro_id && (
                      <label className={styles.adminAssign}>
                        <span>Asignar un perrito disponible</span>
                        <select
                          value=""
                          onChange={(event) =>
                            handleAdminAssignDog(
                              solicitud.id,
                              event.target.value,
                            )
                          }
                          disabled={
                            availableDogs.length === 0 || adminActionId !== null
                          }
                        >
                          <option value="">
                            {availableDogs.length === 0
                              ? 'No hay perritos disponibles'
                              : 'Selecciona un perrito...'}
                          </option>
                          {availableDogs.map((dog) => (
                            <option key={dog.id} value={dog.id}>
                              {dog.nombre}
                              {dog.albergue_nombre
                                ? ` — ${dog.albergue_nombre}`
                                : ''}
                            </option>
                          ))}
                        </select>
                        <p className={styles.adminAssignHint}>
                          Asigna un perrito para poder aprobar o completar la
                          solicitud.
                        </p>
                      </label>
                    )}

                    <div className={styles.adminCardActions}>
                      {(solicitud.estado === 'pendiente' ||
                        solicitud.estado === 'revisando') && (
                        <>
                          {solicitud.estado === 'pendiente' && (
                            <button
                              type="button"
                              className={styles.adminActionSecondary}
                              onClick={() =>
                                handleAdminSolicitudStatus(
                                  solicitud.id,
                                  'revisando',
                                )
                              }
                              disabled={adminActionId !== null}
                            >
                              Poner en revisión
                            </button>
                          )}
                          <button
                            type="button"
                            className={styles.adminActionApprove}
                            onClick={() =>
                              handleAdminSolicitudStatus(
                                solicitud.id,
                                'aprobada',
                              )
                            }
                            disabled={
                              adminActionId !== null || !solicitud.perro_id
                            }
                          >
                            <Icon name="check" />
                            Aprobar
                          </button>
                          <button
                            type="button"
                            className={styles.adminActionDanger}
                            onClick={() =>
                              handleAdminSolicitudStatus(
                                solicitud.id,
                                'rechazada',
                              )
                            }
                            disabled={adminActionId !== null}
                          >
                            Rechazar
                          </button>
                          <button
                            type="button"
                            className={styles.adminActionSecondary}
                            onClick={() =>
                              handleAdminSolicitudStatus(
                                solicitud.id,
                                'cancelada',
                              )
                            }
                            disabled={adminActionId !== null}
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {solicitud.estado === 'aprobada' && (
                        <>
                          <button
                            type="button"
                            className={styles.adminActionApprove}
                            onClick={() =>
                              handleAdminSolicitudStatus(
                                solicitud.id,
                                'completada',
                              )
                            }
                            disabled={
                              adminActionId !== null || !solicitud.perro_id
                            }
                          >
                            <Icon name="task_alt" />
                            Completar adopción
                          </button>
                          <button
                            type="button"
                            className={styles.adminActionDanger}
                            onClick={() =>
                              handleAdminSolicitudStatus(
                                solicitud.id,
                                'cancelada',
                              )
                            }
                            disabled={adminActionId !== null}
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {(solicitud.estado === 'rechazada' ||
                        solicitud.estado === 'cancelada') && (
                        <button
                          type="button"
                          className={styles.adminActionSecondary}
                          onClick={() =>
                            handleAdminSolicitudStatus(
                              solicitud.id,
                              'pendiente',
                            )
                          }
                          disabled={adminActionId !== null}
                        >
                          Reabrir solicitud
                        </button>
                      )}

                      {solicitud.estado === 'completada' && (
                        <span className={styles.adminDoneNote}>
                          <Icon name="verified" />
                          Adopción completada
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {hasAdminData && adminView === 'perros' && (
            <section className={styles.adminSection}>
              <div className={styles.adminSectionHeader}>
                <div>
                  <h2>Perritos</h2>
                  <p>
                    {adminDogs.length} registrados · {availableDogs.length}{' '}
                    disponibles
                  </p>
                </div>
              </div>

              <div className={styles.adminDogsLayout}>
                <div className={styles.adminPanelCard}>
                  <h3>Publicar perrito</h3>
                  <p className={styles.adminPanelHint}>
                    La foto es opcional. Si no la agregas, se usará una imagen
                    de respaldo.
                  </p>

                  {adminFormStatus === 'error' && (
                    <div className={styles.adminInlineError} role="alert">
                      <Icon name="error" />
                      <span>{adminFormError}</span>
                    </div>
                  )}

                  <form
                    className={styles.adminForm}
                    onSubmit={handleAdminCreateDog}
                    aria-busy={adminFormStatus === 'submitting'}
                  >
                    <div className={styles.adminFormGrid}>
                      <label className={styles.field}>
                        <span className={styles.fieldLabel}>Nombre</span>
                        <input
                          className={styles.input}
                          type="text"
                          name="nombre"
                          required
                          placeholder="Ej. Luna"
                        />
                      </label>

                      <label className={styles.field}>
                        <span className={styles.fieldLabel}>Edad</span>
                        <input
                          className={styles.input}
                          type="text"
                          name="edad"
                          placeholder="Ej. 2 años"
                        />
                      </label>

                      <label className={styles.field}>
                        <span className={styles.fieldLabel}>Tamaño</span>
                        <select
                          className={styles.input}
                          name="tamano"
                          defaultValue="mediano"
                          required
                        >
                          {Object.entries(dogSizeLabels).map(
                            ([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ),
                          )}
                        </select>
                      </label>

                      <label className={styles.field}>
                        <span className={styles.fieldLabel}>Albergue</span>
                        <select
                          className={styles.input}
                          name="albergue_id"
                          required
                          defaultValue=""
                        >
                          <option value="" disabled>
                            Selecciona un albergue
                          </option>
                          {approvedShelters.map((shelter) => (
                            <option key={shelter.id} value={shelter.id}>
                              {shelter.nombre} — {shelter.municipio}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>Descripción</span>
                      <textarea
                        className={`${styles.input} ${styles.textarea}`}
                        name="descripcion"
                        rows={3}
                        placeholder="Cuenta un poco sobre su personalidad..."
                      />
                    </label>

                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>
                        Rasgos (separados por coma)
                      </span>
                      <input
                        className={styles.input}
                        type="text"
                        name="rasgos"
                        placeholder="Juguetón, sociable, tranquilo"
                      />
                    </label>

                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>Foto</span>
                      <input
                        className={styles.input}
                        type="file"
                        name="imagen"
                        accept="image/*"
                      />
                      <span className={styles.fieldHint}>
                        JPG, PNG o WebP. Máximo 5 MB.
                      </span>
                    </label>

                    <button
                      type="submit"
                      className={styles.submitButton}
                      disabled={
                        adminFormStatus === 'submitting' ||
                        approvedShelters.length === 0
                      }
                    >
                      <Icon name="add" className={styles.submitIcon} />
                      {adminFormStatus === 'submitting'
                        ? 'Publicando...'
                        : 'Publicar perrito'}
                    </button>

                    {approvedShelters.length === 0 && (
                      <p className={styles.fieldHint}>
                        Primero confirma al menos un albergue en la pestaña
                        Albergues.
                      </p>
                    )}
                  </form>
                </div>

                <div className={styles.adminPanelCard}>
                  <h3>Perritos registrados</h3>
                  {adminDogs.length === 0 && (
                    <p className={styles.emptyState}>
                      Todavía no hay perritos registrados.
                    </p>
                  )}

                  <div className={styles.adminDogList}>
                    {adminDogs.map((dog) => (
                      <article key={dog.id} className={styles.adminDogRow}>
                        <img
                          className={styles.adminDogImage}
                          src={getAdminDogImage(dog)}
                          alt={`Foto de ${dog.nombre}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.onerror = null
                            event.currentTarget.src =
                              dogImageFallbacks[dog.slug] ?? canelaImage
                          }}
                        />
                        <div className={styles.adminDogInfo}>
                          <h4>{dog.nombre}</h4>
                          <p>
                            {dog.edad} ·{' '}
                            {dogSizeLabels[dog.tamano] ?? dog.tamano} ·{' '}
                            {dog.albergue_nombre ?? 'Sin albergue'}
                          </p>
                          <p className={styles.adminTraits}>
                            {dog.rasgos.length > 0
                              ? dog.rasgos.join(' · ')
                              : 'Sin rasgos capturados'}
                          </p>
                        </div>
                        <label className={styles.adminDogStatus}>
                          <span>Estado</span>
                          <select
                            value={dog.estado}
                            onChange={(event) =>
                              handleAdminDogStatus(
                                dog.id,
                                event.target.value as Dog['status'],
                              )
                            }
                            disabled={adminActionId !== null}
                          >
                            {Object.entries(dogStatusLabels).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        </label>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {hasAdminData && adminView === 'rescatistas' && (
            <section className={styles.adminSection}>
              <div className={styles.adminSectionHeader}>
                <div>
                  <h2>Rescatistas</h2>
                  <p>
                    {adminRescatistas.length} registrados ·{' '}
                    {pendingRescatistas} pendientes
                  </p>
                </div>
              </div>

              {adminRescatistas.length === 0 && (
                <p className={styles.emptyState}>
                  Todavía no hay rescatistas registrados.
                </p>
              )}

              <div className={`${styles.adminCards} ${styles.adminCardsCompact}`}>
                {adminRescatistas.map((rescatista) => (
                  <article
                    key={rescatista.id}
                    className={styles.adminCard}
                  >
                    <div className={styles.adminCardTop}>
                      <div>
                        <h3>
                          {rescatista.nombre} {rescatista.apellido}
                        </h3>
                        <p className={styles.bodyMuted}>
                          {rescatista.albergue_nombre ?? 'Sin albergue'}
                          {rescatista.albergue_municipio
                            ? ` · ${rescatista.albergue_municipio}`
                            : ''}
                        </p>
                      </div>
                      <span className={styles.adminDate}>
                        {formatAdminDate(rescatista.created_at)}
                      </span>
                    </div>

                    <div className={styles.adminContactRow}>
                      <a href={`mailto:${rescatista.correo}`}>
                        <Icon name="mail" />
                        {rescatista.correo}
                      </a>
                      <a href={`tel:${rescatista.telefono}`}>
                        <Icon name="call" />
                        {rescatista.telefono}
                      </a>
                    </div>

                    {rescatista.mensaje && (
                      <p className={styles.adminNotes}>
                        <strong>Mensaje:</strong> {rescatista.mensaje}
                      </p>
                    )}

                    <label className={styles.adminStatusSelect}>
                      <span>Estado del registro</span>
                      <select
                        value={rescatista.estado}
                        onChange={(event) =>
                          handleAdminRescatistaStatus(
                            rescatista.id,
                            event.target.value as AdminEntityStatus,
                          )
                        }
                        disabled={adminActionId !== null}
                      >
                        {Object.entries(entityStatusLabels).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </article>
                ))}
              </div>
            </section>
          )}

          {hasAdminData && adminView === 'albergues' && (
            <section className={styles.adminSection}>
              <div className={styles.adminSectionHeader}>
                <div>
                  <h2>Albergues</h2>
                  <p>
                    {adminAlbergues.length} registrados ·{' '}
                    {approvedShelters.length} aprobados
                  </p>
                </div>
              </div>

              <div className={`${styles.adminCards} ${styles.adminCardsCompact}`}>
                {adminAlbergues.map((shelter) => (
                  <article key={shelter.id} className={styles.adminCard}>
                    <div className={styles.adminCardTop}>
                      <div>
                        <h3>{shelter.nombre}</h3>
                        <p className={styles.bodyMuted}>
                          {shelter.municipio}, {shelter.estado}
                          {shelter.ciudad ? ` · ${shelter.ciudad}` : ''}
                        </p>
                      </div>
                      <span className={styles.adminDate}>
                        {formatAdminDate(shelter.created_at)}
                      </span>
                    </div>

                    <div className={styles.adminContactRow}>
                      {shelter.correo && (
                        <a href={`mailto:${shelter.correo}`}>
                          <Icon name="mail" />
                          {shelter.correo}
                        </a>
                      )}
                      {shelter.telefono && (
                        <a href={`tel:${shelter.telefono}`}>
                          <Icon name="call" />
                          {shelter.telefono}
                        </a>
                      )}
                    </div>

                    <label className={styles.adminStatusSelect}>
                      <span>Estado del registro</span>
                      <select
                        value={shelter.estado_registro}
                        onChange={(event) =>
                          handleAdminShelterStatus(
                            shelter.id,
                            event.target.value as AdminEntityStatus,
                          )
                        }
                        disabled={adminActionId !== null}
                      >
                        {Object.entries(entityStatusLabels).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </article>
                ))}
              </div>
            </section>
          )}

          {hasAdminData && adminView === 'cuenta' && (
            <section className={styles.adminSection}>
              <div className={styles.adminSectionHeader}>
                <div>
                  <h2>Mi cuenta</h2>
                  <p>Datos de acceso y seguridad.</p>
                </div>
              </div>

              <div className={styles.adminAccountGrid}>
                <div className={styles.adminPanelCard}>
                  <h3>Datos del administrador</h3>
                  <dl className={styles.adminAccountList}>
                    <div>
                      <dt>Nombre</dt>
                      <dd>{adminProfile?.nombre}</dd>
                    </div>
                    <div>
                      <dt>Correo</dt>
                      <dd>{adminProfile?.correo}</dd>
                    </div>
                    <div>
                      <dt>Rol</dt>
                      <dd>
                        {adminProfile?.rol === 'superadmin'
                          ? 'Superadministrador'
                          : 'Administrador'}
                      </dd>
                    </div>
                    <div>
                      <dt>Estado</dt>
                      <dd>Activo</dd>
                    </div>
                  </dl>
                </div>

                <div className={styles.adminPanelCard}>
                  <h3>Cambiar contraseña</h3>
                  <p className={styles.adminPanelHint}>
                    Usa una contraseña de al menos 8 caracteres.
                  </p>

                  {adminPasswordError && (
                    <div className={styles.adminInlineError} role="alert">
                      <Icon name="error" />
                      <span>{adminPasswordError}</span>
                    </div>
                  )}

                  {adminPasswordStatus === 'success' && (
                    <div className={styles.adminInlineSuccess} role="status">
                      <Icon name="check_circle" />
                      <span>Contraseña actualizada correctamente.</span>
                    </div>
                  )}

                  <form
                    className={styles.adminForm}
                    onSubmit={handleAdminPasswordSubmit}
                    aria-busy={adminPasswordStatus === 'submitting'}
                  >
                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>
                        Nueva contraseña
                      </span>
                      <input
                        className={styles.input}
                        type="password"
                        name="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                      />
                    </label>

                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>
                        Confirmar contraseña
                      </span>
                      <input
                        className={styles.input}
                        type="password"
                        name="confirm"
                        required
                        minLength={8}
                        autoComplete="new-password"
                      />
                    </label>

                    <button
                      type="submit"
                      className={styles.submitButton}
                      disabled={adminPasswordStatus === 'submitting'}
                    >
                      <Icon name="lock_reset" className={styles.submitIcon} />
                      {adminPasswordStatus === 'submitting'
                        ? 'Actualizando...'
                        : 'Actualizar contraseña'}
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

export default AdminPage
