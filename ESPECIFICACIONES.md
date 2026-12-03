# Buscador de cursos gratuitos con certificado — Especificaciones

## Objetivo

Web app personal para encontrar cursos online gratuitos con certificado, guardar los que me interesan y llevar el seguimiento de los que hago (hasta publicarlos en LinkedIn).

La app **no busca en internet por sí sola**. Lee un catálogo (`public/cursos.json`) que se actualiza cada semana desde fuera. La app solo muestra, filtra y guarda mi progreso.

## Stack

- React + TypeScript + Vite (igual que mis otras apps).
- Publicada en GitHub Pages, en un repositorio nuevo de `carmenps04`.
- Sin backend. El progreso personal se guarda en `localStorage`, con opción de exportar e importar un archivo JSON como copia de seguridad.
- Cada cambio se comprueba en móvil (iPhone, ancho ~390 px) y en PC antes de darlo por terminado.

## Datos

- `public/cursos.json` es la única fuente del catálogo. La app lo carga con `fetch` y **nunca lo modifica**.
- Respetar exactamente los nombres de campos y valores del archivo (`tipo_certificado`, `coste_certificado`, `estado`, etc.). Los textos para mostrar están en `leyenda`.
- Cada curso lleva un `resumen`: una o dos frases en español sobre de qué trata. Al añadir cursos nuevos hay que escribirlo.
- Si falta un campo o vale `null`, la app lo muestra como «Sin dato» y no se rompe.
- Las plataformas con `"incluir": false` no aparecen en las búsquedas, pero sí en la pantalla Plataformas con su `motivo_exclusion`.
- Si `url_exacta` es `false`, el botón dice «Ir a la plataforma» en vez de «Ir al curso».
- Si un curso tiene `plazo_inscripcion` y la fecha ya ha pasado, se oculta por defecto y se marca como «Cerrado».

## Pantallas

### 1. Explorar (pantalla inicial)
- Buscador de texto (título, plataforma, temas).
- Filtros: tema, plataforma, tipo de certificado, coste del certificado, idioma, nivel, estado.
- Por defecto solo se muestra `coste_certificado = gratis`. Los demás valores se activan a mano.
- Las ofertas de pago (`oferta_pago`) **nunca se mezclan** con lo gratuito: tienen su propio filtro y una etiqueta visible con el precio.
- Orden: plazo más cercano primero, después por horas.
- Tarjeta de curso: título, plataforma, horas, idioma, etiqueta de certificado (con un color por tipo), fecha de «verificado el» y botón para guardar.

### 2. Ficha del curso
- Resumen «De qué trata» (`resumen`) al principio.
- Todos los campos, notas y requisitos.
- Botón al curso o a la plataforma.
- Selector de estado personal (ver pantalla 3).

### 3. Mis cursos
- Estados: Guardado → Inscrita → En curso → Terminado → Certificado descargado → Publicado en LinkedIn.
- Por cada curso: fecha de cada cambio de estado, enlace al certificado y notas propias.
- Resumen arriba: cursos terminados y horas acumuladas en el año.

### 4. Convocatorias
- Solo cursos con `estado = convocatoria`, ordenados por fecha de cierre.
- Aviso visual cuando quedan menos de 7 días.

### 5. Plataformas
- Lista de plataformas con sus condiciones, incluidas las excluidas y el motivo.
- Sección «Pendientes de verificar» con `pendientes_de_verificar`.

## Fase 2 (después de la primera versión)

- Botón «Texto para LinkedIn» en los cursos terminados: genera un borrador corto (curso, plataforma, qué he aprendido) para copiarlo y editarlo.
- Cupones de Udemy: tarjetas con fecha de caducidad (`caduca`), valoración y número de reseñas. Se ocultan solas al caducar.

## Actualización semanal del catálogo

Una tarea programada externa revisa cada semana las plataformas y `fuentes_dinamicas`, comprueba curso a curso que el certificado sea gratuito y edita `public/cursos.json` (añade cursos y actualiza `verificado_el` y `actualizado`). La app debe mostrar en la cabecera la fecha de `actualizado`.

## Qué no hacer

- No hacer scraping ni llamadas a webs externas desde la app.
- No presentar como «oficial» ningún certificado que no sea `oficial_es`.
