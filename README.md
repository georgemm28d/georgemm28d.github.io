# George — Portafolio

Portafolio personal de **George**, desarrollador full-stack e indie game dev.

Una sola página editorial: hero oscuro a pantalla completa, manifiesto en piedra clara, índice de proyectos 01–04 con vista previa al pasar el cursor y casos de estudio en un drawer 40/60. Contacto directo con formulario preparado para Supabase.

Sin frameworks, sin dependencias de runtime y sin paso de build. HTML semántico, CSS moderno y JavaScript ES6 modular.

---

## Vista rápida

```bash
# Desde la raíz del proyecto
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre `http://127.0.0.1:4173/`.

> No abras `index.html` con `file://`: los módulos ES, los hashes de CSP y las fuentes necesitan un servidor HTTP.

---

## Estructura

```text
.
├── index.html              # Hero, manifiesto, índice, drawer y contacto
├── 404.html
├── _headers                # CSP, seguridad y cache (Cloudflare Pages)
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── css/
│   ├── tokens.css          # Fuentes, color, tipo, espacio, radios, easing
│   ├── layout.css          # Reset, estructura, componentes y responsive
│   └── motion.css          # Entrada del hero, reveals y estados de movimiento
├── js/
│   ├── data.js             # SITE, SUPABASE, CAPABILITIES y PROJECTS
│   ├── app.js              # Índice, preview, drawer, hash, reveals y reloj
│   └── contact.js          # Validación y envío a Supabase / mailto
├── supabase/
│   └── schema.sql          # Tabla contact_messages + RLS de solo INSERT
└── assets/
    ├── brand/              # Wordmark, monograma e iconos del sitio
    ├── fonts/              # Geist y Geist Mono (WOFF2, latín)
    └── img/                # Capturas reales de los proyectos y OG
```

Los estilos se declaran en capas (`@layer reset, base, layout, components, motion`) para que el orden no dependa de la longitud de los archivos.

### Marca

Las piezas originales viven en `assets/brand/`: `wordmark-dark.jpg`, `wordmark-light.jpg`, `wordmark-stone.jpg` y `monogram-trex.jpg`. De ahí se derivan:

- `wordmark-mask.png`: wordmark GEORGEMM // DEV recortado y con canal alfa. Se usa como máscara CSS con `currentColor`, así toma el color del texto en la barra y en el hero sin duplicar versiones.
- `favicon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: monograma GM/T-Rex para el favicon, la PWA y la pantalla de inicio.

La portada `assets/img/og-cover.jpg` se compone con el wordmark sobre fondo oscuro. Si cambias alguna pieza original, regenera los derivados con PIL (recorte, alfa y redimensionado).

---

## Editar contenido

### Datos personales y proyectos

Todo vive en `js/data.js`.

- `SITE`: nombre, rol, email, GitHub, ubicación, zona horaria y descripción.
- `CAPABILITIES`: las tres columnas del manifiesto.
- `PROJECTS`: índice, vista previa, drawer y enlace “siguiente”.

Para añadir un proyecto:

1. Copia un objeto de `PROJECTS`.
2. Cambia `id` (único, sin espacios) y `number` (`"05"`).
3. Añade la portada y las capturas en `assets/img/`.
4. Completa `cover`, `gallery`, `stack`, `links` y `note`.
5. Si la imagen es pixel art, añade `coverPixel: true` o `pixel: true` en la captura.

El orden del array define el índice y el ciclo de “siguiente proyecto”. El número `/ 04` del drawer es estático: ajústalo en `index.html` si añades más casos.

### Email y enlaces

El sitio conserva el email visible en el HTML para funcionar sin JavaScript. Si cambias `SITE.email`, actualiza también:

- `index.html` → enlace y texto del footer.
- `index.html` → `<noscript>` del índice.

### Metadatos y dominio

El dominio publicado es `https://georgemm28d.github.io/`. Si usas un dominio propio, reemplázalo en:

- `index.html` → `canonical`, `og:url`, `og:image`, `twitter:image`
- `robots.txt` → `Sitemap:`
- `sitemap.xml` → `<loc>`
- `README.md` → URL de publicación

