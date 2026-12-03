import { useMemo, useState } from 'react'
import type { Catalogo } from '../tipos'
import type { ApiProgreso } from '../progreso'
import {
  cursosVisibles, estaCerrado, etiquetaCoste, etiquetaEstado, etiquetaIdioma, etiquetaNivel,
  etiquetaTema, etiquetaTipoCert, mapaPlataformas, nombrePlataforma, ordenarCursos,
} from '../datos'
import { TarjetaCurso } from '../componentes'

type Filtros = {
  texto: string
  tema: string
  plataforma: string
  tipo: string
  costes: string[]
  idioma: string
  nivel: string
  estado: string
  verCerrados: boolean
  verOfertas: boolean
}

const INICIAL: Filtros = {
  texto: '', tema: '', plataforma: '', tipo: '', costes: ['gratis'], idioma: '', nivel: '', estado: '',
  verCerrados: false, verOfertas: false,
}

const unicos = (xs: (string | null | undefined)[]) =>
  [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'es'))

const normal = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Explorar({ cat, prog }: { cat: Catalogo; prog: ApiProgreso }) {
  const [f, setF] = useState<Filtros>(INICIAL)
  const set = <K extends keyof Filtros>(k: K, v: Filtros[K]) => setF((x) => ({ ...x, [k]: v }))

  const plataformas = useMemo(() => mapaPlataformas(cat), [cat])
  const base = useMemo(() => cursosVisibles(cat), [cat])

  const opciones = useMemo(() => ({
    temas: unicos(base.flatMap((c) => c.temas ?? [])).sort((a, b) => etiquetaTema(a).localeCompare(etiquetaTema(b), 'es')),
    plataformas: unicos(base.map((c) => c.plataforma)),
    tipos: unicos([...Object.keys(cat.leyenda?.tipo_certificado ?? {}), ...base.map((c) => c.tipo_certificado)]),
    // oferta_pago tiene su propio filtro y nunca se mezcla con lo gratuito
    costes: unicos([...Object.keys(cat.leyenda?.coste_certificado ?? {}), ...base.map((c) => c.coste_certificado)]).filter((c) => c !== 'oferta_pago'),
    idiomas: unicos(base.flatMap((c) => c.idiomas ?? [])),
    niveles: unicos(base.map((c) => c.nivel)),
    estados: unicos([...Object.keys(cat.leyenda?.estado ?? {}), ...base.map((c) => c.estado)]),
  }), [base, cat])

  const pasaComunes = (c: (typeof base)[number]) => {
    if (f.texto) {
      const q = normal(f.texto)
      const hay = normal([c.titulo ?? '', nombrePlataforma(c.plataforma, plataformas), c.plataforma ?? '', ...(c.temas ?? []).map(etiquetaTema), ...(c.temas ?? [])].join(' '))
      if (!q.split(/\s+/).every((p) => hay.includes(p))) return false
    }
    if (f.tema && !(c.temas ?? []).includes(f.tema)) return false
    if (f.plataforma && c.plataforma !== f.plataforma) return false
    if (f.tipo && c.tipo_certificado !== f.tipo) return false
    if (f.idioma && !(c.idiomas ?? []).includes(f.idioma)) return false
    if (f.nivel && c.nivel !== f.nivel) return false
    if (f.estado && c.estado !== f.estado) return false
    if (!f.verCerrados && estaCerrado(c)) return false
    return true
  }

  const gratuitos = base
    .filter((c) => c.coste_certificado !== 'oferta_pago')
    .filter((c) => f.costes.includes(c.coste_certificado ?? ''))
    .filter(pasaComunes)
    .sort(ordenarCursos)

  const ofertas = f.verOfertas
    ? base.filter((c) => c.coste_certificado === 'oferta_pago').filter(pasaComunes).sort(ordenarCursos)
    : []
  const nOfertas = base.filter((c) => c.coste_certificado === 'oferta_pago').length
  const nCerrados = base.filter(estaCerrado).length

  const activos = [f.tema, f.plataforma, f.tipo, f.idioma, f.nivel, f.estado].filter(Boolean).length
    + (f.costes.length === 1 && f.costes[0] === 'gratis' ? 0 : 1) + (f.verCerrados ? 1 : 0) + (f.verOfertas ? 1 : 0)

  const Select = ({ k, etiqueta, valores, mostrar }: { k: 'tema' | 'plataforma' | 'tipo' | 'idioma' | 'nivel' | 'estado'; etiqueta: string; valores: string[]; mostrar: (v: string) => string }) => (
    <label className="campo">
      <span>{etiqueta}</span>
      <select value={f[k]} onChange={(e) => set(k, e.target.value)}>
        <option value="">Todos</option>
        {valores.map((v) => <option key={v} value={v}>{mostrar(v)}</option>)}
      </select>
    </label>
  )

  return (
    <section>
      <div className="buscador">
        <input
          type="search"
          placeholder="Buscar por título, plataforma o tema…"
          value={f.texto}
          onChange={(e) => set('texto', e.target.value)}
          aria-label="Buscar cursos"
        />
      </div>

      <details className="filtros" open={typeof window !== 'undefined' && window.innerWidth >= 900}>
        <summary>Filtros{activos ? ` (${activos} activos)` : ''}</summary>
        <div className="rejilla-filtros">
          {Select({ k: "tema", etiqueta: "Tema", valores: opciones.temas, mostrar: etiquetaTema })}
          {Select({ k: "plataforma", etiqueta: "Plataforma", valores: opciones.plataformas, mostrar: (v) => nombrePlataforma(v, plataformas) })}
          {Select({ k: "tipo", etiqueta: "Tipo de certificado", valores: opciones.tipos, mostrar: etiquetaTipoCert })}
          {Select({ k: "idioma", etiqueta: "Idioma", valores: opciones.idiomas, mostrar: etiquetaIdioma })}
          {Select({ k: "nivel", etiqueta: "Nivel", valores: opciones.niveles, mostrar: etiquetaNivel })}
          {Select({ k: "estado", etiqueta: "Estado", valores: opciones.estados, mostrar: etiquetaEstado })}
        </div>
        <fieldset className="costes">
          <legend>Coste del certificado</legend>
          {opciones.costes.map((c) => (
            <label key={c} className="chip-check" title={cat.leyenda?.coste_certificado?.[c] ?? ''}>
              <input
                type="checkbox"
                checked={f.costes.includes(c)}
                onChange={(e) => set('costes', e.target.checked ? [...f.costes, c] : f.costes.filter((x) => x !== c))}
              />
              {etiquetaCoste(c)}
            </label>
          ))}
        </fieldset>
        <div className="interruptores">
          <label className="chip-check">
            <input type="checkbox" checked={f.verCerrados} onChange={(e) => set('verCerrados', e.target.checked)} />
            Mostrar convocatorias cerradas ({nCerrados})
          </label>
          <label className="chip-check oferta">
            <input type="checkbox" checked={f.verOfertas} onChange={(e) => set('verOfertas', e.target.checked)} />
            Ver ofertas de pago aparte ({nOfertas})
          </label>
        </div>
        {activos > 0 && <button className="btn-secundario" onClick={() => setF({ ...INICIAL, texto: f.texto })}>Restablecer filtros</button>}
      </details>

      <p className="contador">{gratuitos.length} {gratuitos.length === 1 ? 'curso' : 'cursos'}</p>
      {gratuitos.length === 0 ? (
        <p className="vacio">No hay cursos con estos filtros.</p>
      ) : (
        <div className="lista">
          {gratuitos.map((c) => <TarjetaCurso key={c.id} curso={c} cat={cat} plataformas={plataformas} prog={prog} />)}
        </div>
      )}

      {f.verOfertas && (
        <section className="bloque-ofertas">
          <h2>Ofertas de pago</h2>
          <p className="ayuda">No son gratuitas. Se muestran separadas para no mezclarlas con lo gratis.</p>
          {ofertas.length === 0 ? (
            <p className="vacio">Ahora mismo no hay ofertas de pago en el catálogo.</p>
          ) : (
            <div className="lista">
              {ofertas.map((c) => <TarjetaCurso key={c.id} curso={c} cat={cat} plataformas={plataformas} prog={prog} />)}
            </div>
          )}
        </section>
      )}
    </section>
  )
}
