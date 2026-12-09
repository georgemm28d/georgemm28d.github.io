/* ==========================================================================
   DATA — una sola fuente de verdad
   --------------------------------------------------------------------------
   Edita este archivo para actualizar el sitio. El índice, la vista previa
   y el caso de estudio se generan a partir de estos objetos.

   Para añadir un proyecto:
   1. Duplica un objeto y cambia su `id` (único, sin espacios).
   2. Usa un `number` consecutivo de dos cifras: "05".
   3. Añade sus imágenes en /assets/img.
   4. Rellena `gallery` con las capturas del caso.
   ========================================================================== */

export const SITE = {
  name: "George",
  role: "Desarrollador Full-Stack & Indie Game Dev",
  shortRole: "Full-Stack & Indie Game Dev",
  email: "georgemm28d@gmail.com",
  github: "https://github.com/georgemm28d",
  location: "Chía, Colombia",
  timezone: "America/Bogota",
  availability: "Disponible para proyectos",
  description:
    "Portafolio de George, desarrollador full-stack e indie game dev. Web apps, dashboards y videojuegos con criterio editorial.",
  url: "https://georgemm28d.github.io/",
};

/* ==========================================================================
   SUPABASE — formulario de contacto
   --------------------------------------------------------------------------
   1. Crea un proyecto en https://supabase.com.
   2. Ejecuta /supabase/schema.sql en el SQL Editor.
   3. Pega aquí la URL del proyecto y la anon key pública.
   4. La tabla permite INSERT anónimo y bloquea SELECT/UPDATE/DELETE con RLS.

   Si dejas los valores vacíos, el formulario abre el cliente de correo
   como respaldo. No pongas aquí la service_role key.
   ========================================================================== */
export const SUPABASE = {
  url: "", // "https://xxxxxxxxxxxx.supabase.co"
  anonKey: "", // "eyJhbGciOi..."
  table: "contact_messages",
};

export const CAPABILITIES = [
  {
    title: "Web Apps",
    body: "Productos completos: autenticación, base de datos, permisos y una interfaz que explica sola lo que hace.",
    stack: "HTML · CSS · JavaScript · Supabase · Cloudflare",
  },
  {
    title: "Dashboards",
    body: "Densidad con jerarquía. Cada número con dueño, cada estado visible y cada acción con rastro.",
    stack: "PostgreSQL · RLS · Visualización · Accesibilidad",
  },
  {
    title: "Game Dev",
    body: "Godot 4, GDScript y pixel art nativo. Sistemas legibles incluso cuando la pantalla se llena de caos.",
    stack: "Godot 4 · GDScript · LibreSprite · PC y móvil",
  },
];