---

## Formulario de contacto con Supabase

El módulo `js/contact.js` valida en el cliente y, si hay configuración, inserta la fila por REST. Si no la hay, abre el cliente de correo con el mensaje preparado: el sitio nunca deja un contacto sin salida.

### 1. Crear la tabla

En el SQL Editor del proyecto de Supabase, ejecuta `supabase/schema.sql`. Crea `contact_messages` con RLS activo y una única política de INSERT para `anon` y `authenticated`; SELECT, UPDATE y DELETE quedan bloqueados.

### 2. Configurar el cliente

En `js/data.js`:

```js
export const SUPABASE = {
  url: "https://xxxxxxxxxxxx.supabase.co",
  anonKey: "eyJhbGciOi...",
  table: "contact_messages",
};
```

La `anon key` es pública por diseño. No pegues la `service_role`.

### 3. CSP

`_headers` ya permite `connect-src https://*.supabase.co`. Si usas un dominio propio de Supabase, cámbialo por ese dominio.

### 4. Verificar

- Envía un mensaje desde el sitio.
- En Supabase → Table Editor → `contact_messages` debe aparecer la fila.
- Desde el cliente, un `select` con la anon key debe devolver vacío o error de permisos. Eso confirma RLS.

> El envío no incluye captcha. Si el formulario recibe spam, añade Turnstile o rate limiting en una Edge Function y actualiza `connect-src` y `script-src` en `_headers`.

---

## Deploy

### GitHub Pages (sitio actual)

- Repositorio: `georgemm28d/georgemm28d.github.io`
- Rama: `main`
- Carpeta: `/` (raíz)
- URL: `https://georgemm28d.github.io/`

```bash
git add .
git commit -m "Rediseño editorial del portafolio"
git push origin main
```

`.nojekyll` evita que Jekyll procese el sitio. GitHub Pages **ignora** `_headers`: la CSP y el cache personalizado solo aplican en Cloudflare Pages.

### Cloudflare Pages

1. Sube el proyecto a GitHub.
2. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git**.
3. Framework preset: **None**. Build command: vacío. Output directory: `/`.
4. Deploy.

O por CLI:

```bash
npx wrangler pages deploy . --project-name george-portfolio
```

`_headers` se aplica automáticamente.

---

## CSP

`index.html` tiene dos scripts inline: el cambio de `.no-js` a `.js` y el JSON-LD. Ambos están cubiertos por hashes en `_headers`:

```text
script-src 'self'
  'sha256-m/A6oBQz5q6G8KZE40Z65RtHObvSI5lR0GjshvlsRjg='
  'sha256-tlTtfpdsMQSdcfX3DLM1fgx/y++BLw+48vFj+5cTJa0='
```

Si editas cualquiera de esos bloques (incluido el JSON-LD), recalcula los hashes con:

```bash
python3 - <<'EOF'
import base64, hashlib, re
html = open("index.html").read()
for content in re.findall(r"<script[^>]*>(.*?)</script>", html, re.S):
    if content.strip():
        digest = hashlib.sha256(content.encode()).digest()
        print("sha256-" + base64.b64encode(digest).decode())
EOF
```

Copia los valores en `script-src` dentro de `_headers`. Sin ellos, el navegador bloquea los scripts inline.

---

## Interacciones

- **Hero inmersivo**: el panel a pantalla completa se fija (`sticky`) y se encoge rápidamente al hacer scroll —márgenes, radio de 18 px y sombra crecientes— hasta dejar ver la piedra clara. El wordmark gigante se desvanece hacia arriba mientras la marca reaparece en la barra superior flotante, que se muestra al completarse el encogimiento.
- **Índice 01–04**: filas editoriales con línea de 1 px y hover naranja.
- **Vista previa**: imagen flotante que sigue al puntero solo en dispositivos con puntero fino.
- **Drawer de caso**: `#/proyecto/<id>`.
  - Grid 40/60 con info sticky y galería.
  - `history.pushState` / `replaceState`, botón atrás y enlaces directos.
  - `Esc` para cerrar, bloqueo de scroll, `inert` en el fondo, trampa de foco y restauración al disparador.
  - “Siguiente proyecto” sin recargar.
