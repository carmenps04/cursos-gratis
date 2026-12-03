import { useEffect, useState } from 'react'
import { fmtFecha, useCatalogo } from './datos'
import { useProgreso } from './progreso'
import Explorar from './pantallas/Explorar'
import Ficha from './pantallas/Ficha'
import MisCursos from './pantallas/MisCursos'
import Convocatorias from './pantallas/Convocatorias'
import Plataformas from './pantallas/Plataformas'
import { IcoBuscar, IcoCalendario, IcoCampana, IcoExplorar, IcoMisCursos, IcoPlataformas } from './Iconos'
import { urgentes } from './PanelLateral'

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
  { ruta: '/', nombre: 'Explorar', Icono: IcoExplorar },
  { ruta: '/mis-cursos', nombre: 'Mis cursos', Icono: IcoMisCursos },
  { ruta: '/convocatorias', nombre: 'Convocatorias', Icono: IcoCalendario },
  { ruta: '/plataformas', nombre: 'Plataformas', Icono: IcoPlataformas },
]

function Logo() {
  return (
    <a href="#/" className="marca">
      <span className="logo" aria-hidden>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 9 12 4l10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" />
        </svg>
      </span>
      <span>
        <strong>Cursos gratis</strong>
        <small>con certificado</small>
      </span>
    </a>
  )
}

export default function App() {
  const { catalogo, error } = useCatalogo()
  const prog = useProgreso()
  const ruta = useRuta()
  const [busqueda, setBusqueda] = useState('')
  const fichaId = ruta.startsWith('/curso/') ? decodeURIComponent(ruta.slice('/curso/'.length)) : null
  const activa = fichaId ? null : SECCIONES.find((s) => s.ruta === ruta)?.ruta ?? '/'
  const nGuardados = Object.keys(prog.progreso).length
  const nUrgentes = catalogo ? urgentes(catalogo) : 0

  const buscar = (v: string) => {
    setBusqueda(v)
    if (activa !== '/') window.location.hash = '#/'
  }

  let contenido: React.ReactNode
  if (error) contenido = <p className="vacio">No se pudo cargar el catálogo ({error}).</p>
  else if (!catalogo) contenido = <p className="vacio">Cargando catálogo…</p>
  else if (fichaId) contenido = <Ficha id={fichaId} cat={catalogo} prog={prog} />
  else if (activa === '/mis-cursos') contenido = <MisCursos cat={catalogo} prog={prog} />
  else if (activa === '/convocatorias') contenido = <Convocatorias cat={catalogo} prog={prog} />
  else if (activa === '/plataformas') contenido = <Plataformas cat={catalogo} />
  else contenido = <Explorar cat={catalogo} prog={prog} texto={busqueda} />

  return (
    <div className="app">
      <aside className="lateral">
        <div className="lateral-logo"><Logo /></div>
        <nav className="lateral-nav">
          {SECCIONES.map(({ ruta: r, nombre, Icono }) => (
            <a key={r} href={`#${r}`} className={activa === r ? 'activa' : ''}>
              <Icono size={20} />
              <span>{nombre}</span>
              {r === '/mis-cursos' && nGuardados > 0 && <span className="burbuja">{nGuardados}</span>}
            </a>
          ))}
        </nav>
      </aside>

      <div className="principal">
        <header className="superior">
          <div className="superior-logo"><Logo /></div>
          <label className="buscador">
            <IcoBuscar size={18} />
            <input
              type="search"
              placeholder="Buscar por título, plataforma o tema…"
              value={busqueda}
              onChange={(e) => buscar(e.target.value)}
              aria-label="Buscar cursos"
            />
          </label>
          <span className="actualizado">Catálogo actualizado: {catalogo ? fmtFecha(catalogo.actualizado) : '…'}</span>
          <a
            href="#/convocatorias"
            className="campana"
            title={nUrgentes ? `${nUrgentes} convocatoria(s) cierran en menos de 7 días` : 'Sin plazos urgentes'}
            aria-label={nUrgentes ? `${nUrgentes} convocatorias cierran pronto` : 'Convocatorias'}
          >
            <IcoCampana size={20} />
            {nUrgentes > 0 && <span className="punto-aviso">{nUrgentes}</span>}
          </a>
        </header>
        <main>
          {!fichaId && activa !== '/' && <h1 className="titulo-pantalla">{SECCIONES.find((s) => s.ruta === activa)?.nombre}</h1>}
          {contenido}
        </main>
      </div>

      <nav className="nav-movil">
        {SECCIONES.map(({ ruta: r, nombre, Icono }) => (
          <a key={r} href={`#${r}`} className={activa === r ? 'activa' : ''}>
            <Icono size={22} />
            <span>{nombre}</span>
            {r === '/mis-cursos' && nGuardados > 0 && <span className="burbuja">{nGuardados}</span>}
          </a>
        ))}
      </nav>
    </div>
  )
}
