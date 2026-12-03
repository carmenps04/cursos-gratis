import { useEffect, useState } from 'react'
import { fmtFecha, useCatalogo } from './datos'
import { useProgreso } from './progreso'
import Explorar from './pantallas/Explorar'
import Ficha from './pantallas/Ficha'
import MisCursos from './pantallas/MisCursos'
import Convocatorias from './pantallas/Convocatorias'
import Plataformas from './pantallas/Plataformas'

function useRuta() {
  const leer = () => window.location.hash.replace(/^#/, '') || '/'
  const [ruta, setRuta] = useState(leer)
  useEffect(() => {
    const f = () => { setRuta(leer()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return ruta
}

const SECCIONES = [
  { ruta: '/', nombre: 'Explorar', icono: '🔎' },
  { ruta: '/mis-cursos', nombre: 'Mis cursos', icono: '★' },
  { ruta: '/convocatorias', nombre: 'Convocatorias', icono: '📅' },
  { ruta: '/plataformas', nombre: 'Plataformas', icono: '🏛' },
]

export default function App() {
  const { catalogo, error } = useCatalogo()
  const prog = useProgreso()
  const ruta = useRuta()
  const fichaId = ruta.startsWith('/curso/') ? decodeURIComponent(ruta.slice('/curso/'.length)) : null
  const activa = fichaId ? null : SECCIONES.find((s) => s.ruta === ruta)?.ruta ?? '/'
  const nGuardados = Object.keys(prog.progreso).length

  let contenido: React.ReactNode
  if (error) contenido = <p className="vacio">No se pudo cargar el catálogo ({error}).</p>
  else if (!catalogo) contenido = <p className="vacio">Cargando catálogo…</p>
  else if (fichaId) contenido = <Ficha id={fichaId} cat={catalogo} prog={prog} />
  else if (activa === '/mis-cursos') contenido = <MisCursos cat={catalogo} prog={prog} />
  else if (activa === '/convocatorias') contenido = <Convocatorias cat={catalogo} prog={prog} />
  else if (activa === '/plataformas') contenido = <Plataformas cat={catalogo} />
  else contenido = <Explorar cat={catalogo} prog={prog} />

  return (
    <div className="app">
      <header className="cabecera">
        <div className="cabecera-int">
          <a href="#/" className="marca">
            <span className="logo">🎓</span>
            <span>
              <strong>Cursos gratis</strong>
              <small>con certificado</small>
            </span>
          </a>
          <span className="actualizado">Catálogo actualizado: {catalogo ? fmtFecha(catalogo.actualizado) : '…'}</span>
          <nav className="nav-escritorio">
            {SECCIONES.map((s) => (
              <a key={s.ruta} href={`#${s.ruta}`} className={activa === s.ruta ? 'activa' : ''}>
                {s.nombre}{s.ruta === '/mis-cursos' && nGuardados ? <span className="burbuja">{nGuardados}</span> : null}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>
        {!fichaId && <h1 className="titulo-pantalla">{SECCIONES.find((s) => s.ruta === activa)?.nombre}</h1>}
        {contenido}
      </main>
      <nav className="nav-movil">
        {SECCIONES.map((s) => (
          <a key={s.ruta} href={`#${s.ruta}`} className={activa === s.ruta ? 'activa' : ''}>
            <span className="ico">{s.icono}</span>
            <span>{s.nombre}</span>
            {s.ruta === '/mis-cursos' && nGuardados ? <span className="burbuja">{nGuardados}</span> : null}
          </a>
        ))}
      </nav>
    </div>
  )
}
