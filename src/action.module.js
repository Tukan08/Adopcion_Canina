import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { supabase } from './lib/supabase'

const pageIds = [
  'home',
  'adopt',
  'tips',
  'shelters',
  'join',
  'seguimiento',
  'admin',
]

const pageTitles = {
  home: 'Historia de rescate y adopción',
  adopt: 'Formulario de adopción',
  tips: 'Tips y cuidados',
  shelters: 'Albergues cercanos',
  join: 'Únete a la red',
  seguimiento: 'Consultar solicitud',
  admin: 'Panel de administración',
}

const adoptionStatusLabels = {
  pendiente: 'Pendiente',
  revisando: 'En revisión',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  completada: 'Completada',
}

const sizeLabels = {
  pequeno: 'Chico',
  mediano: 'Mediano',
  grande: 'Grande',
}

const defaultShelterFilters = {
  state: 'todos',
  city: 'todas',
  municipio: 'todos',
  cost: 'todos',
  distance: 'todas',
}

export const dogSizeFilters = [
  { id: 'todos', label: 'Todos' },
  { id: 'pequeno', label: 'Chico' },
  { id: 'mediano', label: 'Mediano' },
  { id: 'grande', label: 'Grande' },
]

const mapAttribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'

function getPageFromHash() {
  const hash = window.location.hash.replace('#', '')
  return pageIds.includes(hash) ? hash : 'home'
}

function mapShelterRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.nombre,
    address: row.direccion,
    municipio: row.municipio,
    state: row.estado,
    city: row.ciudad,
    lat: row.lat === null ? null : Number(row.lat),
    lng: row.lng === null ? null : Number(row.lng),
    hours: row.horario,
    cost: row.costo,
    phone: row.telefono,
    email: row.correo,
    description: row.descripcion,
    responsible: row.responsable,
    sourceUrl: row.fuente_url,
    approximate: row.direccion_aproximada,
    distanceKm: null,
    distance: '—',
  }
}

function mapDogRow(row) {
  const shelter = Array.isArray(row.albergues)
    ? row.albergues[0]
    : row.albergues

  return {
    id: row.id,
    slug: row.slug,
    name: row.nombre,
    age: row.edad,
    size: sizeLabels[row.tamano] ?? row.tamano,
    sizeKey: row.tamano,
    description: row.descripcion,
    traits: row.rasgos ?? [],
    imageUrl: row.imagen_url ?? '',
    status: row.estado,
    shelterId: shelter?.id ?? row.albergue_id ?? null,
    shelterName: shelter?.nombre ?? 'Albergue',
    shelterSlug: shelter?.slug ?? null,
    shelterMunicipio: shelter?.municipio ?? null,
    shelterState: shelter?.estado ?? null,
  }
}

function firstRelated(value) {
  return Array.isArray(value) ? value[0] : value
}

function mapAdminSolicitudRow(row) {
  const perro = firstRelated(row.perros)
  const albergue = firstRelated(perro?.albergues)

  return {
    id: row.id,
    folio: row.folio,
    nombre: row.nombre,
    apellido: row.apellido,
    correo: row.correo,
    telefono: row.telefono,
    ocupacion: row.ocupacion,
    estado_civil: row.estado_civil,
    salario_estimado: row.salario_estimado,
    espacio: row.espacio,
    hijos: row.hijos,
    notas: row.notas,
    estado: row.estado,
    perro_id: row.perro_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    perro_nombre: perro?.nombre ?? null,
    perro_estado: perro?.estado ?? null,
    albergue_nombre: albergue?.nombre ?? null,
  }
}

function mapAdminDogRow(row) {
  const shelter = firstRelated(row.albergues)

  return {
    id: row.id,
    slug: row.slug,
    nombre: row.nombre,
    edad: row.edad,
    tamano: row.tamano,
    descripcion: row.descripcion,
    rasgos: row.rasgos ?? [],
    imagen_url: row.imagen_url ?? null,
    estado: row.estado,
    albergue_id: row.albergue_id,
    albergue_nombre: shelter?.nombre ?? null,
  }
}

function mapAdminRescatistaRow(row) {
  const shelter = firstRelated(row.albergues)

  return {
    id: row.id,
    nombre: row.nombre,
    apellido: row.apellido,
    correo: row.correo,
    telefono: row.telefono,
    albergue_id: row.albergue_id,
    mensaje: row.mensaje,
    estado: row.estado,
    created_at: row.created_at,
    updated_at: row.updated_at,
    albergue_nombre: shelter?.nombre ?? null,
    albergue_municipio: shelter?.municipio ?? null,
  }
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadius = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function slugify(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60)
}

function createPawIcon(variant = 'default') {
  return L.divIcon({
    className: `huellas-map-marker is-${variant}`,
    html: '<span class="material-symbols-rounded">pets</span>',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    tooltipAnchor: [0, -18],
  })
}

