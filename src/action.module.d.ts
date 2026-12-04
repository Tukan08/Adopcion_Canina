import type {
  ChangeEvent,
  FormEvent,
  MouseEvent,
  RefObject,
  SyntheticEvent,
} from 'react'

export type PageId =
  | 'home'
  | 'adopt'
  | 'tips'
  | 'shelters'
  | 'join'
  | 'seguimiento'
  | 'admin'
export type FormStatus = 'idle' | 'submitting' | 'success' | 'error'
export type RequestStatus = 'idle' | 'submitting' | 'success' | 'error'
export type LookupStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error'
export type JoinTab = 'rescuer' | 'shelter'
export type DogSizeFilter =
  | 'todos'
  | 'pequeno'
  | 'mediano'
  | 'grande'
export type TipFilter =
  | 'chico'
  | 'mediano'
  | 'grande'
  | 'chihuahua'
  | 'poodle'
  | 'labrador'
  | 'golden'
  | 'bulldog_frances'
  | 'bulldog_ingles'
  | 'pastor_aleman'
  | 'beagle'
  | 'shih_tzu'
  | 'yorkshire'

export interface ShelterFilters {
  state: string
  city: string
  municipio: string
  cost: string
  distance: string
}

export interface Shelter {
  id: string
  slug: string
  name: string
  address: string
  municipio: string
  state: string
  city: string
  lat: number | null
  lng: number | null
  hours: string
  cost: 'sin_cuota' | 'cuota_simbolica'
  phone: string | null
  email: string | null
  description: string | null
  responsible: string | null
  sourceUrl: string | null
  approximate: boolean
  distanceKm: number | null
  distance: string
}

export interface Dog {
  id: string
  slug: string
  name: string
  age: string
  size: string
  sizeKey: 'pequeno' | 'mediano' | 'grande'
  description: string
  traits: string[]
  imageUrl: string
  status: 'disponible' | 'en_proceso' | 'adoptado'
  shelterId: string | null
  shelterName: string
  shelterSlug: string | null
  shelterMunicipio: string | null
  shelterState: string | null
}

export interface AdoptionResult {
  folio: string
  perro_nombre: string
  albergue_nombre: string
  estado: string
}

export interface AdoptionLookupResult extends AdoptionResult {
  created_at: string
  updated_at: string
}

export interface Coordinates {
  lat: number
  lng: number
}

export type AdminAuthStatus =
  | 'checking'
  | 'anonymous'
  | 'unauthorized'
  | 'ready'
  | 'error'
export type AdminDataStatus = 'idle' | 'loading' | 'ready' | 'error'
export type AdminView =
  | 'solicitudes'
  | 'perros'
  | 'rescatistas'
  | 'albergues'
  | 'cuenta'
export type AdoptionStatus =
  | 'pendiente'
  | 'revisando'
  | 'aprobada'
  | 'rechazada'
  | 'cancelada'
  | 'completada'
export type AdminEntityStatus = 'pendiente' | 'aprobado' | 'rechazado'

export interface AdminProfile {
  id: string
  nombre: string
  correo: string
  rol: 'admin' | 'superadmin'
  activo: boolean
}

export interface AdminSolicitud {
  id: string
  folio: string
  nombre: string
  apellido: string
  correo: string
  telefono: string
  ocupacion: string
  estado_civil: string
  salario_estimado: string
  espacio: string
  hijos: string
  notas: string | null
  estado: AdoptionStatus
  perro_id: string | null
  created_at: string
  updated_at: string
  perro_nombre: string | null
  perro_estado: Dog['status'] | null
  albergue_nombre: string | null
}

export interface AdminDog {
  id: string
  slug: string
  nombre: string
  edad: string
  tamano: string
  descripcion: string
  rasgos: string[]
  imagen_url: string | null
  estado: Dog['status']
  albergue_id: string | null
  albergue_nombre: string | null
}

export interface AdminRescatista {
  id: string
  nombre: string
  apellido: string
  correo: string
  telefono: string
  albergue_id: string
  mensaje: string | null
  estado: AdminEntityStatus
  created_at: string
  updated_at: string
  albergue_nombre: string | null
  albergue_municipio: string | null
}

export interface AdminShelter {
  id: string
  slug: string
  nombre: string
  municipio: string
  estado: string
  ciudad: string
  telefono: string | null
  correo: string | null
  estado_registro: AdminEntityStatus
  created_at: string
  updated_at: string
}

