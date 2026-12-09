# George — Portafolio

Portafolio personal de **George**, desarrollador web full-stack e indie game dev. Una sola página editorial con índice filtrable, casos de estudio en overlay y contacto directo.

Construido con HTML5 semántico, CSS3 moderno y JavaScript ES6+ modular. Sin frameworks, sin dependencias de runtime y sin paso de build.

---

## Vista rápida

```bash
# Desde la raíz del proyecto
python3 -m http.server 4173
```

Abre `http://127.0.0.1:4173/`.

> No abras `index.html` con `file://`: los módulos ES y las fuentes necesitan un servidor HTTP.

---

## Deploy

### GitHub Pages (sitio actual)

El sitio se publica como sitio de usuario:

- Repositorio: `georgemm28d/georgemm28d.github.io`
- Rama: `main`
- Carpeta: `/` (raíz)
- URL: `https://georgemm28d.github.io/`

El archivo `.nojekyll` evita que Jekyll procese el sitio y conserva nombres como `_headers`. GitHub Pages no aplica las cabeceras de `_headers`; la CSP y el cache personalizado solo funcionan en Cloudflare Pages.

Para actualizar el sitio:

```bash
git add .
git commit -m "Actualiza el portafolio"
git push origin main
```

### Cloudflare Pages (opcional)

#### Opción A — Git

1. Sube el proyecto a un repositorio de GitHub.
2. En Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
3. Selecciona el repositorio.
4. Configuración:
   - **Framework preset:** None
   - **Build command:** *(vacío)*
   - **Build output directory:** `/`
5. Deploy.

#### Opción B — Wrangler

```bash
npx wrangler pages deploy . --project-name george-portfolio
```

El archivo `_headers` aplica CSP, cabeceras de seguridad y cache. Cloudflare Pages lo lee automáticamente.

---

## Estructura

```text
.
├── index.html
├── 404.html
├── _headers
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── favicon.svg
└── assets/
    ├── css/
    │   ├── base.css          # tokens, reset, tipografía, accesibilidad
    │   ├── layout.css        # hero, secciones, manifiesto, contacto, footer
    │   ├── components.css    # botones, filtros, tarjetas, formulario
    │   ├── case-study.css    # overlay 40/60 y contenido del caso
    │   └── responsive.css    # tablet y móvil
    ├── js/
    │   ├── boot.js           # quita .no-js antes del primer paint
    │   ├── main.js           # arranque de módulos
    │   ├── data/
    │   │   ├── projects.js   # fuente única de proyectos y casos
    │   │   └── site.js       # datos personales, email, filtros, stack
    │   └── modules/
    │       ├── loader.js
    │       ├── clock.js
    │       ├── header.js
    │       ├── projects-index.js
    │       ├── reveal.js
    │       ├── motion.js
    │       ├── case-study.js
    │       ├── contact.js
    │       ├── ui.js
    │       └── utils.js
    ├── fonts/
    │   ├── geist-latin.woff2
    │   └── geist-mono-latin.woff2
    └── img/
```

---

## Editar contenido

### Datos personales y contacto

`assets/js/data/site.js`

- `name`, `legalName`, `handle`
- `role`, `shortRole`
- `location`, `timezone`
- `email`
- `github`
- `availability`
- `description`

El email visible del botón de copia y el formulario usan `SITE.email`. El HTML estático conserva una copia para usuarios sin JavaScript; si cambias el correo, actualiza también:

- `index.html` → texto visible `[data-copy-label]`
- `index.html` → `<noscript>` (enlace `mailto:`)

### Proyectos y casos de estudio

`assets/js/data/projects.js`

Cada proyecto alimenta el índice, los filtros, el overlay y el enlace de “siguiente proyecto”. Para añadir uno:

1. Copia un objeto del array `PROJECTS`.
2. Cambia `id` (único, sin espacios).
3. Ajusta `filter` a `"web"`, `"dashboards"` o `"gamedev"`.
4. Añade las imágenes en `assets/img/`.
5. Completa `hero`, `cover`, `sections`, `gallery`, `links` y `outcome`.

El orden del array define el orden del índice y del ciclo “siguiente”.

### Filtros

`assets/js/data/site.js` → `FILTERS`

Cada filtro debe tener un `id` que coincida con el campo `filter` de los proyectos.

### Metadatos, dominio y SEO

El dominio publicado es `https://georgemm28d.github.io/`. Si usas un dominio propio, reemplázalo en:

- `index.html` → `canonical`, `og:url`, `og:image`, `twitter:image`
- `robots.txt` → `Sitemap:`
- `sitemap.xml` → `<loc>`
- `README.md` → URL de publicación
- `_headers` → si cambias el hash del JSON-LD, recalcula el `sha256`

El hash actual del JSON-LD inline es:

```text
sha256-m/A6oBQz5q6G8KZE40Z65RtHObvSI5lR0GjshvlsRjg=
```

Si editas el bloque `<script type="application/ld+json">` de `index.html`, recalcula el hash y actualiza `script-src` en `_headers`. Si no, el navegador bloqueará ese bloque por CSP (el resto del sitio seguirá funcionando).

---

## Interacciones implementadas

- **Loader** con contador y barra; se omite en visitas de la misma sesión y con `prefers-reduced-motion`.
- **Hero** con revelado enmascarado por líneas.
- **Índice filtrable** en retícula de tarjetas con contador, `aria-pressed` y transición de opacidad.
- **Casos de estudio** por hash: `#/proyecto/<id>`.
  - `history.pushState` / `replaceState`
  - botón atrás del navegador
  - `Esc` para cerrar
  - bloqueo de scroll
  - `inert` en el resto del documento
  - trampa de foco y restauración del foco al cerrar
  - siguiente proyecto y barra de progreso
