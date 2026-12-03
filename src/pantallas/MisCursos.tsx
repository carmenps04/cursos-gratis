import { useRef, useState } from 'react'
import type { Catalogo } from '../tipos'
import { ESTADOS_PERSONALES, type EstadoPersonal } from '../tipos'
import type { ApiProgreso } from '../progreso'
import { mapaPlataformas, nombrePlataforma, txt } from '../datos'
import { ActividadReciente } from '../PanelLateral'

const TERMINADOS: EstadoPersonal[] = ['Terminado', 'Certificado descargado', 'Publicado en LinkedIn']

const CLAVE_META = 'cursos-gratis:meta:v1'

function leerMeta(): number {
  const n = Number(localStorage.getItem(CLAVE_META))
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 10
}

/** Meta anual de cursos terminados, con barra de progreso. Se guarda en este navegador. */
function MetaAnual({ hechos, anio }: { hechos: number; anio: number }) {
  const [meta, setMeta] = useState(leerMeta)
  const [editando, setEditando] = useState(false)
  const guardar = (v: number) => {
    const n = Math.min(500, Math.max(1, Math.round(v) || 1))
    setMeta(n)
    localStorage.setItem(CLAVE_META, String(n))
  }
  const pct = Math.min(100, Math.round((hechos / meta) * 100))
  const falta = Math.max(0, meta - hechos)
  return (
    <div className="meta-anual">
      <div className="meta-cabecera">
        <strong>Mi meta {anio}</strong>
        {editando ? (
          <label className="meta-editar">
            <input type="number" min={1} max={500} value={meta} onChange={(e) => guardar(Number(e.target.value))} aria-label="Cursos que quieres terminar este año" autoFocus onBlur={() => setEditando(false)} onKeyDown={(e) => e.key === 'Enter' && setEditando(false)} />
            <span>cursos</span>
          </label>
        ) : (
          <button className="btn-texto" onClick={() => setEditando(true)}>Cambiar meta</button>
        )}
      </div>
      <div className="meta-barra" role="progressbar" aria-valuemin={0} aria-valuemax={meta} aria-valuenow={hechos} aria-label={`${hechos} de ${meta} cursos terminados`}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="meta-texto">
        <strong>{hechos}</strong> de {meta} cursos terminados ({pct} %)
        {' · '}{falta === 0 ? '¡Meta cumplida! 🎉' : `te ${falta === 1 ? 'falta 1' : `faltan ${falta}`}`}
      </p>
    </div>
  )
}

const fmtDia = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export function EditorProgreso({ id, prog }: { id: string; prog: ApiProgreso }) {
  const p = prog.progreso[id]
  if (!p) return null
  const idx = ESTADOS_PERSONALES.indexOf(p.estado)
  return (
    <div className="editor">
      <ol className="linea-estados">
        {ESTADOS_PERSONALES.map((s, i) => (
          <li key={s} className={i <= idx ? 'hecho' : ''}>
            <button onClick={() => prog.cambiarEstado(id, s)} title={`Marcar como «${s}»`}>
              <span className="punto" />
              <span className="nombre">{s}</span>
              <span className="fecha">{p.historial[s] ? fmtDia(p.historial[s]) : ''}</span>
            </button>
          </li>
        ))}
      </ol>
      <label className="campo">
        <span>Enlace al certificado</span>
        <input
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={p.enlaceCertificado ?? ''}
          onChange={(e) => prog.actualizar(id, { enlaceCertificado: e.target.value })}
        />
      </label>
      {p.enlaceCertificado && /^https?:\/\//.test(p.enlaceCertificado) && (
        <a href={p.enlaceCertificado} target="_blank" rel="noopener noreferrer" className="enlace-cert">Abrir certificado ↗</a>
      )}
      <label className="campo">
        <span>Mis notas</span>
        <textarea rows={3} value={p.notas ?? ''} onChange={(e) => prog.actualizar(id, { notas: e.target.value })} />
      </label>
    </div>
  )
}

