// Iconos de línea sencillos (SVG propio, sin dependencias)
type P = { size?: number; className?: string }
const base = (size = 20) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true,
})

export const IcoExplorar = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>
)
export const IcoMisCursos = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 3h12v18l-6-4-6 4z" /></svg>
)
export const IcoCalendario = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
)
export const IcoPlataformas = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 10 12 4l9 6M5 10v9M19 10v9M9 10v9M15 10v9M3 21h18" /></svg>
)
export const IcoBuscar = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
)
export const IcoCampana = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" /></svg>
)
export const IcoReloj = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)
export const IcoMundo = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
)
export const IcoFiltro = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 5h16l-6 8v6l-4-2v-4z" /></svg>
)
export const IcoGuardar = ({ size, className, lleno }: P & { lleno?: boolean }) => (
  <svg {...base(size)} className={className} fill={lleno ? 'currentColor' : 'none'}><path d="M6 3h12v18l-6-4-6 4z" /></svg>
)
export const IcoVerificado = ({ size = 14, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="m8 12.5 2.5 2.5L16 9.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
export const IcoFlecha = ({ size, className, dir = 'der' }: P & { dir?: 'izq' | 'der' }) => (
  <svg {...base(size)} className={className}><path d={dir === 'der' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} /></svg>
)
export const IcoLuna = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
)
export const IcoSol = ({ size, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
)
