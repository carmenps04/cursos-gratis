import type { Curso } from './tipos'
import { aFecha, estaCerrado } from './datos'
import { IcoCalendario } from './Iconos'

const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
const escIcs = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (m) => '\\' + m).replace(/\n/g, '\\n')

function datos(curso: Curso) {
  const d = aFecha(curso.plazo_inscripcion)
  if (!d) return null
  const sig = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  const titulo = `Cierra la inscripción: ${curso.titulo ?? 'curso'}`
  const detalles = `Último día para inscribirte.${curso.url ? `\n${curso.url}` : ''}`
  return { d, sig, titulo, detalles }
}

/** Descarga un archivo .ics (sirve para Google, Outlook, Apple…). Todo se genera en el navegador. */
function descargarIcs(curso: Curso) {
  const x = datos(curso)
  if (!x) return
  const ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//cursos-gratis//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${curso.id}-plazo@cursos-gratis`,
    `DTSTAMP:${ahora}`,
    `DTSTART;VALUE=DATE:${ymd(x.d)}`,
    `DTEND;VALUE=DATE:${ymd(x.sig)}`,
    `SUMMARY:${escIcs(x.titulo)}`,
    `DESCRIPTION:${escIcs(x.detalles)}`,
    ...(curso.url ? [`URL:${curso.url}`] : []),
    'BEGIN:VALARM', 'TRIGGER:-P2D', 'ACTION:DISPLAY', `DESCRIPTION:${escIcs(x.titulo)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `plazo-${curso.id}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function enlaceGoogle(curso: Curso) {
  const x = datos(curso)
  if (!x) return null
  const p = new URLSearchParams({ action: 'TEMPLATE', text: x.titulo, dates: `${ymd(x.d)}/${ymd(x.sig)}`, details: x.detalles })
  return `https://calendar.google.com/calendar/render?${p}`
}

/** Botones para añadir el plazo de inscripción al calendario. No aparece si no hay plazo o ya cerró. */
export function AnadirCalendario({ curso, compacto }: { curso: Curso; compacto?: boolean }) {
  if (!aFecha(curso.plazo_inscripcion) || estaCerrado(curso)) return null
  const google = enlaceGoogle(curso)
  return (
    <div className={`anadir-cal ${compacto ? 'compacto' : ''}`}>
      <IcoCalendario size={16} />
      <span>Añadir plazo al calendario:</span>
      {google && <a href={google} target="_blank" rel="noopener noreferrer">Google</a>}
      <button type="button" onClick={() => descargarIcs(curso)} title="Descarga un archivo .ics para Outlook, Apple u otros">Outlook / Apple (.ics)</button>
    </div>
  )
}