- **Formulario**: validación propia, honeypot, estados de envío, error con enlace `mailto:` y éxito.
- **Movimiento**: `transform` y `opacity`, cubic-bezier, `IntersectionObserver`, progreso de scroll suavizado por interpolación en `requestAnimationFrame` y respeto de `prefers-reduced-motion`. Con movimiento reducido el hero no se encoge y la barra queda visible desde el inicio.
- **Reloj**: hora de `America/Bogota` en el masthead.

---

## Accesibilidad

- Skip link, HTML semántico y jerarquía de encabezados.
- Foco visible con `:focus-visible` y foco naranja sobre fondos oscuros.
- Drawer con `role="dialog"`, `aria-modal`, foco atrapado y cierre con `Esc`.
- Formulario con `aria-invalid`, `aria-describedby`, `role="status"` y `aria-live`.
- Imágenes decorativas con `alt=""`; capturas con `alt` descriptivo.
- Contraste AA: metadatos sobre piedra y texto atenuado sobre tinta.
- `prefers-reduced-motion` desactiva la entrada del hero, los reveals y las transiciones del drawer.

---

## Rendimiento

- Sin frameworks ni librerías de animación.
- Fuentes variables self-hosted, WOFF2, `font-display: swap` y `preload`.
- WebP para interfaz, PNG para pixel art (conserva el escalado nítido).
- `loading="lazy"` y `decoding="async"` fuera del primer viewport.
- Un solo `IntersectionObserver` para los reveals y un `requestAnimationFrame` para la vista previa.
- Cache de `/css`, `/js`, `/assets` y fuentes en `_headers`.

---

## QA

Probado con Chromium headless en:

- **1440 × 900** — hero, encogimiento con scroll, barra superior, manifiesto, índice, hover, drawer, galería, footer y formulario.
- **820 × 1180** — tablet, drawer apilado y galería.
- **390 × 844** y **320 × 720** — móvil, índice, drawer y galería.
- **Reduced motion** — contenido visible desde el primer frame.
- **No JavaScript** — hero, manifiesto, footer y fallback del índice.

Verificado:

- Sin errores de consola ni `pageerror`.
- Sin overflow horizontal en 1440, 820, 390 y 320.
- Drawer: 40/60 en escritorio, 564 / 846 px a 1440; apilado en tablet y móvil.
- Hash directo `#/proyecto/orbital`, `Esc`, botón atrás y restauración de foco.
- Formulario: tres errores por campo, foco en el primero inválido y `mailto:` como respaldo.
- Contraste y foco de teclado en los controles principales.

---

## Imágenes

- **Jaazi Barber**: capturas reales del proyecto público `georgemm28d/jaazi-barber`.
- **Dashboard de líneas de crédito**: imágenes editoriales de referencia; datos anonimizados, proyecto privado.
- **Orbital Cell 404-B**: pixel art original como dirección visual del prototipo.
- **Vantix**: placa editorial generada a partir de la identidad del laboratorio.
- **OG cover**: placa editorial de 1200 × 630.

Si hay material final, reemplaza los archivos en `assets/img/` manteniendo los nombres o actualiza las rutas en `js/data.js`.

---

## Fuentes

- **Geist** — SIL Open Font License 1.1.
- **Geist Mono** — SIL Open Font License 1.1.

Subseteadas a latín y servidas localmente. No hay peticiones a Google Fonts.

---

## Pendientes antes de publicar

- [ ] Configurar `SUPABASE.url` y `SUPABASE.anonKey` y ejecutar `supabase/schema.sql`.
- [ ] Confirmar `georgemm28d@gmail.com` en `js/data.js`, `index.html` y el footer.
- [ ] Confirmar ubicación (`Chía, Colombia`) y zona horaria (`America/Bogota`).
- [ ] Revisar enlaces de Jaazi, Vantix y GitHub.
- [ ] Reemplazar imágenes de referencia si hay material final.
- [ ] Recalcular hashes CSP si se edita un script inline.
- [ ] Probar el envío real a Supabase y el respaldo `mailto:` en un cliente de correo.