export default function MisCursos({ cat, prog }: { cat: Catalogo; prog: ApiProgreso }) {
  const plataformas = mapaPlataformas(cat)
  const cursos = new Map((cat.cursos ?? []).map((c) => [c.id, c]))
  const [abierto, setAbierto] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<EstadoPersonal | ''>('')
  const [msg, setMsg] = useState<string | null>(null)
  const inputArchivo = useRef<HTMLInputElement>(null)

  const anio = new Date().getFullYear()
  const entradas = Object.entries(prog.progreso)
  const terminadosAnio = entradas.filter(([, p]) => {
    if (!TERMINADOS.includes(p.estado)) return false
    const f = p.historial.Terminado
    return f ? new Date(f).getFullYear() === anio : false
  })
  const horas = terminadosAnio.reduce((s, [id]) => s + (typeof cursos.get(id)?.horas === 'number' ? (cursos.get(id)!.horas as number) : 0), 0)
  const sinHoras = terminadosAnio.filter(([id]) => typeof cursos.get(id)?.horas !== 'number').length

  const lista = entradas
    .filter(([, p]) => !filtro || p.estado === filtro)
    .sort(([, a], [, b]) => ESTADOS_PERSONALES.indexOf(a.estado) - ESTADOS_PERSONALES.indexOf(b.estado))

  const onImportar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (entradas.length && !confirm('Importar sustituirá tu progreso actual por el del archivo. ¿Continuar?')) return
    try {
      const n = await prog.importar(f)
      setMsg(`Importados ${n} cursos.`)
    } catch {
      setMsg('No se pudo leer el archivo. ¿Es una copia exportada desde esta app?')
    }
  }

  return (
    <div className="con-lateral">
    <section>
      <MetaAnual hechos={terminadosAnio.length} anio={anio} />

      <div className="resumen">
        <div><strong>{terminadosAnio.length}</strong><span>terminados en {anio}</span></div>
        <div><strong>{horas}</strong><span>horas en {anio}{sinHoras ? ` (${sinHoras} sin dato)` : ''}</span></div>
        <div><strong>{entradas.length}</strong><span>en seguimiento</span></div>
      </div>

      <div className="barra-acciones">
        <select value={filtro} onChange={(e) => setFiltro(e.target.value as EstadoPersonal | '')} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          {ESTADOS_PERSONALES.map((s) => (
            <option key={s} value={s}>{s} ({entradas.filter(([, p]) => p.estado === s).length})</option>
          ))}
        </select>
        <button className="btn-secundario" onClick={prog.exportar} disabled={!entradas.length}>Exportar copia</button>
        <button className="btn-secundario" onClick={() => inputArchivo.current?.click()}>Importar copia</button>
        <input ref={inputArchivo} type="file" accept="application/json,.json" hidden onChange={onImportar} />
      </div>
      {msg && <p className="aviso-ok">{msg}</p>}

      {lista.length === 0 ? (
        <p className="vacio">
          {entradas.length ? 'No hay cursos en este estado.' : <>Todavía no has guardado cursos. Pulsa «☆ Guardar» en <a href="#/">Explorar</a>.</>}
        </p>
      ) : (
        <div className="lista-mis">
          {lista.map(([id, p]) => {
            const c = cursos.get(id)
            const ab = abierto === id
            return (
              <article key={id} className="mi-curso">
                <header>
                  <div>
                    <a href={`#/curso/${encodeURIComponent(id)}`}><h3>{c ? txt(c.titulo) : id}</h3></a>
                    <p className="plataforma">
                      {c ? nombrePlataforma(c.plataforma, plataformas) : 'Ya no está en el catálogo'}
                      {c && typeof c.horas === 'number' ? ` · ${c.horas} h` : ''}
                    </p>
                  </div>
                  <span className={`estado-personal e${ESTADOS_PERSONALES.indexOf(p.estado)}`}>{p.estado}</span>
                </header>
                <button className="btn-texto" onClick={() => setAbierto(ab ? null : id)} aria-expanded={ab}>
                  {ab ? 'Ocultar detalles ▲' : 'Fechas, certificado y notas ▼'}
                </button>
                {ab && (
                  <>
                    <EditorProgreso id={id} prog={prog} />
                    <button className="btn-peligro" onClick={() => confirm('¿Quitar este curso de Mis cursos?') && prog.cambiarEstado(id, null)}>
                      Quitar de Mis cursos
                    </button>
                  </>
                )}
              </article>
            )
          })}
        </div>
      )}
      <p className="ayuda">Tu progreso se guarda solo en este navegador. Exporta una copia de vez en cuando.</p>
    </section>
    <aside><ActividadReciente cat={cat} prog={prog} max={10} /></aside>
    </div>
  )
}
