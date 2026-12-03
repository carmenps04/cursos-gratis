import type { Catalogo, Curso, Plataforma } from './tipos'
import type { ApiProgreso } from './progreso'
import {
  diasHasta, estaCerrado, etiquetaCoste, etiquetaIdioma, etiquetaTipoCert, fmtFecha,
  nombrePlataforma, SIN_DATO, textoLeyenda, txt,
} from './datos'

export function EtiquetaCert({ cat, tipo }: { cat: Catalogo; tipo?: string | null }) {
  const clase = tipo ? `cert cert-${tipo}` : 'cert cert-sin'
  return (
    <span className={clase} title={textoLeyenda(cat, 'tipo_certificado', tipo) ?? ''}>
      {etiquetaTipoCert(tipo)}
    </span>
  )
}

export function EtiquetaPrecio({ curso }: { curso: Curso }) {
  if (curso.coste_certificado !== 'oferta_pago' && curso.coste_certificado !== 'pago') return null
  const precio = curso.precio
  const texto = precio === null || precio === undefined || precio === '' ? SIN_DATO : typeof precio === 'number' ? `${precio} €` : precio
  return <span className="precio">💶 {etiquetaCoste(curso.coste_certificado)} · {texto}</span>
}

export function EtiquetaPlazo({ curso }: { curso: Curso }) {
  const dias = diasHasta(curso.plazo_inscripcion)
  if (dias === null) return null
  if (estaCerrado(curso)) return <span className="plazo cerrado">Cerrado</span>
  const urgente = dias < 7
  return (
    <span className={`plazo ${urgente ? 'urgente' : ''}`}>
      {urgente ? '⚠️ ' : ''}Cierra {fmtFecha(curso.plazo_inscripcion)}
      {' '}({dias === 0 ? 'hoy' : dias === 1 ? 'mañana' : `${dias} días`})
    </span>
  )
}

export function horasTexto(h: unknown) {
  return typeof h === 'number' ? `${h} h` : `Horas: ${SIN_DATO}`
}

export function idiomasTexto(c: Curso) {
  return c.idiomas && c.idiomas.length ? c.idiomas.map(etiquetaIdioma).join(', ') : `Idioma: ${SIN_DATO}`
}

export function TarjetaCurso({
  curso, cat, plataformas, prog,
}: {
  curso: Curso
  cat: Catalogo
  plataformas: Map<string, Plataforma>
  prog: ApiProgreso
}) {
  const guardado = prog.progreso[curso.id]
  return (
    <article className={`tarjeta ${estaCerrado(curso) ? 'es-cerrado' : ''}`}>
      <a className="tarjeta-enlace" href={`#/curso/${encodeURIComponent(curso.id)}`}>
        <h3>{txt(curso.titulo)}</h3>
        <p className="plataforma">{nombrePlataforma(curso.plataforma, plataformas)}</p>
        <div className="meta">
          <span>⏱ {horasTexto(curso.horas)}</span>
          <span>🌐 {idiomasTexto(curso)}</span>
        </div>
        <div className="etiquetas">
          <EtiquetaCert cat={cat} tipo={curso.tipo_certificado} />
          {curso.coste_certificado && curso.coste_certificado !== 'gratis' && curso.coste_certificado !== 'oferta_pago' && (
            <span className="coste">{etiquetaCoste(curso.coste_certificado)}</span>
          )}
          <EtiquetaPrecio curso={curso} />
          <EtiquetaPlazo curso={curso} />
        </div>
      </a>
      <footer>
        <small>Verificado el {fmtFecha(curso.verificado_el)}</small>
        <button
          className={`btn-guardar ${guardado ? 'activo' : ''}`}
          onClick={() => prog.cambiarEstado(curso.id, guardado ? null : 'Guardado')}
          aria-pressed={!!guardado}
          title={guardado ? `En Mis cursos: ${guardado.estado}. Pulsa para quitar` : 'Guardar en Mis cursos'}
        >
          {guardado ? `★ ${guardado.estado}` : '☆ Guardar'}
        </button>
      </footer>
    </article>
  )
}
