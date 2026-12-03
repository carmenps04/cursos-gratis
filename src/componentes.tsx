import type { Catalogo, Curso, Plataforma } from './tipos'
import type { ApiProgreso } from './progreso'
import {
  diasHasta, estaCerrado, etiquetaCoste, etiquetaIdioma, etiquetaTema, etiquetaTipoCert, fmtFecha,
  nombrePlataforma, SIN_DATO, textoLeyenda, txt,
} from './datos'
import { estiloPortada, iniciales } from './visual'
import { IcoGuardar, IcoMundo, IcoReloj, IcoVerificado } from './Iconos'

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
  const texto = precio === null || precio === undefined || precio === '' ? (curso.coste_certificado === 'pago' ? 'precio variable' : SIN_DATO) : typeof precio === 'number' ? `${precio} €` : precio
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

export function Valoracion({ curso }: { curso: Curso }) {
  if (typeof curso.valoracion !== 'number') return null
  return (
    <span className="valoracion" title="Valoración de los alumnos en la plataforma">
      <span aria-hidden>★</span> {curso.valoracion.toLocaleString('es-ES', { minimumFractionDigits: 1 })}
      {typeof curso.resenas === 'number' && <small> ({curso.resenas.toLocaleString('es-ES')} valoraciones)</small>}
    </span>
  )
}

export function horasTexto(h: unknown) {
  return typeof h === 'number' ? `${h} h` : `Horas: ${SIN_DATO}`
}

export function idiomasTexto(c: Curso) {
  return c.idiomas && c.idiomas.length ? c.idiomas.map(etiquetaIdioma).join(', ') : `Idioma: ${SIN_DATO}`
}

/** Portada generada a partir del tema principal (el catálogo no trae imágenes) */
export function Portada({ curso, plataformas, grande }: { curso: Curso; plataformas: Map<string, Plataforma>; grande?: boolean }) {
  const e = estiloPortada(curso.temas)
  return (
    <div className={`portada ${grande ? 'grande' : ''}`} style={{ background: `linear-gradient(135deg, ${e.de}, ${e.a})` }}>
      <span className="portada-icono" aria-hidden>{e.icono}</span>
      <span className="portada-plataforma">{nombrePlataforma(curso.plataforma, plataformas)}</span>
      {curso.temas && curso.temas.length > 0 && <span className="portada-tema">{etiquetaTema(curso.temas[0])}</span>}
    </div>
  )
}

export function TarjetaCurso({
  curso, cat, plataformas, prog, pie,
}: {
  curso: Curso
  cat: Catalogo
  plataformas: Map<string, Plataforma>
  prog: ApiProgreso
  pie?: React.ReactNode
}) {
  const guardado = prog.progreso[curso.id]
  const nombre = nombrePlataforma(curso.plataforma, plataformas)
  return (
    <article className={`tarjeta ${estaCerrado(curso) ? 'es-cerrado' : ''}`}>
      <a className="tarjeta-enlace" href={`#/curso/${encodeURIComponent(curso.id)}`}>
        <Portada curso={curso} plataformas={plataformas} />
        <div className="tarjeta-cuerpo">
          <h3>{txt(curso.titulo)}</h3>
          <div className="autor">
            <span className="avatar">{iniciales(nombre)}</span>
            <span className="autor-nombre">{nombre}</span>
            {curso.verificado_el && <IcoVerificado className="ico-verificado" />}
          </div>
          <Valoracion curso={curso} />
          <div className="meta">
            <span><IcoReloj size={14} /> {horasTexto(curso.horas)}</span>
            <span><IcoMundo size={14} /> {idiomasTexto(curso)}</span>
          </div>
          <div className="etiquetas">
            <EtiquetaCert cat={cat} tipo={curso.tipo_certificado} />
            {curso.coste_certificado && curso.coste_certificado !== 'gratis' && curso.coste_certificado !== 'oferta_pago' && curso.coste_certificado !== 'pago' && (
              <span className="coste">{etiquetaCoste(curso.coste_certificado)}</span>
            )}
            <EtiquetaPrecio curso={curso} />
            <EtiquetaPlazo curso={curso} />
          </div>
          <small className="verificado">Verificado el {fmtFecha(curso.verificado_el)}</small>
        </div>
      </a>
      {pie && <div className="tarjeta-pie">{pie}</div>}
      <button
        className={`btn-guardar ${guardado ? 'activo' : ''}`}
        onClick={() => prog.cambiarEstado(curso.id, guardado ? null : 'Guardado')}
        aria-pressed={!!guardado}
        aria-label={guardado ? `En Mis cursos (${guardado.estado}). Quitar` : 'Guardar en Mis cursos'}
        title={guardado ? `En Mis cursos: ${guardado.estado}. Pulsa para quitar` : 'Guardar en Mis cursos'}
      >
        <IcoGuardar size={18} lleno={!!guardado} />
      </button>
    </article>
  )
}
