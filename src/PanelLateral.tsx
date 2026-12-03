import { useMemo, useState } from 'react'
import type { Catalogo } from './tipos'
import { ESTADOS_PERSONALES } from './tipos'
import type { ApiProgreso } from './progreso'
import { aFecha, cursosVisibles, diasHasta, estaCerrado, hoy, txt } from './datos'
import { IcoFlecha } from './Iconos'

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const clave = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** Calendario mensual con los plazos de inscripción marcados */
export function CalendarioPlazos({ cat }: { cat: Catalogo }) {
  const h = hoy()
  const [mes, setMes] = useState(new Date(h.getFullYear(), h.getMonth(), 1))
  const [sel, setSel] = useState<string | null>(null)

  const plazos = useMemo(() => {
    const m = new Map<string, { id: string; titulo: string }[]>()
    for (const c of cursosVisibles(cat)) {
      const f = aFecha(c.plazo_inscripcion)
      if (!f) continue
      const k = clave(f)
      m.set(k, [...(m.get(k) ?? []), { id: c.id, titulo: txt(c.titulo) }])
    }
    return m
  }, [cat])

  const primero = (mes.getDay() + 6) % 7 // lunes = 0
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const celdas: (Date | null)[] = [
    ...Array.from({ length: primero }, () => null),
    ...Array.from({ length: diasMes }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1)),
  ]

  // Plazos del mes visible (o del día seleccionado)
  const delMes = [...plazos.entries()]
    .map(([k, v]) => ({ k, fecha: new Date(Number(k.split('-')[0]), Number(k.split('-')[1]), Number(k.split('-')[2])), v }))
    .filter((x) => x.fecha.getMonth() === mes.getMonth() && x.fecha.getFullYear() === mes.getFullYear())
    .filter((x) => !sel || x.k === sel)
    .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())

  const cambiar = (n: number) => { setSel(null); setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1)) }

  return (
    <section className="widget">
      <div className="cal-cabecera">
        <button onClick={() => cambiar(-1)} aria-label="Mes anterior"><IcoFlecha dir="izq" size={18} /></button>
        <strong>{MESES[mes.getMonth()]} {mes.getFullYear()}</strong>
        <button onClick={() => cambiar(1)} aria-label="Mes siguiente"><IcoFlecha size={18} /></button>
      </div>
      <div className="cal-rejilla">
        {DIAS.map((d) => <span key={d} className="cal-dia-nombre">{d}</span>)}
        {celdas.map((d, i) => {
          if (!d) return <span key={`v${i}`} />
          const k = clave(d)
          const hay = plazos.has(k)
          const esHoy = k === clave(h)
          return (
            <button
              key={k}
              className={`cal-dia ${esHoy ? 'hoy' : ''} ${hay ? 'con-plazo' : ''} ${sel === k ? 'sel' : ''}`}
              disabled={!hay}
              onClick={() => setSel(sel === k ? null : k)}
              title={hay ? plazos.get(k)!.map((p) => p.titulo).join('\n') : undefined}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
      <h4 className="widget-sub">{sel ? 'Cierran ese día' : 'Plazos de este mes'}</h4>
      {delMes.length === 0 ? (
        <p className="ayuda">Sin plazos de inscripción este mes.</p>
      ) : (
        <ul className="lista-plazos">
          {delMes.flatMap((x) => x.v.map((c) => {
            const dias = diasHasta(`${x.fecha.getFullYear()}-${String(x.fecha.getMonth() + 1).padStart(2, '0')}-${String(x.fecha.getDate()).padStart(2, '0')}`)
            const urgente = dias !== null && dias >= 0 && dias < 7
            const cerrado = dias !== null && dias < 0
            return (
              <li key={c.id + x.k}>
                <span className={`fecha-chip ${urgente ? 'urgente' : ''} ${cerrado ? 'cerrado' : ''}`}>
                  <b>{x.fecha.getDate()}</b>{MESES[x.fecha.getMonth()].slice(0, 3)}
                </span>
                <a href={`#/curso/${encodeURIComponent(c.id)}`}>{c.titulo}</a>
              </li>
            )
          }))}
        </ul>
      )}
    </section>
  )
}

const COLORES_ESTADO = ['#2563eb', '#7c3aed', '#ea580c', '#16a34a', '#0d9488', '#0a66c2']
const ICONOS_ESTADO = ['★', '✍', '▶', '✓', '⬇', 'in']

/** Últimos cambios de estado en Mis cursos */
export function ActividadReciente({ cat, prog, max = 6 }: { cat: Catalogo; prog: ApiProgreso; max?: number }) {
  const titulos = new Map((cat.cursos ?? []).map((c) => [c.id, txt(c.titulo)]))
  const eventos = Object.entries(prog.progreso)
    .flatMap(([id, p]) => Object.entries(p.historial).map(([estado, fecha]) => ({ id, estado, fecha: fecha as string })))
    .filter((e) => e.fecha)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, max)

  return (
    <section className="widget">
      <div className="widget-titulo">
        <h3>Actividad reciente</h3>
        <a href="#/mis-cursos">Ver todo</a>
      </div>
      {eventos.length === 0 ? (
        <p className="ayuda">Aún no hay actividad. Guarda un curso para empezar a seguirlo.</p>
      ) : (
        <ol className="timeline">
          {eventos.map((e, i) => {
            const n = ESTADOS_PERSONALES.indexOf(e.estado as (typeof ESTADOS_PERSONALES)[number])
            const f = new Date(e.fecha)
            return (
              <li key={i}>
                <span className="tl-hora">
                  {f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                  <small>{f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</small>
                </span>
                <a className="tl-tarjeta" href={`#/curso/${encodeURIComponent(e.id)}`}>
                  <span className="tl-icono" style={{ background: COLORES_ESTADO[n] ?? '#64748b' }}>{ICONOS_ESTADO[n] ?? '•'}</span>
                  <span>
                    <small>{e.estado}</small>
                    <strong>{titulos.get(e.id) ?? e.id}</strong>
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

/** Número de convocatorias abiertas que cierran en menos de 7 días */
export function urgentes(cat: Catalogo): number {
  return cursosVisibles(cat).filter((c) => {
    const d = diasHasta(c.plazo_inscripcion)
    return d !== null && d >= 0 && d < 7 && !estaCerrado(c)
  }).length
}
