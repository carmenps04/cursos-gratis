import type { Catalogo, Plataforma } from '../tipos'
import { etiquetaCoste, fmtFecha, textoLeyenda, txt } from '../datos'
import { EtiquetaCert } from '../componentes'

function FichaPlataforma({ p, cat, n }: { p: Plataforma; cat: Catalogo; n: number }) {
  const excluida = p.incluir === false
  return (
    <article className={`plataforma-ficha ${excluida ? 'excluida' : ''}`}>
      <header>
        <h3>{txt(p.nombre ?? p.id)}</h3>
        {excluida ? <span className="etq-excluida">Excluida</span> : <span className="n-cursos">{n} {n === 1 ? 'curso' : 'cursos'}</span>}
      </header>
      {excluida && <p className="motivo"><strong>Motivo:</strong> {txt(p.motivo_exclusion)}</p>}
      <div className="etiquetas">
        <EtiquetaCert cat={cat} tipo={p.tipo_certificado} />
        <span className="coste" title={textoLeyenda(cat, 'coste_certificado', p.coste_certificado) ?? ''}>{etiquetaCoste(p.coste_certificado)}</span>
      </div>
      <p>{txt(p.condiciones)}</p>
      <footer>
        <small>Verificado el {fmtFecha(p.verificado_el)}</small>
        {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">Web ↗</a> : <small>Web: Sin dato</small>}
      </footer>
    </article>
  )
}

export default function Plataformas({ cat }: { cat: Catalogo }) {
  const todas = cat.plataformas ?? []
  const cuenta = (id: string) => (cat.cursos ?? []).filter((c) => c.plataforma === id).length
  const incluidas = todas.filter((p) => p.incluir !== false)
  const excluidas = todas.filter((p) => p.incluir === false)
  const pendientes = cat.pendientes_de_verificar ?? []

  return (
    <section>
      <h2>Incluidas ({incluidas.length})</h2>
      <div className="lista">{incluidas.map((p) => <FichaPlataforma key={p.id} p={p} cat={cat} n={cuenta(p.id)} />)}</div>

      <h2>Excluidas ({excluidas.length})</h2>
      <p className="ayuda">No aparecen en las búsquedas.</p>
      <div className="lista">{excluidas.map((p) => <FichaPlataforma key={p.id} p={p} cat={cat} n={cuenta(p.id)} />)}</div>

      <h2>Pendientes de verificar ({pendientes.length})</h2>
      {pendientes.length === 0 ? (
        <p className="vacio">Nada pendiente.</p>
      ) : (
        <ul className="pendientes">
          {pendientes.map((p, i) => (
            <li key={i}><strong>{txt(p.nombre)}</strong><span>{txt(p.duda)}</span></li>
          ))}
        </ul>
      )}
    </section>
  )
}
