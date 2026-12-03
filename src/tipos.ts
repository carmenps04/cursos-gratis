// Tipos que reflejan exactamente los campos de public/cursos.json.
// Todos los campos son opcionales o anulables: la app no debe romperse si falta alguno.

export interface Curso {
  id: string
  titulo?: string | null
  resumen?: string | null
  plataforma?: string | null
  url?: string | null
  url_exacta?: boolean | null
  temas?: string[] | null
  idiomas?: string[] | null
  horas?: number | null
  nivel?: string | null
  tipo_certificado?: string | null
  coste_certificado?: string | null
  estado?: string | null
  requisitos?: string | null
  plazo_inscripcion?: string | null
  verificado_el?: string | null
  notas?: string | null
  precio?: string | number | null
  valoracion?: number | null
  resenas?: number | null
  [otro: string]: unknown
}

export interface Plataforma {
  id: string
  nombre?: string | null
  url?: string | null
  tipo_certificado?: string | null
  coste_certificado?: string | null
  condiciones?: string | null
  incluir?: boolean | null
  verificado_el?: string | null
  motivo_exclusion?: string | null
}

export interface Pendiente {
  nombre?: string | null
  duda?: string | null
}

export type Leyenda = Record<string, Record<string, string> | undefined>

export interface Catalogo {
  version?: number
  actualizado?: string | null
  leyenda?: Leyenda | null
  plataformas?: Plataforma[] | null
  pendientes_de_verificar?: Pendiente[] | null
  fuentes_dinamicas?: unknown[] | null
  cursos?: Curso[] | null
}

export const ESTADOS_PERSONALES = [
  'Guardado',
  'Inscrita',
  'En curso',
  'Terminado',
  'Certificado descargado',
  'Publicado en LinkedIn',
] as const

export type EstadoPersonal = (typeof ESTADOS_PERSONALES)[number]

export interface ProgresoCurso {
  estado: EstadoPersonal
  /** Fecha (ISO) en que se alcanzó cada estado */
  historial: Partial<Record<EstadoPersonal, string>>
  enlaceCertificado?: string
  notas?: string
}

export type Progreso = Record<string, ProgresoCurso>
