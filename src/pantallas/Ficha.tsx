import type { Catalogo } from '../tipos'
import { ESTADOS_PERSONALES, type EstadoPersonal } from '../tipos'
import type { ApiProgreso } from '../progreso'
import {
  estaCerrado, etiquetaCoste, etiquetaEstado, etiquetaNivel, etiquetaTema, fmtFecha,
  mapaPlataformas, nombrePlataforma, textoLeyenda, txt, SIN_DATO,
} from '../datos'
import { EtiquetaCert, EtiquetaPlazo, EtiquetaPrecio, Portada, Valoracion, horasTexto, idiomasTexto } from '../componentes'
import { EditorProgreso } from './MisCursos'
import { AnadirCalendario } from '../Calendario'

export default function Ficha({ id, cat, prog }: { id: string; cat: Catalogo; prog: ApiProgreso }) {
  const curso = (cat.cursos ?? []).find((c) => c.id === id)
  const plataformas = mapaPlataformas(cat)

  if (!curso) {
    return (
      <section>
        <p className="vacio">No se ha encontrado este curso en el catálogo.</p>
        <a href="#/" className="btn-secundario">← Volver a Explorar</a>
      </section>
    )
  }

  const plat = curso.plataforma ? plataformas.get(curso.plataforma) : undefined
  const exacta = curso.url_exacta !== false
  const enlace = curso.url || plat?.url || null
  const p = prog.progreso[curso.id]

  const filas: [string, React.ReactNode][] = [
    ['Plataforma', nombrePlataforma(curso.plataforma, plataformas)],
    ['Temas', curso.temas?.length ? curso.temas.map(etiquetaTema).join(', ') : SIN_DATO],
    ['Idiomas', idiomasTexto(curso).replace(`Idioma: ${SIN_DATO}`, SIN_DATO)],
    ['Horas', typeof curso.horas === 'number' ? horasTexto(curso.horas) : SIN_DATO],
    ['Nivel', etiquetaNivel(curso.nivel)],
    ['Tipo de certificado', textoLeyenda(cat, 'tipo_certificado', curso.tipo_certificado) ?? txt(curso.tipo_certificado)],
    ['Coste del certificado', curso.coste_certificado
      ? `${etiquetaCoste(curso.coste_certificado)}${textoLeyenda(cat, 'coste_certificado', curso.coste_certificado) ? ` — ${textoLeyenda(cat, 'coste_certificado', curso.coste_certificado)}` : ''}`
      : SIN_DATO],
    ['Estado', curso.estado
      ? `${etiquetaEstado(curso.estado)}${textoLeyenda(cat, 'estado', curso.estado) ? ` — ${textoLeyenda(cat, 'estado', curso.estado)}` : ''}`
      : SIN_DATO],
    ['Plazo de inscripción', curso.plazo_inscripcion ? <>{fmtFecha(curso.plazo_inscripcion)}{estaCerrado(curso) && <span className="plazo cerrado"> Cerrado</span>}</> : SIN_DATO],
    ['Requisitos', txt(curso.requisitos)],
    ['Notas', txt(curso.notas)],
    ['Verificado el', fmtFecha(curso.verificado_el)],
  ]
  if (typeof curso.valoracion === 'number') filas.splice(1, 0, ['Valoración', <Valoracion curso={curso} />])
  if (plat?.condiciones) filas.push(['Condiciones de la plataforma', plat.condiciones])

  return (
    <article className="ficha">
      <a href="#/" className="volver" onClick={(e) => { if (history.length > 1) { e.preventDefault(); history.back() } }}>← Volver</a>
      <Portada curso={curso} plataformas={plataformas} grande />
      <h2>{txt(curso.titulo)}</h2>
      <div className="etiquetas">
        <EtiquetaCert cat={cat} tipo={curso.tipo_certificado} />
        <EtiquetaPrecio curso={curso} />
        <EtiquetaPlazo curso={curso} />
      </div>

      {enlace ? (
        <a className="btn-principal" href={enlace} target="_blank" rel="noopener noreferrer">
          {exacta ? 'Ir al curso' : 'Ir a la plataforma'} ↗
        </a>
      ) : (
        <p className="ayuda">Enlace: {SIN_DATO}</p>
      )}
      <AnadirCalendario curso={curso} />
      {!exacta && <p className="ayuda">El enlace lleva a la plataforma; busca allí el curso por su título.</p>}

      <section className="resumen-curso">
        <h3>De qué trata</h3>
        <p>{txt(curso.resumen)}</p>
      </section>

      <h3 className="ficha-sub">Datos del curso</h3>
      <dl className="datos">
        {filas.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <section className="panel">
        <h3>Mi seguimiento</h3>
        <label className="campo">
          <span>Estado personal</span>
          <select
            value={p?.estado ?? ''}
            onChange={(e) => prog.cambiarEstado(curso.id, (e.target.value || null) as EstadoPersonal | null)}
          >
            <option value="">— Sin guardar —</option>
            {ESTADOS_PERSONALES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        {p && <EditorProgreso id={curso.id} prog={prog} />}
      </section>
    </article>
  )
}
