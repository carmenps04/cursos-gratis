import { useCallback, useEffect, useState } from 'react'
import { ESTADOS_PERSONALES, type EstadoPersonal, type Progreso, type ProgresoCurso } from './tipos'

const CLAVE = 'cursos-gratis:progreso:v1'

function leer(): Progreso {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (!raw) return {}
    const d = JSON.parse(raw)
    return d && typeof d === 'object' ? (d as Progreso) : {}
  } catch {
    return {}
  }
}

export function ahoraISO() {
  return new Date().toISOString()
}

export function useProgreso() {
  const [progreso, setProgreso] = useState<Progreso>(leer)

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(progreso))
  }, [progreso])

  // Sincroniza si se cambia en otra pestaña
  useEffect(() => {
    const f = (e: StorageEvent) => e.key === CLAVE && setProgreso(leer())
    window.addEventListener('storage', f)
    return () => window.removeEventListener('storage', f)
  }, [])

  const cambiarEstado = useCallback((id: string, estado: EstadoPersonal | null) => {
    setProgreso((p) => {
      const copia = { ...p }
      if (estado === null) {
        delete copia[id]
        return copia
      }
      const previo: ProgresoCurso = p[id] ?? { estado, historial: {} }
      const historial = { ...previo.historial }
      // Registra la fecha del nuevo estado (y de los anteriores que no la tengan)
      const idx = ESTADOS_PERSONALES.indexOf(estado)
      ESTADOS_PERSONALES.slice(0, idx + 1).forEach((e) => {
        if (!historial[e]) historial[e] = ahoraISO()
      })
      historial[estado] = historial[estado] ?? ahoraISO()
      copia[id] = { ...previo, estado, historial }
      return copia
    })
  }, [])

  const actualizar = useCallback((id: string, cambios: Partial<ProgresoCurso>) => {
    setProgreso((p) => (p[id] ? { ...p, [id]: { ...p[id], ...cambios } } : p))
  }, [])

  const exportar = useCallback(() => {
    const blob = new Blob([JSON.stringify({ tipo: 'cursos-gratis-progreso', version: 1, exportado: ahoraISO(), progreso }, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `mis-cursos-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }, [progreso])

  const importar = useCallback(async (archivo: File): Promise<number> => {
    const d = JSON.parse(await archivo.text())
    const datos = d?.progreso ?? d
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) throw new Error('Formato no válido')
    const limpio: Progreso = {}
    for (const [id, v] of Object.entries(datos as Record<string, ProgresoCurso>)) {
      if (v && ESTADOS_PERSONALES.includes(v.estado)) limpio[id] = { ...v, historial: v.historial ?? {} }
    }
    setProgreso(limpio)
    return Object.keys(limpio).length
  }, [])

  return { progreso, cambiarEstado, actualizar, exportar, importar }
}

export type ApiProgreso = ReturnType<typeof useProgreso>
