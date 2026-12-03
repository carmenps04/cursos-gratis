import { useMemo, useState } from 'react'
import type { Catalogo, Curso } from '../tipos'
import type { ApiProgreso } from '../progreso'
import {
  cursosVisibles, diasHasta, estaCerrado, etiquetaEstado, etiquetaIdioma, etiquetaNivel,
  etiquetaTema, etiquetaTipoCert, mapaPlataformas, nombrePlataforma, ordenarCursos,
} from '../datos'
import { TarjetaCurso } from '../componentes'
import { ActividadReciente, CalendarioPlazos } from '../PanelLateral'
import { IcoCalendario, IcoExplorar, IcoFiltro, IcoMisCursos } from '../Iconos'

type Filtros = {
  tema: string
  plataforma: string
  tipo: string
  verGratis: boolean
  idioma: string
  nivel: string
  estado: string
  verCerrados: boolean
  verOfertas: boolean
}

const INICIAL: Filtros = {
  tema: '', plataforma: '', tipo: '', verGratis: true, idioma: '', nivel: '', estado: '',
  verCerrados: false, verOfertas: false,
}

type Pestana = 'todos' | 'guardados' | 'plazo'
type Orden = 'plazo' | 'horas' | 'valoracion' | 'titulo'

const ORDENES: [Orden, string][] = [['plazo', 'Plazo más cercano'], ['horas', 'Menos horas'], ['valoracion', 'Mejor valoración'], ['titulo', 'Título (A-Z)']]

const horasDe = (c: Curso) => (typeof c.horas === 'number' ? c.horas : Infinity)
const ORDENAR: Record<Orden, (a: Curso, b: Curso) => number> = {
  plazo: ordenarCursos,
  horas: (a, b) => horasDe(a) - horasDe(b) || ordenarCursos(a, b),
  valoracion: (a, b) => (b.valoracion ?? 0) - (a.valoracion ?? 0) || (b.resenas ?? 0) - (a.resenas ?? 0) || ordenarCursos(a, b),
  titulo: (a, b) => (a.titulo ?? '').localeCompare(b.titulo ?? '', 'es'),
}

// Los cursos de pago (oferta_pago y pago) nunca se mezclan con lo gratuito
const esDePago = (c: Curso) => c.coste_certificado === 'oferta_pago' || c.coste_certificado === 'pago'

const unicos = (xs: (string | null | undefined)[]) =>
  [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'es'))