export function useAppActions() {
  const [page, setPage] = useState(getPageFromHash)
  const [dogQuery, setDogQuery] = useState('')
  const [dogSizeFilter, setDogSizeFilter] = useState('todos')
  const [dogs, setDogs] = useState([])
  const [dogsStatus, setDogsStatus] = useState('loading')
  const [dogsError, setDogsError] = useState('')
  const [selectedDogId, setSelectedDogId] = useState(null)
  const [adoptionStep, setAdoptionStep] = useState(1)
  const [adoptionResult, setAdoptionResult] = useState(null)
  const [lookupStatus, setLookupStatus] = useState('idle')
  const [lookupResult, setLookupResult] = useState(null)
  const [lookupError, setLookupError] = useState('')
  const [tipsQuery, setTipsQuery] = useState('')
  const [tipFilter, setTipFilter] = useState('chico')
  const [expandedTip, setExpandedTip] = useState(null)
  const [shelterQuery, setShelterQuery] = useState('')
  const [shelterFilters, setShelterFilters] = useState(defaultShelterFilters)
  const [selectedShelterId, setSelectedShelterId] = useState(null)
  const [formStatus, setFormStatus] = useState('idle')
  const [formError, setFormError] = useState('')
  const [shelters, setShelters] = useState([])
  const [sheltersStatus, setSheltersStatus] = useState('loading')
  const [sheltersError, setSheltersError] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle')
  const [joinTab, setJoinTab] = useState('rescuer')
  const [rescuerStatus, setRescuerStatus] = useState('idle')
  const [rescuerError, setRescuerError] = useState('')
  const [shelterStatus, setShelterStatus] = useState('idle')
  const [shelterError, setShelterError] = useState('')
  const [draftCoords, setDraftCoords] = useState(null)
  const [geocodeQuery, setGeocodeQuery] = useState('')
  const [geocodeStatus, setGeocodeStatus] = useState('idle')
  const [geocodeLabel, setGeocodeLabel] = useState('')
  const [adminStatus, setAdminStatus] = useState('checking')
  const [adminProfile, setAdminProfile] = useState(null)
  const [adminError, setAdminError] = useState('')
  const [adminView, setAdminView] = useState('solicitudes')
  const [adminSolicitudes, setAdminSolicitudes] = useState([])
  const [adminDogs, setAdminDogs] = useState([])
  const [adminRescatistas, setAdminRescatistas] = useState([])
  const [adminAlbergues, setAdminAlbergues] = useState([])
  const [adminDataStatus, setAdminDataStatus] = useState('idle')
  const [adminDataError, setAdminDataError] = useState('')
  const [adminActionId, setAdminActionId] = useState(null)
  const [adminNotice, setAdminNotice] = useState('')
  const [adminLoginStatus, setAdminLoginStatus] = useState('idle')
  const [adminLoginError, setAdminLoginError] = useState('')
  const [adminFormStatus, setAdminFormStatus] = useState('idle')
  const [adminFormError, setAdminFormError] = useState('')
  const [adminPasswordStatus, setAdminPasswordStatus] = useState('idle')
  const [adminPasswordError, setAdminPasswordError] = useState('')
  const [adminSolicitudFilter, setAdminSolicitudFilter] = useState('todas')

  const mapRef = useRef(null)
  const pickerMapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersLayerRef = useRef(null)
  const markerByIdRef = useRef({})
  const userMarkerRef = useRef(null)
  const fittedRef = useRef(false)
  const focusRequestRef = useRef(false)
  const pickerMapInstanceRef = useRef(null)
  const pickerMarkerRef = useRef(null)

  const sheltersWithDistance = useMemo(() => {
    return shelters.map((shelter) => {
      if (
        !userLocation ||
        shelter.lat === null ||
        shelter.lng === null
      ) {
        return { ...shelter, distanceKm: null, distance: '—' }
      }

      const km = haversineKm(
        userLocation.lat,
        userLocation.lng,
        shelter.lat,
        shelter.lng,
      )

      return {
        ...shelter,
        distanceKm: km,
        distance: `${km.toFixed(1)} km`,
      }
    })
  }, [shelters, userLocation])

  const loadShelters = useCallback(async () => {
    setSheltersStatus('loading')
    setSheltersError('')

    const { data, error } = await supabase
      .from('albergues')
      .select('*')
      .order('nombre')

    if (error) {
      setSheltersStatus('error')
      setSheltersError(error.message)
      return
    }

    const mapped = (data ?? []).map(mapShelterRow)
    setShelters(mapped)
    setSheltersStatus('ready')
    setSelectedShelterId((current) => {
      if (current && mapped.some((shelter) => shelter.id === current)) {
        return current
      }
      return mapped[0]?.id ?? null
    })
  }, [])

  useEffect(() => {
    loadShelters()
  }, [loadShelters])

  const loadDogs = useCallback(async () => {
    setDogsStatus('loading')
    setDogsError('')

    const { data, error } = await supabase
      .from('perros')
      .select(
        'id, slug, nombre, edad, tamano, descripcion, rasgos, imagen_url, estado, albergue_id, albergues!inner(id, slug, nombre, municipio, estado)',
      )
      .eq('estado', 'disponible')
      .order('nombre')

    if (error) {
      setDogsStatus('error')
      setDogsError(error.message)
      return
    }

    setDogs((data ?? []).map(mapDogRow))
    setDogsStatus('ready')
  }, [])

  useEffect(() => {
    loadDogs()
  }, [loadDogs])

  const resetAdminData = useCallback(() => {
    setAdminSolicitudes([])
    setAdminDogs([])
    setAdminRescatistas([])
    setAdminAlbergues([])
    setAdminDataStatus('idle')
    setAdminDataError('')
    setAdminActionId(null)
    setAdminNotice('')
  }, [])

  const loadAdminProfile = useCallback(
    async (session) => {
      setAdminError('')

      if (!session?.user?.email) {
        setAdminProfile(null)
        setAdminStatus('anonymous')
        resetAdminData()
        return
      }

      setAdminStatus('checking')

      const { data, error } = await supabase
        .from('administradores')
        .select('id, nombre, correo, rol, activo')
        .ilike('correo', session.user.email)
        .eq('activo', true)
        .maybeSingle()

      if (error) {
        console.error('No se pudo validar al administrador:', error.message)
        setAdminProfile(null)
        setAdminError(
          'No pudimos validar tu cuenta de administrador. Inténtalo de nuevo.',
        )
        setAdminStatus('error')
        resetAdminData()
        return
      }

      if (!data) {
        setAdminProfile(null)
        setAdminStatus('unauthorized')
        resetAdminData()
        return
      }

      setAdminProfile(data)
      setAdminStatus('ready')
    },
    [resetAdminData],
  )

  useEffect(() => {
    let active = true

    const syncSession = (session) => {
      if (!active) return
      void loadAdminProfile(session)
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        console.error('No se pudo recuperar la sesión:', error.message)
        setAdminStatus('error')
        setAdminError(
          'No pudimos recuperar tu sesión. Recarga la página e inténtalo de nuevo.',
        )
        return
      }
      syncSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        syncSession(session)
      },
    )

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [loadAdminProfile])

  const loadAdminData = useCallback(async () => {
    if (adminStatus !== 'ready') return

    setAdminDataStatus('loading')
    setAdminDataError('')

    try {
      const [solicitudesResult, dogsResult, rescatistasResult, alberguesResult] =
        await Promise.all([
          supabase
            .from('solicitudes_adopcion')
            .select(
              'id, folio, nombre, apellido, correo, telefono, ocupacion, estado_civil, salario_estimado, espacio, hijos, notas, estado, perro_id, created_at, updated_at, perros(nombre, estado, albergues(nombre))',
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('perros')
            .select(
              'id, slug, nombre, edad, tamano, descripcion, rasgos, imagen_url, estado, albergue_id, albergues(nombre)',
            )
            .order('nombre'),
          supabase
            .from('rescatistas')
            .select('*, albergues(nombre, municipio)')
            .order('created_at', { ascending: false }),
          supabase
            .from('albergues')
            .select(
              'id, slug, nombre, municipio, estado, ciudad, telefono, correo, estado_registro, created_at, updated_at',
            )
            .order('nombre'),
        ])

      const error =
        solicitudesResult.error ??
        dogsResult.error ??
        rescatistasResult.error ??
        alberguesResult.error

      if (error) {
        console.error('No se pudo cargar el panel:', error.message)
        setAdminDataError(
          'No pudimos cargar la información del panel. Inténtalo de nuevo.',
        )
        setAdminDataStatus('error')
        return
      }

      setAdminSolicitudes(
        (solicitudesResult.data ?? []).map(mapAdminSolicitudRow),
      )
      setAdminDogs((dogsResult.data ?? []).map(mapAdminDogRow))
      setAdminRescatistas(
        (rescatistasResult.data ?? []).map(mapAdminRescatistaRow),
      )
      setAdminAlbergues(alberguesResult.data ?? [])
      setAdminDataStatus('ready')
    } catch (error) {
      console.error('No se pudo cargar el panel:', error)
      setAdminDataError(
        'No pudimos cargar la información del panel. Inténtalo de nuevo.',
      )
      setAdminDataStatus('error')
    }
  }, [adminStatus])

  useEffect(() => {
    if (page !== 'admin' || adminStatus !== 'ready') return
    void loadAdminData()
  }, [page, adminStatus, loadAdminData])

  useEffect(() => {
    if (dogsStatus !== 'ready' || !selectedDogId) return
    if (dogs.some((dog) => dog.id === selectedDogId)) return
    setSelectedDogId(null)
  }, [dogs, dogsStatus, selectedDogId])

  useEffect(() => {
    const syncPage = () => setPage(getPageFromHash())
    window.addEventListener('popstate', syncPage)
    window.addEventListener('hashchange', syncPage)
    return () => {
      window.removeEventListener('popstate', syncPage)
      window.removeEventListener('hashchange', syncPage)
    }
  }, [])

  useEffect(() => {
    document.title = `${pageTitles[page]} — Huellas Cálidas`
  }, [page])

  useEffect(() => {
    if (sheltersStatus !== 'ready') return

    const visible = filterShelters(
      sheltersWithDistance,
      shelterQuery,
      shelterFilters,
    )

    if (!visible.some((shelter) => shelter.id === selectedShelterId)) {
      setSelectedShelterId(visible[0]?.id ?? null)
    }
  }, [
    sheltersWithDistance,
    sheltersStatus,
    shelterQuery,
    shelterFilters,
    selectedShelterId,
  ])

  useEffect(() => {
    if (page !== 'shelters' || !mapRef.current) return
    if (mapInstanceRef.current) return

    const map = L.map(mapRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
    })

    map.setView([23.6345, -102.5528], 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: mapAttribution,
    }).addTo(map)

    markersLayerRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map
    fittedRef.current = false

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 60)

    return () => {
      window.clearTimeout(resizeTimer)
      map.remove()
      mapInstanceRef.current = null
      markersLayerRef.current = null
      markerByIdRef.current = {}
      userMarkerRef.current = null
      fittedRef.current = false
    }
  }, [page])

  useEffect(() => {
    const layer = markersLayerRef.current
    if (!layer) return

    layer.clearLayers()
    markerByIdRef.current = {}

    const withCoords = shelters.filter(
      (shelter) => shelter.lat !== null && shelter.lng !== null,
    )

    withCoords.forEach((shelter) => {
      const marker = L.marker([shelter.lat, shelter.lng], {
        icon: createPawIcon('default'),
        title: shelter.name,
      })

      marker.on('click', () => {
        focusRequestRef.current = true
        setSelectedShelterId(shelter.id)
      })
      marker.bindTooltip(shelter.name, {
        direction: 'top',
        offset: [0, -14],
        className: 'huellas-map-tooltip',
      })
      marker.addTo(layer)
      markerByIdRef.current[shelter.id] = marker
    })

    const map = mapInstanceRef.current
    if (map && withCoords.length && !fittedRef.current) {
      const bounds = L.latLngBounds(
        withCoords.map((shelter) => [shelter.lat, shelter.lng]),
      )
      map.fitBounds(bounds.pad(0.14), { maxZoom: 12 })
      fittedRef.current = true
    }
  }, [shelters, page])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    Object.entries(markerByIdRef.current).forEach(([id, marker]) => {
      const isActive = id === selectedShelterId
      marker.setIcon(createPawIcon(isActive ? 'active' : 'default'))

      if (isActive) {
        marker.openTooltip()

        if (focusRequestRef.current) {
          focusRequestRef.current = false
          map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 12), {
            duration: 0.6,
          })
        }
      } else {
        marker.closeTooltip()
      }
    })
  }, [selectedShelterId, shelters, page])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current)
      userMarkerRef.current = null
    }

    if (!userLocation) return

    userMarkerRef.current = L.circleMarker(
      [userLocation.lat, userLocation.lng],
      {
        radius: 8,
        color: '#9c3f00',
        weight: 2,
        fillColor: '#fdbe4f',
        fillOpacity: 0.95,
      },
    ).addTo(map)

    map.flyTo([userLocation.lat, userLocation.lng], Math.max(map.getZoom(), 12), {
      duration: 0.7,
    })
  }, [userLocation, page])

  useEffect(() => {
    if (page !== 'join' || joinTab !== 'shelter' || !pickerMapRef.current) {
      return
    }
    if (pickerMapInstanceRef.current) return

    const map = L.map(pickerMapRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
    })

    map.setView([23.6345, -102.5528], 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: mapAttribution,
    }).addTo(map)

    const handleClick = (event) => {
      setDraftCoords({
        lat: Number(event.latlng.lat.toFixed(6)),
        lng: Number(event.latlng.lng.toFixed(6)),
      })
    }

    map.on('click', handleClick)
    pickerMapInstanceRef.current = map

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 60)

    return () => {
      window.clearTimeout(resizeTimer)
      map.off('click', handleClick)
      map.remove()
      pickerMapInstanceRef.current = null
      pickerMarkerRef.current = null
    }
  }, [page, joinTab])

  useEffect(() => {
    const map = pickerMapInstanceRef.current
    if (!map) return

    if (draftCoords) {
      if (!pickerMarkerRef.current) {
        const marker = L.marker([draftCoords.lat, draftCoords.lng], {
          draggable: true,
          icon: createPawIcon('picker'),
        })

        marker.on('dragend', () => {
          const position = marker.getLatLng()
          setDraftCoords({
            lat: Number(position.lat.toFixed(6)),
            lng: Number(position.lng.toFixed(6)),
          })
        })

        marker.addTo(map)
        pickerMarkerRef.current = marker
        map.flyTo(
          [draftCoords.lat, draftCoords.lng],
          Math.max(map.getZoom(), 14),
          { duration: 0.6 },
        )
      } else {
        pickerMarkerRef.current.setLatLng([draftCoords.lat, draftCoords.lng])
        map.panTo([draftCoords.lat, draftCoords.lng])
      }
      return
    }

    if (pickerMarkerRef.current) {
      map.removeLayer(pickerMarkerRef.current)
      pickerMarkerRef.current = null
    }
  }, [draftCoords, page, joinTab])

  function navigate(nextPage) {
    if (!pageIds.includes(nextPage)) return

    if (getPageFromHash() !== nextPage) {
      window.history.pushState({ page: nextPage }, '', `#${nextPage}`)
    }

    setPage(nextPage)
    setFormStatus('idle')
    setFormError('')
    setRescuerStatus('idle')
    setRescuerError('')
    setShelterStatus('idle')
    setShelterError('')

    if (nextPage === 'adopt') {
      setSelectedDogId(null)
      setAdoptionStep(1)
      setAdoptionResult(null)
    }

    if (nextPage === 'seguimiento') {
      setLookupStatus('idle')
      setLookupResult(null)
      setLookupError('')
    }

    if (nextPage === 'admin') {
      setAdminLoginStatus('idle')
      setAdminLoginError('')
      setAdminNotice('')
      setAdminDataError('')
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openAdoptionForDog(id) {
    navigate('adopt')
    setDogSizeFilter('todos')
    setSelectedDogId(id)
    setAdoptionStep(1)
  }

  function selectAdoptionDog(id) {
    setSelectedDogId(id)
    setFormStatus('idle')
    setFormError('')
  }

  function continueAdoptionStep(event) {
    event.preventDefault()
    const form = event.currentTarget.form
    if (form && !form.reportValidity()) return
    setAdoptionStep(2)
    setFormStatus('idle')
    setFormError('')
  }

  function backToAdopterStep() {
    setAdoptionStep(1)
    setFormError('')
  }

  function openJoin(tab = 'rescuer') {
    setJoinTab(tab)
    navigate('join')
  }

  function selectJoinTab(tab) {
    setJoinTab(tab)
    setRescuerStatus('idle')
    setRescuerError('')
    setShelterStatus('idle')
    setShelterError('')
    setGeocodeStatus('idle')
  }

  function onDogQueryChange(event) {
    setDogQuery(event.target.value)
  }

  function selectDogSizeFilter(filter) {
    setDogSizeFilter(filter)
    setSelectedDogId(null)
  }

  function onTipsQueryChange(event) {
    setTipsQuery(event.target.value)
  }

  function onShelterQueryChange(event) {
    setShelterQuery(event.target.value)
  }

  function selectTipFilter(filter) {
    setTipFilter(filter)
    setExpandedTip(null)
  }

  function toggleTip(id) {
    setExpandedTip((current) => (current === id ? null : id))
  }

  function selectShelter(id) {
    focusRequestRef.current = true
    setSelectedShelterId(id)
  }

  function onShelterFilterChange(event) {
    const { name, value } = event.target
    setShelterFilters((current) => ({ ...current, [name]: value }))
  }

  function preventSubmit(event) {
    event.preventDefault()
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocationStatus('ready')
      },
      () => setLocationStatus('error'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  function onGeocodeQueryChange(event) {
    setGeocodeQuery(event.target.value)
  }

  async function handleGeocode(event) {
    event?.preventDefault()

    const query = geocodeQuery.trim()
    if (!query) return

    setGeocodeStatus('loading')
    setGeocodeLabel('')

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=mx&accept-language=es&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } },
      )

      if (response.ok) {
        const results = await response.json()
        const result = results[0]

        if (result) {
          setDraftCoords({
            lat: Number(Number(result.lat).toFixed(6)),
            lng: Number(Number(result.lon).toFixed(6)),
          })
          setGeocodeLabel(result.display_name)
          setGeocodeStatus('ready')
          return
        }
      }
    } catch {
      setGeocodeStatus('loading')
    }

    try {
      const response = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1&bbox=-117.13,14.54,-86.71,32.72`,
        { headers: { Accept: 'application/json' } },
      )

      if (!response.ok) throw new Error('No se pudo buscar la dirección')

      const data = await response.json()
      const result = data.features?.[0]

      if (!result) {
        setGeocodeStatus('empty')
        return
      }

      const [lng, lat] = result.geometry.coordinates
      const properties = result.properties ?? {}
      const label = [
        properties.name,
        properties.city ?? properties.county,
        properties.state,
        properties.country,
      ]
        .filter(Boolean)
        .join(', ')

      setDraftCoords({
        lat: Number(Number(lat).toFixed(6)),
        lng: Number(Number(lng).toFixed(6)),
      })
      setGeocodeLabel(label || query)
      setGeocodeStatus('ready')
    } catch {
      setGeocodeStatus('error')
    }
  }

  async function handleRescuerSubmit(event) {
    event.preventDefault()
    if (rescuerStatus === 'submitting') return

    const form = event.currentTarget
    const values = new FormData(form)

    const payload = {
      nombre: String(values.get('nombre') ?? '').trim(),
      apellido: String(values.get('apellido') ?? '').trim(),
      correo: String(values.get('correo') ?? '').trim(),
      telefono: String(values.get('telefono') ?? '').trim(),
      albergue_id: String(values.get('albergue_id') ?? ''),
      mensaje: String(values.get('mensaje') ?? '').trim() || null,
    }

    setRescuerStatus('submitting')
    setRescuerError('')

    const { error } = await supabase.from('rescatistas').insert(payload)

    if (error) {
      console.error('No se pudo registrar al rescatista:', error.message)
      setRescuerError(
        'No pudimos enviar tu registro. Revisa tus datos e inténtalo de nuevo.',
      )
      setRescuerStatus('error')
      return
    }

    form.reset()
    setRescuerStatus('success')

    window.setTimeout(() => {
      document
        .getElementById('rescuer-success')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  async function handleShelterSubmit(event) {
    event.preventDefault()
    if (shelterStatus === 'submitting') return

    if (!draftCoords) {
      setShelterError(
        'Marca la ubicación del albergue en el mapa antes de enviar el registro.',
      )
      setShelterStatus('error')
      return
    }

    const form = event.currentTarget
    const values = new FormData(form)
    const nombre = String(values.get('nombre') ?? '').trim()

    const payload = {
      slug: `${slugify(nombre) || 'albergue'}-${Date.now().toString(36)}`,
      nombre,
      direccion: String(values.get('direccion') ?? '').trim(),
      municipio: String(values.get('municipio') ?? '').trim(),
      estado: String(values.get('estado') ?? '').trim(),
      ciudad: String(values.get('ciudad') ?? '').trim(),
      lat: draftCoords.lat,
      lng: draftCoords.lng,
      distancia_km: 0,
      horario: String(values.get('horario') ?? '').trim(),
      costo: String(values.get('costo') ?? 'sin_cuota'),
      telefono: String(values.get('telefono') ?? '').trim(),
      correo: String(values.get('correo') ?? '').trim(),
      descripcion: String(values.get('descripcion') ?? '').trim(),
      responsable: String(values.get('responsable') ?? '').trim(),
      estado_registro: 'pendiente',
      direccion_aproximada: false,
    }

    setShelterStatus('submitting')
    setShelterError('')

    const { error } = await supabase.from('albergues').insert(payload)

    if (error) {
      console.error('No se pudo registrar el albergue:', error.message)
      setShelterError(
        'No pudimos enviar el registro del albergue. Revisa los datos e inténtalo de nuevo.',
      )
      setShelterStatus('error')
      return
    }

    form.reset()
    setDraftCoords(null)
    setGeocodeQuery('')
    setGeocodeLabel('')
    setGeocodeStatus('idle')
    setShelterStatus('success')

    window.setTimeout(() => {
      document
        .getElementById('shelter-success')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  async function handleAdoptionSubmit(event) {
    event.preventDefault()
    if (formStatus === 'submitting') return

    if (adoptionStep !== 2) {
      if (!event.currentTarget.reportValidity()) return
      setAdoptionStep(2)
      return
    }

    if (!selectedDogId) {
      setFormError('Selecciona un perrito disponible antes de enviar tu solicitud.')
      setFormStatus('error')
      return
    }

    const form = event.currentTarget
    const values = new FormData(form)

    const payload = {
      p_nombre: String(values.get('nombre') ?? '').trim(),
      p_apellido: String(values.get('apellido') ?? '').trim(),
      p_correo: String(values.get('correo') ?? '').trim(),
      p_telefono: String(values.get('telefono') ?? '').trim(),
      p_ocupacion: String(values.get('ocupacion') ?? '').trim(),
      p_estado_civil: String(values.get('estado_civil') ?? ''),
      p_salario_estimado: String(values.get('salario') ?? '').trim(),
      p_espacio: String(values.get('espacio') ?? ''),
      p_hijos: String(values.get('hijos') ?? ''),
      p_perro_id: selectedDogId,
    }

    setFormStatus('submitting')
    setFormError('')

    const { data, error } = await supabase.rpc(
      'crear_solicitud_adopcion',
      payload,
    )

    if (error) {
      console.error('No se pudo guardar la solicitud:', error.message)
      setFormError(
        error.message.includes('perro')
          ? 'El perrito seleccionado ya no está disponible. Elige otro y vuelve a intentarlo.'
          : 'No pudimos enviar tu solicitud. Revisa tus datos e inténtalo de nuevo.',
      )
      setFormStatus('error')
      return
    }

    const result = Array.isArray(data) ? data[0] : data
    form.reset()
    setSelectedDogId(null)
    setAdoptionStep(1)
    setAdoptionResult(result ?? null)
    setFormStatus('success')

    window.setTimeout(() => {
      document
        .getElementById('adoption-success')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  function selectAdminView(view) {
    setAdminView(view)
    setAdminDataError('')
    setAdminNotice('')
    setAdminFormStatus('idle')
    setAdminFormError('')
    setAdminPasswordStatus('idle')
    setAdminPasswordError('')
  }

  function onAdminSolicitudFilterChange(event) {
    setAdminSolicitudFilter(event.target.value)
  }

  async function handleAdminLogin(event) {
    event.preventDefault()
    if (adminLoginStatus === 'submitting') return

    const form = event.currentTarget
    const values = new FormData(form)
    const email = String(values.get('correo') ?? '').trim()
    const password = String(values.get('password') ?? '')

    setAdminLoginStatus('submitting')
    setAdminLoginError('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('No se pudo iniciar sesión:', error.message)
      setAdminLoginStatus('error')
      setAdminLoginError(
        'No pudimos iniciar sesión. Revisa el correo y la contraseña.',
      )
      return
    }

    form.reset()
    setAdminLoginStatus('idle')
  }

  async function handleAdminLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('No se pudo cerrar la sesión:', error.message)
    }

    setAdminProfile(null)
    setAdminStatus('anonymous')
    setAdminError('')
    setAdminLoginStatus('idle')
    setAdminLoginError('')
    setAdminFormStatus('idle')
    setAdminFormError('')
    setAdminPasswordStatus('idle')
    setAdminPasswordError('')
    setAdminView('solicitudes')
    setAdminSolicitudFilter('todas')
    resetAdminData()
  }

  async function handleAdminPasswordSubmit(event) {
    event.preventDefault()
    if (adminPasswordStatus === 'submitting') return

    const form = event.currentTarget
    const values = new FormData(form)
    const password = String(values.get('password') ?? '')
    const confirm = String(values.get('confirm') ?? '')

    if (password.length < 8) {
      setAdminPasswordStatus('error')
      setAdminPasswordError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    if (password !== confirm) {
      setAdminPasswordStatus('error')
      setAdminPasswordError('Las contraseñas no coinciden.')
      return
    }

    setAdminPasswordStatus('submitting')
    setAdminPasswordError('')

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      console.error('No se pudo actualizar la contraseña:', error.message)
      setAdminPasswordStatus('error')
      setAdminPasswordError(
        'No pudimos actualizar la contraseña. Inténtalo de nuevo.',
      )
      return
    }

    form.reset()
    setAdminPasswordStatus('success')
  }

  async function handleAdminCreateDog(event) {
    event.preventDefault()
    if (adminFormStatus === 'submitting') return

    const form = event.currentTarget
    const values = new FormData(form)
    const nombre = String(values.get('nombre') ?? '').trim()
    const albergueId = String(values.get('albergue_id') ?? '')
    const albergue = adminAlbergues.find(
      (item) => item.id === albergueId,
    )

    if (!nombre) {
      setAdminFormStatus('error')
      setAdminFormError('Escribe el nombre del perrito.')
      return
    }

    if (!albergue || albergue.estado_registro !== 'aprobado') {
      setAdminFormStatus('error')
      setAdminFormError(
        'Selecciona un albergue aprobado para publicar al perrito.',
      )
      return
    }

    const image = values.get('imagen')
    const timestamp = Date.now().toString(36)
    const baseSlug = slugify(nombre) || 'perro'
    let imagenUrl = null

    setAdminFormStatus('submitting')
    setAdminFormError('')
    setAdminNotice('')

    try {
      if (image instanceof File && image.size > 0) {
        if (!image.type.startsWith('image/')) {
          throw new Error('Archivo de imagen no válido.')
        }

        if (image.size > 5 * 1024 * 1024) {
          throw new Error('La imagen no debe pesar más de 5 MB.')
        }

        const extension =
          image.name
            .split('.')
            .pop()
            ?.toLowerCase()
            .replace(/[^a-z0-9]/g, '') || 'jpg'
        const path = `${baseSlug}-${timestamp}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('perros')
          .upload(path, image, {
            contentType: image.type,
            upsert: false,
          })

        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('perros')
          .getPublicUrl(path)
        imagenUrl = publicUrlData.publicUrl
      }

      const rasgos = String(values.get('rasgos') ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)

      const payload = {
        slug: `${baseSlug}-${timestamp}`,
        nombre,
        edad: String(values.get('edad') ?? '').trim() || 'No especificada',
        tamano: String(values.get('tamano') ?? 'mediano'),
        descripcion:
          String(values.get('descripcion') ?? '').trim() ||
          'Perrito en busca de un hogar responsable.',
        rasgos,
        imagen_url: imagenUrl,
        estado: 'disponible',
        albergue_id: albergueId,
      }

      const { error } = await supabase.from('perros').insert(payload)

      if (error) throw error

      form.reset()
      setAdminFormStatus('success')
      setAdminNotice(`${nombre} ya está disponible para adopción.`)
      await Promise.all([loadAdminData(), loadDogs()])
    } catch (error) {
      console.error('No se pudo crear el perrito:', error)
      setAdminFormStatus('error')
      setAdminFormError(
        error?.message ||
          'No pudimos publicar al perrito. Revisa los datos e inténtalo de nuevo.',
      )
    }
  }

  async function handleAdminSolicitudStatus(id, estado) {
    if (!id || adminActionId) return

    setAdminActionId(id)
    setAdminDataError('')
    setAdminNotice('')

    const { data, error } = await supabase
      .from('solicitudes_adopcion')
      .update({ estado })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      console.error(
        'No se pudo actualizar la solicitud:',
        error?.message ?? 'sin filas actualizadas',
      )
      setAdminDataError(
        error?.message?.includes('perro')
          ? error.message
          : 'No pudimos actualizar la solicitud. Inténtalo de nuevo.',
      )
      setAdminActionId(null)
      return
    }

    setAdminNotice(
      `Solicitud actualizada a ${adoptionStatusLabels[estado] ?? estado}.`,
    )
    await Promise.all([loadAdminData(), loadDogs()])
    setAdminActionId(null)
  }

  async function handleAdminAssignDog(id, perroId) {
    if (!id || !perroId || adminActionId) return

    const perro = adminDogs.find((item) => item.id === perroId)

    if (!perro || perro.estado !== 'disponible') {
      setAdminDataError('El perrito seleccionado ya no está disponible.')
      return
    }

    setAdminActionId(id)
    setAdminDataError('')
    setAdminNotice('')

    const { error } = await supabase.rpc('admin_asignar_perro', {
      p_solicitud_id: id,
      p_perro_id: perroId,
    })

    if (error) {
      console.error('No se pudo asignar el perrito:', error.message)
      setAdminDataError(
        error.message.includes('perro')
          ? error.message
          : 'No pudimos asignar el perrito. Inténtalo de nuevo.',
      )
      setAdminActionId(null)
      return
    }

    setAdminNotice(`${perro.nombre} quedó asignado a la solicitud.`)
    await Promise.all([loadAdminData(), loadDogs()])
    setAdminActionId(null)
  }

  async function handleAdminDogStatus(id, estado) {
    if (!id || adminActionId) return

    setAdminActionId(id)
    setAdminDataError('')
    setAdminNotice('')

    const { data, error } = await supabase
      .from('perros')
      .update({ estado })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      console.error(
        'No se pudo actualizar al perrito:',
        error?.message ?? 'sin filas actualizadas',
      )
      setAdminDataError(
        'No pudimos actualizar el estado del perrito. Inténtalo de nuevo.',
      )
      setAdminActionId(null)
      return
    }

    setAdminNotice(`El estado del perrito cambió a ${estado}.`)
    await Promise.all([loadAdminData(), loadDogs()])
    setAdminActionId(null)
  }

  async function handleAdminRescatistaStatus(id, estado) {
    if (!id || adminActionId) return

    setAdminActionId(id)
    setAdminDataError('')
    setAdminNotice('')

    const { data, error } = await supabase
      .from('rescatistas')
      .update({ estado })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      console.error(
        'No se pudo actualizar al rescatista:',
        error?.message ?? 'sin filas actualizadas',
      )
      setAdminDataError(
        'No pudimos actualizar al rescatista. Inténtalo de nuevo.',
      )
      setAdminActionId(null)
      return
    }

    setAdminNotice(`Rescatista actualizado a ${estado}.`)
    await loadAdminData()
    setAdminActionId(null)
  }

  async function handleAdminShelterStatus(id, estado) {
    if (!id || adminActionId) return

    setAdminActionId(id)
    setAdminDataError('')
    setAdminNotice('')

    const { data, error } = await supabase
      .from('albergues')
      .update({ estado_registro: estado })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      console.error(
        'No se pudo actualizar el albergue:',
        error?.message ?? 'sin filas actualizadas',
      )
      setAdminDataError(
        'No pudimos actualizar el albergue. Inténtalo de nuevo.',
      )
      setAdminActionId(null)
      return
    }

    setAdminNotice(`Albergue actualizado a ${estado}.`)
    await Promise.all([loadAdminData(), loadShelters()])
    setAdminActionId(null)
  }

  async function handleLookupSubmit(event) {
    event.preventDefault()
    if (lookupStatus === 'loading') return

    const form = event.currentTarget
    const values = new FormData(form)
    const correo = String(values.get('correo') ?? '').trim()
    const folio = String(values.get('folio') ?? '').trim()

    setLookupStatus('loading')
    setLookupError('')
    setLookupResult(null)

    const { data, error } = await supabase.rpc('consultar_solicitud', {
      p_correo: correo,
      p_folio: folio,
    })

    if (error) {
      console.error('No se pudo consultar la solicitud:', error.message)
      setLookupError(
        'No pudimos consultar tu solicitud. Revisa el correo, el folio e inténtalo de nuevo.',
      )
      setLookupStatus('error')
      return
    }

    const result = Array.isArray(data) ? data[0] : data

    if (!result) {
      setLookupStatus('empty')
      return
    }

    setLookupResult(result)
    setLookupStatus('success')

    window.setTimeout(() => {
      document
        .getElementById('lookup-result')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  return {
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
    tipsQuery,
    tipFilter,
    expandedTip,
    shelterQuery,
    shelterFilters,
    selectedShelterId,
    formStatus,
    formError,
    shelters: sheltersWithDistance,
    sheltersStatus,
    sheltersError,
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
    reloadAdminData: loadAdminData,
    reloadShelters: loadShelters,
    reloadDogs: loadDogs,
  }
}

export function filterBySearch(items, query, fields) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return items

  return items.filter((item) =>
    fields.some((field) =>
      String(item[field] ?? '')
        .toLowerCase()
        .includes(normalized),
    ),
  )
}

export function filterDogs(dogs, query, sizeFilter) {
  return filterBySearch(dogs, query, [
    'name',
    'size',
    'description',
    'shelterName',
  ]).filter((dog) => sizeFilter === 'todos' || dog.sizeKey === sizeFilter)
}

export function filterTips(tips, query, filter) {
  const normalized = query.trim().toLowerCase()

  return tips.filter((tip) => {
    const matchesFilter =
      filter === 'todos' || tip.categories.includes(filter)
    const haystack =
      `${tip.title} ${tip.categoryLabel} ${tip.description} ${tip.extra}`.toLowerCase()

    return matchesFilter && (!normalized || haystack.includes(normalized))
  })
}

export function filterShelters(shelters, query, filters) {
  return filterBySearch(shelters, query, [
    'name',
    'address',
    'municipio',
    'city',
  ]).filter((shelter) => {
    if (filters.state !== 'todos' && shelter.state !== filters.state) {
      return false
    }
    if (filters.city !== 'todas' && shelter.city !== filters.city) {
      return false
    }
    if (
      filters.municipio !== 'todos' &&
      shelter.municipio !== filters.municipio
    ) {
      return false
    }
    if (filters.cost !== 'todos' && shelter.cost !== filters.cost) {
      return false
    }
    if (filters.distance !== 'todas') {
      if (
        shelter.distanceKm === null ||
        shelter.distanceKm === undefined ||
        shelter.distanceKm > Number(filters.distance)
      ) {
        return false
      }
    }
    return true
  })
}
