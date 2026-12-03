import { useEffect, useState } from 'react'
import type { Catalogo, Curso, Plataforma } from './tipos'

export const SIN_DATO = 'Sin dato'

export function useCatalogo() {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}cursos.json`, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d: Catalogo) => setCatalogo(d))
      .catch((e) => setError(String(e)))
  }, [])

  return { catalogo, error }
}

/** Texto o «Sin dato» si falta o es null */
export function txt(v: unknown): string {
  if (v === null || v === undefined || v === '') return SIN_DATO
  return String(v)
}

/** Convierte "AAAA-MM-DD" a fecha local (sin desfase horario) */
export function aFecha(s?: string | null): Date | null {
  if (!s) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}

export function fmtFecha(s?: string | null): string {
  const d = aFecha(s)
  if (!d) return SIN_DATO
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function hoy(): Date {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/** Días que faltan hasta el plazo (negativo si ya pasó). null si no hay plazo */
export function diasHasta(s?: string | null): number | null {
  const d = aFecha(s)
  if (!d) return null
  return Math.round((d.getTime() - hoy().getTime()) / 86400000)
}

export function estaCerrado(c: Curso): boolean {
  const dias = diasHasta(c.plazo_inscripcion)
  return dias !== null && dias < 0
}

/** Orden: plazo más cercano primero, luego por horas (los «sin dato» al final) */
export function ordenarCursos(a: Curso, b: Curso): number {
  const pa = aFecha(a.plazo_inscripcion)?.getTime() ?? Infinity
  const pb = aFecha(b.plazo_inscripcion)?.getTime() ?? Infinity
  if (pa !== pb) return pa - pb
  const ha = typeof a.horas === 'number' ? a.horas : Infinity
  const hb = typeof b.horas === 'number' ? b.horas : Infinity
  if (ha !== hb) return ha - hb
  return txt(a.titulo).localeCompare(txt(b.titulo), 'es')
}

export function mapaPlataformas(cat: Catalogo): Map<string, Plataforma> {
  return new Map((cat.plataformas ?? []).map((p) => [p.id, p]))
}

export function nombrePlataforma(id: string | null | undefined, mapa: Map<string, Plataforma>): string {
  if (!id) return SIN_DATO
  return mapa.get(id)?.nombre ?? id
}

/** Plataformas con "incluir": false no aparecen en búsquedas */
export function cursosVisibles(cat: Catalogo): Curso[] {
  const mapa = mapaPlataformas(cat)
  return (cat.cursos ?? []).filter((c) => {
    const p = c.plataforma ? mapa.get(c.plataforma) : undefined
    return !p || p.incluir !== false
  })
}

// Etiquetas cortas para mostrar. Los textos largos salen de `leyenda`.
const IDIOMAS: Record<string, string> = { es: 'Español', en: 'Inglés', fr: 'Francés', de: 'Alemán', it: 'Italiano', pt: 'Portugués' }
export const etiquetaIdioma = (c: string) => IDIOMAS[c] ?? c.toUpperCase()

const TEMAS: Record<string, string> = {
  ia: 'IA', programacion: 'Programación', productividad: 'Productividad', docencia: 'Docencia',
  empresa: 'Empresa', marketing: 'Marketing', datos: 'Datos', publicidad: 'Publicidad', idiomas: 'Idiomas',
  dashboards: 'Dashboards', powerbi: 'Power BI', ciberseguridad: 'Ciberseguridad',
  ciberseguridad_ia: 'Ciberseguridad en apps con IA', github: 'Git y GitHub', vscode: 'VS Code',
  herramientas_analisis: 'Herramientas de análisis', data_science: 'Data science',
}
export const etiquetaTema = (t: string) => TEMAS[t] ?? (t.charAt(0).toUpperCase() + t.slice(1)).replace(/_/g, ' ')

const NIVELES: Record<string, string> = { inicial: 'Inicial', intermedio: 'Intermedio', avanzado: 'Avanzado', variable: 'Variable' }
export const etiquetaNivel = (n?: string | null) => (n ? NIVELES[n] ?? n : SIN_DATO)

const TIPOS_CERT: Record<string, string> = {
  oficial_es: 'Título oficial del Estado (SEPE/SAE)',
  empresa_universidad: 'Certificado de empresa o universidad',
  finalizacion_plataforma: 'Certificado de finalización (Udemy)',
  variable: 'Depende del curso',
}
export const etiquetaTipoCert = (t?: string | null) => (t ? TIPOS_CERT[t] ?? t : 'Certificado: sin dato')

const COSTES: Record<string, string> = {
  gratis: 'Gratis',
  gratis_con_cupon: 'Gratis con cupón',
  gratis_con_solicitud: 'Gratis con solicitud',
  variable: 'Coste variable',
  oferta_pago: 'Oferta de pago',
  pago: 'De pago',
}
export const etiquetaCoste = (c?: string | null) => (c ? COSTES[c] ?? c : SIN_DATO)

const ESTADOS: Record<string, string> = {
  disponible: 'Disponible',
  convocatoria: 'Convocatoria',
  dinamico: 'Dinámico',
  por_verificar: 'Por verificar',
}
export const etiquetaEstado = (e?: string | null) => (e ? ESTADOS[e] ?? e : SIN_DATO)

export function textoLeyenda(cat: Catalogo, campo: string, valor?: string | null): string | undefined {
  if (!valor) return undefined
  return cat.leyenda?.[campo]?.[valor]
}