- **Contacto**:
  - copia de email con feedback visual, `role="status"` y toast
  - formulario validado en vivo
  - envío mediante `mailto:` con asunto y cuerpo preparados
  - fallback sin JavaScript en `<noscript>`
- **Movimiento** con `transform` y `opacity`; respeto de `prefers-reduced-motion`.
  - entrada orquestada del hero: header, retícula, título por líneas, metadatos, acciones, stats y marquee
  - parallax suave del arco y el título en desktop (`--parallax`, un único `rAF`)
  - barra de progreso de lectura en el borde superior
  - cortina de imagen para perfil, manifiesto y medios de los casos
  - revelado escalonado de secciones, tarjetas, principios y campos del formulario
  - contenido del caso revelado al hacer scroll dentro del overlay
  - fallback de scroll: si un salto deja un elemento por encima del viewport, se revela igualmente para que nada quede oculto
- **Pixel art** con `image-rendering: pixelated` en las imágenes de Orbital Cell 404-B.

---

## Accesibilidad

- Skip link al contenido.
- HTML semántico y jerarquía de encabezados.
- Foco visible con `:focus-visible`.
- Diálogo de caso con `role="dialog"`, `aria-modal`, foco atrapado y cierre con `Esc`.
- Estados de formulario con `aria-invalid`, `aria-describedby` y mensajes `role="status"`.
- Imágenes decorativas con `alt=""`; imágenes de proyecto con `alt` descriptivo.
- Contraste de metadatos ajustado a AA sobre piedra y papel.
- `prefers-reduced-motion` desactiva loader, revelados y transiciones.

---

## Rendimiento

- Sin frameworks ni librerías de animación.
- Fuentes variables self-hosted en WOFF2 con `font-display: swap` y `preload`.
- Imágenes WebP para interfaz y PNG para pixel art (para conservar el escalado nítido).
- `loading="lazy"` y `decoding="async"` en imágenes fuera del primer viewport.
- Animaciones sobre `transform`/`opacity`; listeners de scroll con `requestAnimationFrame` y `passive`.
- Cache de assets y fuentes en `_headers`.

Tamaño aproximado del sitio completo: **~1.2 MB**, incluyendo fuentes e imágenes.

---

## QA realizado

Probado con Chromium headless en:

- **1440 × 900** — hero, índice, tarjeta hover, caso, contacto, formulario inválido/válido.
- **820 × 1100** — tablet, manifiesto e índice.
- **390 × 844** y **320 × 720** — móvil, índice, manifiesto, perfil, contacto, caso.
- **Reduced motion** — loader omitido, revelados visibles.
- **404** — escritorio y móvil.

Verificado:

- Sin errores de consola ni `pageerror`.
- Sin overflow horizontal en 1440, 820, 390 y 320.
- Filtros: 4 tarjetas → 1 visible al filtrar Game Dev; contador `01 / 04`.
- Tarjetas: portada, número, categoría, año y estado hover/foco.
- Caso: hash, scroll lock, `inert`, foco inicial, trampa de foco, siguiente, `Esc`, restauración de foco.
- Hash directo `#/proyecto/orbital`.
- Copia de email: clipboard, label, toast y status.
- Formulario: errores por campo, foco en el primero inválido y `mailto:` preparado.
- Movimiento: entrada orquestada, parallax, barra de progreso, cortinas de imagen y revelados del caso.
- Saltos de scroll (barra y hash directo) sin secciones ni imágenes que queden ocultas.
- `prefers-reduced-motion` y 404.

---

## Datos y procedencia de imágenes

- **Jaazi Barber**: capturas reales del proyecto público `georgemm28d/jaazi-barber`, convertidas a WebP. La fotografía del hero es un recorte de esa misma captura. Enlaces y datos del negocio tomados del repositorio.
- **Dashboard de líneas de crédito**: imágenes editoriales de referencia. Los datos son anonimizados; el proyecto es privado.
- **Vantix**: placa editorial generada para el portafolio a partir de la identidad del laboratorio.
- **Orbital Cell 404-B**: pixel art original generado para el portafolio como dirección visual del prototipo en desarrollo.
- **Perfil / OG cover**: placas editoriales generadas para este sitio.

Si tienes capturas finales de Vantix, del dashboard o de Orbital, reemplaza los archivos en `assets/img/` manteniendo los nombres o actualiza las rutas en `projects.js`.

---

## Fuentes

- **Geist** — SIL Open Font License 1.1.
- **Geist Mono** — SIL Open Font License 1.1.

Los archivos WOFF2 están subseteados a latín y se cargan localmente; no hay peticiones a Google Fonts.

---

## Pendientes antes de publicar

- [ ] Confirmar o cambiar `georgemm28d@gmail.com` en `site.js`, `index.html` y `<noscript>`.
- [x] Publicado en `https://georgemm28d.github.io/`.
- [ ] Si hay dominio propio, actualizar `canonical`, OG, `robots.txt`, `sitemap.xml` y la URL del README.
- [ ] Confirmar ubicación (`Chía, Colombia`) y zona horaria.
- [ ] Revisar enlaces de Jaazi, Vantix y GitHub.
- [ ] Reemplazar imágenes de referencia si hay material final.
- [ ] Verificar el hash CSP si se edita el JSON-LD.
- [ ] Probar el formulario en un cliente de correo real (el flujo usa `mailto:`).