export const PROJECTS = [
  {
    id: "jaazi",
    number: "01",
    title: "Jaazi Barber",
    category: "Web App · SaaS",
    year: "2025",
    status: "En producción",
    cover: "assets/img/jaazi-poster.webp",
    coverAlt:
      "Póster editorial de Jaazi Barber con el sitio y el panel de reservas.",
    summary:
      "Reservas públicas, agenda privada y operación multi-barbero en una sola plataforma. El cliente reserva en tres pasos; el barbero ve su día, sus bloqueos y sus ingresos desde el móvil.",
    role: "Diseño, frontend y backend",
    stack: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "Cloudflare Pages",
      "Supabase",
      "PostgreSQL",
      "RLS",
      "Resend",
    ],
    links: [
      {
        label: "Sitio en vivo",
        href: "https://jaazi-barber.pages.dev",
        external: true,
      },
      {
        label: "Demo del panel",
        href: "https://jaazi-barber.pages.dev/panel-demo.html",
        external: true,
      },
      {
        label: "Código en GitHub",
        href: "https://github.com/georgemm28d/jaazi-barber",
        external: true,
      },
    ],
    gallery: [
      {
        src: "assets/img/shot-home-dark.webp",
        alt: "Home de Jaazi Barber en modo oscuro con la foto del barbero.",
        caption: "Home / dirección de arte y modo oscuro",
      },
      {
        src: "assets/img/shot-booking-calendar.webp",
        alt: "Calendario de reservas con servicios, precios y horarios disponibles.",
        caption: "Reserva / disponibilidad real y duración por servicio",
      },
      {
        src: "assets/img/preview-panel.webp",
        alt: "Panel privado de Jaazi Barber con métricas del día y agenda.",
        caption: "Panel / vista del día, bloqueos e ingresos estimados",
      },
      {
        src: "assets/img/shot-review.webp",
        alt: "Pantalla para revisar una cita existente usando el teléfono.",
        caption: "Revisión / acceso con teléfono y código de reserva",
      },
      {
        src: "assets/img/preview-mobile.webp",
        alt: "Vista móvil del sitio de Jaazi Barber.",
        caption: "Móvil / el flujo completo en una mano",
        portrait: true,
      },
    ],
    note: "Proyecto real para Jaazi Barber en Barbería Monarch, Chía. Diseño, frontend, backend y despliegue.",
  },

  {
    id: "creditos",
    number: "02",
    title: "Líneas de crédito",
    category: "Dashboard corporativo",
    year: "2026",
    status: "Privado",
    cover: "assets/img/dashboard-wide.webp",
    coverAlt:
      "Dashboard corporativo de líneas de crédito con KPIs y gráfica de colocación.",
    summary:
      "Control operativo para administrar afiliados, líneas de crédito y métricas financieras. Una interfaz densa donde cada número tiene dueño y cada acción deja rastro.",
    role: "Arquitectura frontend y UI",
    stack: [
      "HTML5",
      "CSS3",
      "JavaScript modular",
      "Supabase",
      "PostgreSQL",
      "Row Level Security",
    ],
    links: [
      {
        label: "Solicitar demo privada",
        href: `mailto:georgemm28d@gmail.com?subject=Demo%20dashboard%20de%20l%C3%ADneas%20de%20cr%C3%A9dito`,
        external: false,
      },
    ],
    gallery: [
      {
        src: "assets/img/dashboard-detail.webp",
        alt: "Detalle de afiliado con roles, permisos, cupo e historial de movimientos.",
        caption: "Detalle / roles, permisos y trazabilidad",
      },
      {
        src: "assets/img/dashboard-wide.webp",
        alt: "Resumen de cartera con KPIs, tendencia y movimientos recientes.",
        caption: "Resumen / KPIs, tendencia y movimientos",
      },
    ],
    note: "Proyecto corporativo privado. Las cifras y los nombres mostrados son datos de referencia anonimizados.",
  },

  {
    id: "orbital",
    number: "03",
    title: "Orbital Cell 404-B",
    category: "Game Dev · Pixel Art",
    year: "2026",
    status: "En desarrollo",
    cover: "assets/img/orbital-title.png",
    coverAlt:
      "Pantalla de título pixel art de Orbital Cell 404-B con nave y planetas.",
    coverPixel: true,
    summary:
      "Roguelite bullet-hell top-down con humor negro. Combate rápido, celdas orbitales que cambian y pixel art dibujado a mano. PC y móvil.",
    role: "Diseño de juego, programación y pixel art",
    stack: ["Godot 4", "GDScript", "LibreSprite", "Pixel Art", "Multiplataforma"],
    links: [
      {
        label: "Seguir el desarrollo",
        href: "https://github.com/georgemm28d",
        external: true,
      },
    ],
    gallery: [
      {
        src: "assets/img/orbital-gameplay.png",
        alt: "Gameplay pixel art con nave, balas, enemigos y HUD.",
        caption: "Gameplay / HUD, oleadas y feedback de impacto",
        pixel: true,
      },
      {
        src: "assets/img/orbital-title.png",
        alt: "Pantalla de título pixel art del juego.",
        caption: "Título / dirección de arte y tono",
        pixel: true,
      },
    ],
    note: "Proyecto indie en desarrollo: Godot 4, GDScript y pixel art nativo.",
  },

  {
    id: "vantix",
    number: "04",
    title: "Vantix",
    category: "Web App modular",
    year: "2026",
    status: "Experimental",
    cover: "assets/img/vantix-wide.webp",
    coverAlt:
      "Sistema Vantix con espécimen tipográfico, tokens y componentes de interfaz.",
    summary:
      "Aplicación web modular y laboratorio de interfaces: componentes sin dependencias, tokens, documentación y patrones de interacción reutilizables.",
    role: "Diseño de interfaz y arquitectura frontend",
    stack: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "Custom Properties",
      "Design Tokens",
      "Accesibilidad",
    ],
    links: [
      {
        label: "Ver más en GitHub",
        href: "https://github.com/georgemm28d",
        external: true,
      },
    ],
    gallery: [
      {
        src: "assets/img/vantix-detail.webp",
        alt: "Componentes de Vantix: tipografía, botones, formularios y motion.",
        caption: "Componentes / estados, tokens y motion",
      },
      {
        src: "assets/img/vantix-wide.webp",
        alt: "Espécimen tipográfico y sistema de color de Vantix.",
        caption: "Sistema / tipografía, color y retícula",
      },
    ],
    note: "Laboratorio personal y experimental. Decisiones de UI que luego aterrizan en productos reales.",
  },
];

export const getProject = (id) =>
  PROJECTS.find((project) => project.id === id);

export const getNextProject = (id) => {
  const index = PROJECTS.findIndex((project) => project.id === id);
  return PROJECTS[(index + 1) % PROJECTS.length];
};