const normal = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Explorar({ cat, prog, texto }: { cat: Catalogo; prog: ApiProgreso; texto: string }) {
  const [f, setF] = useState<Filtros>(INICIAL)
  const [pestana, setPestana] = useState<Pestana>('todos')
  const [verFiltros, setVerFiltros] = useState(false)
  const [orden, setOrden] = useState<Orden>('plazo')
  const set = <K extends keyof Filtros>(k: K, v: Filtros[K]) => setF((x) => ({ ...x, [k]: v }))

  const plataformas = useMemo(() => mapaPlataformas(cat), [cat])
  const base = useMemo(() => cursosVisibles(cat), [cat])

  const temasRapidos = useMemo(() => {
    const n = new Map<string, number>()
    base.forEach((c) => (c.temas ?? []).forEach((t) => n.set(t, (n.get(t) ?? 0) + 1)))
    return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [base])

  const opciones = useMemo(() => ({
    temas: unicos(base.flatMap((c) => c.temas ?? [])).sort((a, b) => etiquetaTema(a).localeCompare(etiquetaTema(b), 'es')),
    plataformas: unicos(base.map((c) => c.plataforma)),
    tipos: unicos([...Object.keys(cat.leyenda?.tipo_certificado ?? {}), ...base.map((c) => c.tipo_certificado)]),
    idiomas: unicos(base.flatMap((c) => c.idiomas ?? [])),
    niveles: unicos(base.map((c) => c.nivel)),
    estados: unicos([...Object.keys(cat.leyenda?.estado ?? {}), ...base.map((c) => c.estado)]),
  }), [base, cat])

  const pasaComunes = (c: Curso) => {
    if (texto) {
      const q = normal(texto)
      const hay = normal([c.titulo ?? '', c.resumen ?? '', nombrePlataforma(c.plataforma, plataformas), c.plataforma ?? '', ...(c.temas ?? []).map(etiquetaTema), ...(c.temas ?? [])].join(' '))
      if (!q.split(/\s+/).every((p) => hay.includes(p))) return false
    }
    if (f.tema && !(c.temas ?? []).includes(f.tema)) return false
    if (f.plataforma && c.plataforma !== f.plataforma) return false
    if (f.tipo && c.tipo_certificado !== f.tipo) return false
    if (f.idioma && !(c.idiomas ?? []).includes(f.idioma)) return false
    if (f.nivel && c.nivel !== f.nivel) return false
    if (f.estado && c.estado !== f.estado) return false
    if (!f.verCerrados && estaCerrado(c)) return false
    if (pestana === 'guardados' && !prog.progreso[c.id]) return false
    if (pestana === 'plazo' && !c.plazo_inscripcion) return false
    return true
  }

  const gratuitos = !f.verGratis ? [] : base
    .filter((c) => !esDePago(c))
    .filter(pasaComunes)
    .sort(ORDENAR[orden])

  const ofertas = f.verOfertas
    ? base.filter(esDePago).filter(pasaComunes).sort(ORDENAR[orden === 'plazo' ? 'valoracion' : orden])
    : []
  const nOfertas = base.filter(esDePago).length
  const nGratuitos = base.filter((c) => !esDePago(c)).length
  const nCerrados = base.filter(estaCerrado).length

  // Datos de las tarjetas de resumen
  const nGratis = base.filter((c) => c.coste_certificado === 'gratis' && !estaCerrado(c)).length
  const nSeguimiento = Object.keys(prog.progreso).length
  const nAbiertas = base.filter((c) => c.estado === 'convocatoria' && !estaCerrado(c)).length
  const proxima = base
    .filter((c) => { const d = diasHasta(c.plazo_inscripcion); return d !== null && d >= 0 })
    .sort(ordenarCursos)[0]
  const diasProxima = proxima ? diasHasta(proxima.plazo_inscripcion) : null
  const nGuardados = base.filter((c) => prog.progreso[c.id]).length
  const nConPlazo = base.filter((c) => c.plazo_inscripcion).length

  const activos = [f.tema, f.plataforma, f.tipo, f.idioma, f.nivel, f.estado].filter(Boolean).length
    + (f.verGratis ? 0 : 1) + (f.verCerrados ? 1 : 0) + (f.verOfertas ? 1 : 0)

  const Select = ({ k, etiqueta, valores, mostrar }: { k: 'tema' | 'plataforma' | 'tipo' | 'idioma' | 'nivel' | 'estado'; etiqueta: string; valores: string[]; mostrar: (v: string) => string }) => (
    <label className="campo" key={k}>
      <span>{etiqueta}</span>
      <select value={f[k]} onChange={(e) => set(k, e.target.value)}>
        <option value="">Todos</option>
        {valores.map((v) => <option key={v} value={v}>{mostrar(v)}</option>)}
      </select>
    </label>
  )

  return (
    <div className="dashboard">
      <div className="dashboard-centro">
        <div className="stats">
          <a href="#/" className="stat naranja" onClick={(e) => { e.preventDefault(); setPestana('todos') }}>
            <span className="stat-titulo"><span className="stat-ico"><IcoExplorar size={14} /></span>Gratis con certificado</span>
            <strong>{nGratis}</strong>
            <span className="stat-pie">cursos disponibles</span>
          </a>
          <a href="#/mis-cursos" className="stat verde">
            <span className="stat-titulo"><span className="stat-ico"><IcoMisCursos size={14} /></span>Mis cursos</span>
            <strong>{nSeguimiento}</strong>
            <span className="stat-pie">en seguimiento</span>
          </a>
          <a href="#/convocatorias" className="stat azul">
            <span className="stat-titulo"><span className="stat-ico"><IcoCalendario size={14} /></span>Convocatorias</span>
            <strong>{nAbiertas}</strong>
            <span className="stat-pie">
              {diasProxima !== null && diasProxima !== undefined ? `próximo cierre en ${diasProxima} ${diasProxima === 1 ? 'día' : 'días'}` : 'abiertas'}
            </span>
          </a>
        </div>

        <div className="seccion-titulo">
          <h1>Cursos</h1>
          <span className="contador">{gratuitos.length} {gratuitos.length === 1 ? 'curso' : 'cursos'}</span>
        </div>

        <div className="pestanas-fila">
          <div className="pestanas" role="tablist">
            {([['todos', 'Todos'], ['guardados', `Guardados (${nGuardados})`], ['plazo', `Con plazo (${nConPlazo})`]] as [Pestana, string][]).map(([p, t]) => (
              <button key={p} role="tab" aria-selected={pestana === p} className={pestana === p ? 'activa' : ''} onClick={() => setPestana(p)}>{t}</button>
            ))}
          </div>
          <button className={`btn-filtros ${verFiltros || activos ? 'activo' : ''}`} onClick={() => setVerFiltros(!verFiltros)} aria-expanded={verFiltros}>
            <IcoFiltro size={16} /> Filtros{activos ? ` (${activos})` : ''}
          </button>
        </div>

        <div className="temas-rapidos" role="group" aria-label="Filtrar por tema">
          <button className={!f.tema ? 'activo' : ''} onClick={() => set('tema', '')}>Todos los temas</button>
          {temasRapidos.map((t) => (
            <button key={t} className={f.tema === t ? 'activo' : ''} onClick={() => set('tema', f.tema === t ? '' : t)}>{etiquetaTema(t)}</button>
          ))}
        </div>

        <label className="ordenar">
          <span>Ordenar por</span>
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
            {ORDENES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>

        {verFiltros && (
          <div className="filtros">
            <div className="rejilla-filtros">
              {Select({ k: 'tema', etiqueta: 'Tema', valores: opciones.temas, mostrar: etiquetaTema })}
              {Select({ k: 'plataforma', etiqueta: 'Plataforma', valores: opciones.plataformas, mostrar: (v) => nombrePlataforma(v, plataformas) })}
              {Select({ k: 'tipo', etiqueta: 'Tipo de certificado', valores: opciones.tipos, mostrar: etiquetaTipoCert })}
              {Select({ k: 'idioma', etiqueta: 'Idioma', valores: opciones.idiomas, mostrar: etiquetaIdioma })}
              {Select({ k: 'nivel', etiqueta: 'Nivel', valores: opciones.niveles, mostrar: etiquetaNivel })}
              {Select({ k: 'estado', etiqueta: 'Estado', valores: opciones.estados, mostrar: etiquetaEstado })}
            </div>
            <fieldset className="costes">
              <legend>Coste</legend>
              <label className="chip-check" title="Todos los cursos gratuitos (también los que piden cupón o solicitud)">
                <input type="checkbox" checked={f.verGratis} onChange={(e) => set('verGratis', e.target.checked)} />
                Gratis ({nGratuitos})
              </label>
              <label className="chip-check oferta" title="Se muestran en una sección aparte, nunca mezclados con los gratis">
                <input type="checkbox" checked={f.verOfertas} onChange={(e) => set('verOfertas', e.target.checked)} />
                De pago ({nOfertas})
              </label>
            </fieldset>
            <div className="interruptores">
              <label className="chip-check">
                <input type="checkbox" checked={f.verCerrados} onChange={(e) => set('verCerrados', e.target.checked)} />
                Mostrar convocatorias cerradas ({nCerrados})
              </label>
            </div>
            {activos > 0 && <button className="btn-secundario" onClick={() => setF(INICIAL)}>Restablecer filtros</button>}
          </div>
        )}

        {!f.verGratis ? (!f.verOfertas && <p className="vacio">Marca «Gratis» o «De pago» en Filtros para ver cursos.</p>) : gratuitos.length === 0 ? (
          <p className="vacio">
            {pestana === 'guardados' && nGuardados === 0 ? 'Aún no has guardado ningún curso. Pulsa el marcador de una tarjeta para guardarlo.' : 'No hay cursos con estos filtros.'}
          </p>
        ) : (
          <div className="lista">
            {gratuitos.map((c) => <TarjetaCurso key={c.id} curso={c} cat={cat} plataformas={plataformas} prog={prog} />)}
          </div>
        )}

        {f.verOfertas && (
          <section className="bloque-ofertas">
            <h2>Cursos de pago</h2>
            <p className="ayuda">No son gratuitos: el certificado de Udemy solo se obtiene pagando el curso o con un cupón del 100 %. Solo se incluyen cursos muy bien valorados. </p>
            {ofertas.length === 0 ? (
              <p className="vacio">No hay cursos de pago con estos filtros.</p>
            ) : (
              <div className="lista">
                {ofertas.map((c) => <TarjetaCurso key={c.id} curso={c} cat={cat} plataformas={plataformas} prog={prog} />)}
              </div>
            )}
          </section>
        )}
      </div>

      <aside className="dashboard-derecha">
        <CalendarioPlazos cat={cat} />
        <ActividadReciente cat={cat} prog={prog} />
      </aside>
    </div>
  )
}