export interface AppActions {
  page: PageId
  dogQuery: string
  dogSizeFilter: DogSizeFilter
  dogs: Dog[]
  dogsStatus: 'loading' | 'ready' | 'error'
  dogsError: string
  selectedDogId: string | null
  adoptionStep: 1 | 2
  adoptionResult: AdoptionResult | null
  lookupStatus: LookupStatus
  lookupResult: AdoptionLookupResult | null
  lookupError: string
  adminStatus: AdminAuthStatus
  adminProfile: AdminProfile | null
  adminError: string
  adminView: AdminView
  adminSolicitudes: AdminSolicitud[]
  adminDogs: AdminDog[]
  adminRescatistas: AdminRescatista[]
  adminAlbergues: AdminShelter[]
  adminDataStatus: AdminDataStatus
  adminDataError: string
  adminActionId: string | null
  adminNotice: string
  adminLoginStatus: FormStatus
  adminLoginError: string
  adminFormStatus: FormStatus
  adminFormError: string
  adminPasswordStatus: FormStatus
  adminPasswordError: string
  adminSolicitudFilter: AdoptionStatus | 'todas'
  tipsQuery: string
  tipFilter: TipFilter
  expandedTip: string | null
  shelterQuery: string
  shelterFilters: ShelterFilters
  selectedShelterId: string | null
  formStatus: FormStatus
  formError: string
  shelters: Shelter[]
  sheltersStatus: 'loading' | 'ready' | 'error'
  sheltersError: string
  userLocation: Coordinates | null
  locationStatus: 'idle' | 'loading' | 'ready' | 'error'
  joinTab: JoinTab
  rescuerStatus: RequestStatus
  rescuerError: string
  shelterStatus: RequestStatus
  shelterError: string
  draftCoords: Coordinates | null
  geocodeQuery: string
  geocodeStatus: 'idle' | 'loading' | 'ready' | 'empty' | 'error'
  geocodeLabel: string
  mapRef: RefObject<HTMLDivElement | null>
  pickerMapRef: RefObject<HTMLDivElement | null>
  navigate: (page: PageId) => void
  openJoin: (tab?: JoinTab) => void
  openAdoptionForDog: (id: string) => void
  selectAdoptionDog: (id: string) => void
  continueAdoptionStep: (event: MouseEvent<HTMLButtonElement>) => void
  backToAdopterStep: () => void
  selectJoinTab: (tab: JoinTab) => void
  onDogQueryChange: (event: ChangeEvent<HTMLInputElement>) => void
  selectDogSizeFilter: (filter: DogSizeFilter) => void
  onTipsQueryChange: (event: ChangeEvent<HTMLInputElement>) => void
  onShelterQueryChange: (event: ChangeEvent<HTMLInputElement>) => void
  selectTipFilter: (filter: TipFilter) => void
  toggleTip: (id: string) => void
  selectShelter: (id: string) => void
  onShelterFilterChange: (event: ChangeEvent<HTMLSelectElement>) => void
  preventSubmit: (event: FormEvent<HTMLFormElement>) => void
  locateUser: () => void
  onGeocodeQueryChange: (event: ChangeEvent<HTMLInputElement>) => void
  handleGeocode: (event?: SyntheticEvent) => Promise<void>
  handleRescuerSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleShelterSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleAdoptionSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleLookupSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleAdminLogin: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleAdminLogout: () => Promise<void>
  handleAdminPasswordSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleAdminCreateDog: (event: FormEvent<HTMLFormElement>) => Promise<void>
  handleAdminSolicitudStatus: (id: string, estado: AdoptionStatus) => Promise<void>
  handleAdminAssignDog: (id: string, perroId: string) => Promise<void>
  handleAdminDogStatus: (id: string, estado: Dog['status']) => Promise<void>
  handleAdminRescatistaStatus: (
    id: string,
    estado: AdminEntityStatus,
  ) => Promise<void>
  handleAdminShelterStatus: (
    id: string,
    estado: AdminEntityStatus,
  ) => Promise<void>
  selectAdminView: (view: AdminView) => void
  onAdminSolicitudFilterChange: (
    event: ChangeEvent<HTMLSelectElement>,
  ) => void
  reloadAdminData: () => Promise<void>
  reloadShelters: () => Promise<void>
  reloadDogs: () => Promise<void>
}

export function useAppActions(): AppActions

export const dogSizeFilters: Array<{
  id: DogSizeFilter
  label: string
}>

export function filterBySearch<T>(
  items: T[],
  query: string,
  fields: Array<keyof T>,
): T[]

export function filterDogs(
  dogs: Dog[],
  query: string,
  sizeFilter: DogSizeFilter,
): Dog[]

export function filterTips<
  T extends {
    title: string
    categoryLabel: string
    description: string
    extra: string
    categories: string[]
  },
>(tips: T[], query: string, filter: string): T[]

export function filterShelters<
  T extends {
    name: string
    address: string
    municipio: string
    state: string
    city: string
    cost: string
    distanceKm: number | null
  },
>(shelters: T[], query: string, filters: ShelterFilters): T[]
