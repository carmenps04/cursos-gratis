import type { Catalogo } from '../tipos'
import type { ApiProgreso } from '../progreso'
import { aFecha, cursosVisibles, diasHasta, estaCerrado, mapaPlataformas, ordenarCursos } from '../datos'
import { TarjetaCurso } from '../componentes'
import { CalendarioPlazos } from '../PanelLateral'
import { AnadirCalendario } from '../Calendario'

export default function Convocatorias({ cat, prog }: { cat: Catalogo; prog: ApiProgreso }) {
  const plataformas = mapaPlataformas(cat)
  const conv = cursosVisibles(cat)
    .filter((c) => c.estado === 'convocatoria')
    .sort((a, b) => {
      // Abiertas primero (por fecha de cierre), sin fecha después, cerradas al final
      const ca = estaCerrado(a) ? 1 : 0
      const cb = estaCerrado(b) ? 1 : 0
      if (ca !== cb) return ca - cb
      return ordenarCursos(a, b)
    })
  const urgentes = conv.filter((c) => {
    const d = diasHasta(c.plazo_inscripcion)
    return d !== null && d >= 0 && d < 7
  })
  const sinFecha = conv.filter((c) => !aFecha(c.plazo_inscripcion)).length

  return (
    <div className="con-lateral">
    <section>
      <p className="ayuda">Cursos con plazas o plazo de inscripción, ordenados por fecha de cierre.</p>
      {urgentes.length > 0 && (
        <p className="aviso-urgente">⚠️ {urgentes.length === 1 ? 'Una convocatoria cierra' : `${urgentes.length} convocatorias cierran`} en menos de 7 días.</p>
      )}
      {sinFecha > 0 && <p className="ayuda">{sinFecha} sin fecha de cierre en el catálogo (Sin dato): revisa el plazo en su web.</p>}
      {conv.length === 0 ? (
        <p className="vacio">No hay convocatorias en el catálogo.</p>
      ) : (
        <div className="lista">
          {conv.map((c) => <TarjetaCurso key={c.id} curso={c} cat={cat} plataformas={plataformas} prog={prog} pie={<AnadirCalendario curso={c} compacto />} />)}
        </div>
      )}
    </section>
    <aside><CalendarioPlazos cat={cat} /></aside>
    </div>
  )
}
