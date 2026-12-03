// Portadas generadas por tema (el catálogo no trae imágenes)
type Estilo = { de: string; a: string; icono: string }

const TEMAS: Record<string, Estilo> = {
  ia: { de: '#7c3aed', a: '#a78bfa', icono: '🤖' },
  programacion: { de: '#4338ca', a: '#818cf8', icono: '💻' },
  datos: { de: '#0f766e', a: '#2dd4bf', icono: '📊' },
  data_science: { de: '#0e7490', a: '#22d3ee', icono: '🧪' },
  marketing: { de: '#ea580c', a: '#fdba74', icono: '📣' },
  publicidad: { de: '#db2777', a: '#f9a8d4', icono: '📢' },
  empresa: { de: '#b45309', a: '#fbbf24', icono: '🏢' },
  productividad: { de: '#15803d', a: '#86efac', icono: '⚡' },
  docencia: { de: '#be123c', a: '#fda4af', icono: '🎓' },
  idiomas: { de: '#0369a1', a: '#7dd3fc', icono: '🗣️' },
  ciberseguridad: { de: '#1e293b', a: '#64748b', icono: '🛡️' },
  ciberseguridad_ia: { de: '#581c87', a: '#e11d48', icono: '🔐' },
  github: { de: '#111827', a: '#4b5563', icono: '🔀' },
  vscode: { de: '#1d4ed8', a: '#60a5fa', icono: '🧩' },
  powerbi: { de: '#a16207', a: '#facc15', icono: '📈' },
  dashboards: { de: '#c2410c', a: '#fb923c', icono: '📉' },
  herramientas_analisis: { de: '#047857', a: '#34d399', icono: '🔎' },
}
const DEFECTO: Estilo = { de: '#1d4ed8', a: '#60a5fa', icono: '📘' }

// Prioridad: el tema más específico manda en la portada
const PRIORIDAD = [
  'ciberseguridad_ia', 'powerbi', 'github', 'vscode', 'dashboards', 'herramientas_analisis',
  'ciberseguridad', 'data_science', 'docencia', 'idiomas', 'publicidad', 'marketing',
  'ia', 'programacion', 'datos', 'productividad', 'empresa',
]

export function estiloPortada(temas?: string[] | null): Estilo {
  const t = temas ?? []
  const clave = PRIORIDAD.find((p) => t.includes(p)) ?? t[0]
  return (clave && TEMAS[clave]) || DEFECTO
}

export function iniciales(nombre: string): string {
  return nombre.split(/\s+/).filter((p) => /^[A-ZÁÉÍÓÚÑ]/.test(p)).slice(0, 2).map((p) => p[0]).join('') || nombre.slice(0, 2).toUpperCase()
}
