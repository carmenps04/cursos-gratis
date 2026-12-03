// Revisión del catálogo: plazos, datos antiguos y enlaces rotos.
// Uso: node scripts/revisar.mjs [informe.md]
// Escribe un informe en Markdown. Sale con código 0 siempre; el informe dice si hay avisos.
import { readFile, writeFile } from 'node:fs/promises'

const salida = process.argv[2] ?? 'informe.md'
const cat = JSON.parse(await readFile(new URL('../public/cursos.json', import.meta.url), 'utf8'))
const cursos = cat.cursos ?? []
const plataformas = new Map((cat.plataformas ?? []).map((p) => [p.id, p]))
const visibles = cursos.filter((c) => plataformas.get(c.plataforma)?.incluir !== false)

const hoy = new Date()
hoy.setUTCHours(0, 0, 0, 0)
const dias = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s ?? '')
  if (!m) return null
  return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - hoy.getTime()) / 86400000)
}
const nombre = (c) => `**${c.titulo ?? c.id}** (\`${c.id}\`)`

// 1. Plazos
const cerrados = visibles.filter((c) => (dias(c.plazo_inscripcion) ?? 0) < 0)
const pronto = visibles.filter((c) => { const d = dias(c.plazo_inscripcion); return d !== null && d >= 0 && d < 7 })
const convSinFecha = visibles.filter((c) => c.estado === 'convocatoria' && dias(c.plazo_inscripcion) === null)

// 2. Datos sin verificar en más de 90 días
const antiguos = visibles.filter((c) => { const d = dias(c.verificado_el); return d === null || d < -90 })

// 3. Enlaces
// 403/429/999 suelen ser bloqueos a robots (Udemy, LinkedIn…), no enlaces rotos
const BLOQUEO = new Set([401, 403, 405, 429, 999])
async function comprobar(url) {
  for (let intento = 0; intento < 2; intento++) {
    try {
      const r = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; revisor-catalogo/1.0)', Accept: 'text/html,*/*' },
      })
      r.body?.cancel().catch(() => {})
      if (r.ok) return { ok: true }
      if (BLOQUEO.has(r.status)) return { ok: true, bloqueado: r.status }
      if (intento === 1) return { ok: false, motivo: `HTTP ${r.status}` }
    } catch (e) {
      if (intento === 1) return { ok: false, motivo: e.name === 'TimeoutError' ? 'no responde (20 s)' : 'no se pudo conectar' }
    }
  }
}
const conUrl = visibles.filter((c) => /^https?:\/\//.test(c.url ?? ''))
const rotos = []
const bloqueados = []
let i = 0
await Promise.all(Array.from({ length: 6 }, async () => {
  while (i < conUrl.length) {
    const c = conUrl[i++]
    const r = await comprobar(c.url)
    if (!r.ok) rotos.push({ c, motivo: r.motivo })
    else if (r.bloqueado) bloqueados.push(c)
  }
}))
const sinUrl = visibles.filter((c) => !/^https?:\/\//.test(c.url ?? ''))

// Informe
const L = []
const seccion = (titulo, lista, linea) => {
  if (!lista.length) return
  L.push(`### ${titulo} (${lista.length})`, '', ...lista.map(linea), '')
}
seccion('🔗 Enlaces que no funcionan', rotos, ({ c, motivo }) => `- ${nombre(c)}: ${motivo}. ${c.url}`)
seccion('⛔ Convocatorias con el plazo ya cerrado', cerrados, (c) => `- ${nombre(c)}: cerró el ${c.plazo_inscripcion}`)
seccion('⚠️ Cierran en menos de 7 días', pronto, (c) => `- ${nombre(c)}: cierra el ${c.plazo_inscripcion}`)
seccion('📅 Convocatorias sin fecha de cierre', convSinFecha, (c) => `- ${nombre(c)}`)
seccion('🕰️ Sin verificar desde hace más de 90 días', antiguos, (c) => `- ${nombre(c)}: verificado el ${c.verificado_el ?? 'Sin dato'}`)
seccion('❔ Sin enlace', sinUrl, (c) => `- ${nombre(c)}`)

const hayAvisos = L.length > 0
const cabecera = [
  `## Revisión del catálogo — ${hoy.toISOString().slice(0, 10)}`,
  '',
  `Cursos revisados: ${visibles.length}. Enlaces comprobados: ${conUrl.length}` +
    (bloqueados.length ? ` (${bloqueados.length} no se pueden comprobar automáticamente porque la web bloquea a los robots, p. ej. Udemy).` : '.'),
  '',
  hayAvisos ? 'Hay cosas que revisar:' : '✅ Todo en orden: no hay enlaces rotos ni plazos que revisar.',
  '',
]
await writeFile(salida, [...cabecera, ...L].join('\n'))
console.log([...cabecera, ...L].join('\n'))
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, `avisos=${hayAvisos}\n`, { flag: 'a' })
