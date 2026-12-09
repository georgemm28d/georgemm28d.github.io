/* ==========================================================================
   PROJECT DATA — una sola fuente de verdad para el índice y los casos
   --------------------------------------------------------------------------
   Para añadir un proyecto:
   1. Copia un objeto del array y cambia su `id` (único, sin espacios).
   2. Añade sus imágenes en /assets/img.
   3. Ajusta `filter` a uno de: "web" | "dashboards" | "gamedev".
   El índice, los filtros y el caso de estudio se generan automáticamente.
   ========================================================================== */

import { SITE } from "./site.js";

export const PROJECTS = [
  {
    id: "jaazi",
    number: "01",
    title: "Jaazi Barber",
    subtitle: "Sistemas multi-barbero",
    category: "Web & SaaS",
    filter: "web",
    year: "2025",
    status: "En producción",
    accent: "#C6482D",
    cover: "assets/img/jaazi-poster.webp",
    coverAlt:
      "Póster editorial del proyecto Jaazi Barber con capturas reales del sitio y del panel.",
    hero: "assets/img/preview-desktop.webp",
    heroAlt:
      "Vista de escritorio del sitio de Jaazi Barber: reservas y agenda para una barbería en Chía.",
    heroCaption: "Sitio público / reserva en tres pasos",
    summary:
      "Reservas públicas, agenda privada y operación multi-barbero en una sola plataforma. El cliente reserva en tres pasos; el barbero ve su día, sus bloqueos y sus ingresos desde el móvil.",
    role: "Diseño, frontend y backend",
    timeline: "2025 — Actualidad",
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
    challenge:
      "La agenda vivía en conversaciones y memoria. No había una vista compartida del día ni forma de que el cliente reservara, cambiara o cancelara por su cuenta. El reto: convertir una operación manual en un sistema con roles, disponibilidad real y cero filtración de datos personales.",
    approach: [
      "Reserva en tres pasos con disponibilidad calculada en el servidor, confirmación inmediata y archivo .ics.",
      "Panel privado con autenticación, roles de administrador, bloqueos, historial e ingresos estimados.",
      "Postgres con RLS y funciones SECURITY DEFINER: el cliente nunca lee bookings; la disponibilidad sale de una vista sin datos personales.",
      "Avisos por correo al barbero en cada alta o cambio, con trigger + pg_net + Resend y claves en Vault.",
    ],
    sections: [
      {
        label: "01 / El reto",
        title: "Una agenda que vivía en conversaciones.",
        body: [
          "Jaazi atiende con cita previa en Barbería Monarch, Chía. La agenda se gestionaba a mano: no existía una vista compartida del día ni una forma de que el cliente reservara, cambiara o cancelara sin hablar con alguien. Cada movimiento dependía de un mensaje y de que alguien recordara el hueco.",
          "El objetivo era doble: que el cliente complete una reserva en tres pasos y que el barbero pueda operar su día desde el móvil, sin depender de recordatorios manuales ni de una hoja de cálculo.",
        ],
      },
      {
        label: "02 / El sistema",
        title: "Reservar en tres pasos. Operar desde el móvil.",
        body: [
          "La web pública presenta servicios con precio y duración cerrados. El calendario bloquea el tiempo completo de cada servicio, no solo el inicio. La confirmación entrega un archivo .ics y el cliente puede revisar, reprogramar o cancelar con su teléfono.",
          "El panel privado concentra métricas del día, próximas citas, bloqueos, historial e ingresos estimados. La interfaz está pensada para usarse de pie, con una mano y entre dos cortes.",
        ],
        media: {
          src: "assets/img/preview-panel.webp",
          alt: "Panel privado de Jaazi Barber con métricas del día y agenda.",
          caption: "Panel / vista del día, bloqueos e ingresos estimados",
        },
      },
      {
        label: "03 / La decisión técnica",
        title: "La agenda no se lee desde el cliente.",
        body: [
          "El frontend nunca consulta la tabla bookings. La disponibilidad sale de public_busy, una vista que expone solo fecha y rango horario. Consultar una cita pasa por una función que exige el teléfono del cliente; cancelar o reprogramar operan sobre el código interno de esa cita junto al mismo teléfono.",
          "Toda la lógica de jornada, zona horaria, bloqueos y solapamientos vive en la base de datos. Si la anon key se copia, no hay nada que enumerar. RLS, funciones SECURITY DEFINER y una separación clara de roles sostienen la operación.",
        ],
        media: {
          src: "assets/img/shot-review.webp",
          alt: "Pantalla para revisar una cita existente usando solo el teléfono.",
          caption: "Revisión de cita / acceso con teléfono y código de reserva",
        },
      },
    ],
    quote: {
      text: "Corte con criterio. Sin esperas.",
      source: "Jaazi Barber / Chía, Colombia",
    },
    gallery: [
      {
        src: "assets/img/shot-booking-calendar.webp",
        alt: "Calendario de reservas con días y horarios disponibles.",
        caption: "Paso 2 — disponibilidad real y duración por servicio",
        layout: "half",
      },
      {
        src: "assets/img/shot-home-dark.webp",
        alt: "Sitio de Jaazi Barber en modo oscuro.",
        caption: "Home / modo oscuro y dirección de arte",
        layout: "half",
      },
      {
        src: "assets/img/preview-mobile.webp",
        alt: "Vista móvil del sitio de Jaazi Barber.",
        caption: "Reserva móvil / el flujo completo en una mano",
        layout: "half",
        portrait: true,
      },
    ],
    outcome:
      "Sitio en producción para un negocio real en Chía, Colombia. Reserva, revisión y cancelación funcionan sin intervención manual; el panel concentra la operación diaria y las notificaciones avisan al barbero en cada cambio.",
    note: "Proyecto real — Jaazi Barber en Barbería Monarch, Chía. Diseño, frontend, backend y despliegue.",
  },

  {
    id: "creditos",
    number: "02",
    title: "Líneas de crédito",
    subtitle: "Dashboard corporativo",
    category: "Dashboards",
    filter: "dashboards",
    year: "2026",
    status: "Privado / corporativo",
    accent: "#C6482D",
    cover: "assets/img/dashboard-wide.webp",
    coverAlt:
      "Placa editorial del dashboard de líneas de crédito con panel oscuro y gráficas.",
    hero: "assets/img/dashboard-wide.webp",
    heroAlt:
      "Interfaz del dashboard corporativo de líneas de crédito con KPIs y gráfica de colocación.",
    heroCaption: "Interfaz de referencia / datos anonimizados",
    summary:
      "Sistema web de control operativo para administrar afiliados, líneas de crédito y métricas financieras. Una interfaz densa donde cada número tiene dueño y cada acción deja rastro.",
    role: "Arquitectura frontend y UI",
    timeline: "2026",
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
        href: `mailto:${SITE.email}?subject=Demo%20dashboard%20de%20l%C3%ADneas%20de%20cr%C3%A9dito`,
        external: false,
      },
    ],
    challenge:
      "Ordenar una operación financiera con múltiples roles, estados y movimientos sin convertir el panel en una hoja de cálculo infinita. La información sensible exige permisos claros y una jerarquía visual que reduzca el error humano.",
    approach: [
      "Arquitectura frontend modular sin framework, con vistas y componentes reutilizables.",
      "Supabase como capa de datos: autenticación, tablas, vistas y políticas de acceso.",
      "Jerarquía de dashboard: KPIs, tendencia, movimientos recientes y detalle de afiliado.",
      "Estados, validaciones y confirmaciones para operaciones sensibles.",
    ],
    sections: [
      {
        label: "01 / El reto",
        title: "Densidad sin ruido.",
        body: [
          "El sistema debía reunir afiliados, líneas de crédito, cupos, pagos y comisiones en una sola superficie. La dificultad no era mostrar datos, sino decidir cuáles merecen la primera mirada y cuáles deben esperar a una segunda capa.",
          "Cada rol necesita una verdad distinta: administración ve la cartera completa; operación necesita el detalle del afiliado; dirección necesita tendencia. La interfaz tenía que cambiar de lente sin duplicar pantallas.",
        ],
      },
      {
        label: "02 / La interfaz",
        title: "Jerarquía antes que decoración.",
        body: [
          "El resumen abre con tres KPIs, una tendencia de colocación y los movimientos recientes. El detalle del afiliado concentra cupo, cuota, próximo pago e historial. La retícula, la tipografía monoespaciada para cifras y el contraste de estados hacen el resto.",
          "La paleta es deliberadamente corta: tinta, papel y un acento cálido. El color no decora; señala estado, riesgo o acción.",
        ],
        media: {
          src: "assets/img/dashboard-wide.webp",
          alt: "Vista general del dashboard con KPIs y gráfica de colocación mensual.",
          caption: "Resumen de cartera / KPIs, tendencia y movimientos",
        },
      },
      {
        label: "03 / El sistema",
        title: "Permisos antes que pantallas.",
        body: [
          "La capa de datos se diseñó con RLS y vistas específicas por rol. El frontend consume solo lo que necesita y las operaciones sensibles pasan por validaciones de estado, no solo por validaciones de formulario.",
          "El resultado es una base de producto operable: componentes reutilizables, estados consistentes y un flujo de afiliación que se puede auditar.",
        ],
        media: {
          src: "assets/img/dashboard-detail.webp",
          alt: "Detalle de afiliado con cupo, cuota, próximo pago e historial de movimientos.",
          caption: "Detalle de afiliado / permisos, estados y trazabilidad",
        },
      },
    ],
    quote: {
      text: "Cada número tiene dueño. Cada acción deja rastro.",
      source: "Principio de producto / Dashboard de cartera",
    },
    gallery: [
      {
        src: "assets/img/dashboard-detail.webp",
        alt: "Vista de detalle de un afiliado con historial de movimientos.",
        caption: "Detalle de afiliado / historial y estados",
        layout: "full",
      },
    ],
    outcome:
      "Una base de producto para operación interna: vistas separadas por rol, métricas legibles y un flujo de afiliación trazable. La interfaz de referencia se presenta con datos anonimizados.",
    note: "Proyecto corporativo privado. Las cifras y nombres mostrados son datos de referencia anonimizados.",
  },

  {
    id: "orbital",
    number: "03",
    title: "Orbital Cell 404-B",
    subtitle: "Roguelite bullet-hell 2.5D",
    category: "Game Dev & Pixel Art",
    filter: "gamedev",
    year: "2026",
    status: "En desarrollo",
    accent: "#C6F24E",
    cover: "assets/img/orbital-gameplay.png",
    coverAlt:
      "Escena pixel art de Orbital Cell 404-B con nave, planetas y enemigos.",
    coverPixel: true,
    hero: "assets/img/orbital-gameplay.png",
    heroAlt:
      "Gameplay pixel art de Orbital Cell 404-B: nave, balas, enemigos y HUD.",
    heroCaption: "Gameplay / resolución base 320 × 200",
    heroPixel: true,
    summary:
      "Roguelite bullet-hell top-down con humor negro satírico. Un bucle de combate rápido, celdas orbitales que cambian y pixel art dibujado a mano en LibreSprite. PC y móvil.",
    role: "Diseño de juego, programación y pixel art",
    timeline: "2026 — En desarrollo",
    stack: ["Godot 4.7.2", "GDScript", "LibreSprite", "Pixel Art", "Multiplataforma"],
    links: [
      {
        label: "Seguir el desarrollo",
        href: "https://github.com/georgemm28d",
        external: true,
      },
    ],
    challenge:
      "Hacer legible un bullet-hell caótico en pantallas pequeñas sin perder velocidad ni personalidad. El sistema de combate, la cámara 2.5D y el pixel art deben compartir la misma gramática visual: si el jugador no entiende lo que lo mató, el juego falla.",
    approach: [
      "Godot 4.7.2 + GDScript, con escenas modulares para enemigos, armas y salas.",
      "Combate top-down 2.5D con hitboxes claras, feedback de impacto y patrones de bala legibles.",
      "Pixel art nativo en LibreSprite, resolución base fija y escalado nearest-neighbor.",
      "Diseño multiplataforma: teclado y ratón en PC, controles táctiles en móvil.",
    ],
    sections: [
      {
        label: "01 / El reto",
        title: "Caos legible.",
        body: [
          "Un bullet-hell vive o muere por la lectura. La pantalla puede estar llena de balas, pero el jugador debe distinguir su hitbox, la amenaza real y la salida. En móvil, además, el pulgar ocupa parte de la pantalla y la atención se reparte.",
          "Orbital Cell 404-B usa una resolución base fija y una paleta corta para que la información importante nunca compita con el ruido. El humor negro está en la ficción, no en la legibilidad.",
        ],
      },
      {
        label: "02 / El sistema",
        title: "Un bucle, muchas muertes.",
        body: [
          "El combate se organiza en celdas orbitales: habitaciones compactas, oleadas cortas y decisiones de build entre una celda y la siguiente. La cámara 2.5D añade profundidad sin romper la lectura top-down.",
          "Godot permite separar enemigos, armas y patrones en escenas independientes. Esa modularidad hace que una nueva idea se pueda probar sin reescribir el juego.",
        ],
        media: {
          src: "assets/img/orbital-title.png",
          alt: "Título pixel art de Orbital Cell 404-B con planeta y nave.",
          caption: "Título / pixel art nativo, escalado nearest-neighbor",
          pixel: true,
        },
      },
      {
        label: "03 / La dirección",
        title: "Humor negro, sistema claro.",
        body: [
          "La sátira atraviesa arte, texto y sonido, pero no reemplaza las reglas. El objetivo es que el jugador quiera entender el sistema, no solo sobrevivir a él: combos, sinergias y decisiones que cambian el siguiente intento.",
          "El proyecto está en desarrollo activo. La dirección está fijada: combate rápido, lectura clara y una capa de humor que se note en cada celda.",
        ],
      },
    ],
    quote: {
      text: "Si el jugador no entiende lo que lo mató, el juego falla.",
      source: "Nota de diseño / Orbital Cell 404-B",
    },
    gallery: [
      {
        src: "assets/img/orbital-gameplay.png",
        alt: "Escena de gameplay con nave, balas y enemigos pixel art.",
        caption: "Gameplay / HUD, oleada y feedback de impacto",
        layout: "full",
        pixel: true,
      },
      {
        src: "assets/img/orbital-title.png",
        alt: "Pantalla de título pixel art del juego.",
        caption: "Título / dirección de arte y tono",
        layout: "full",
        pixel: true,
      },
    ],
    outcome:
      "Proyecto en desarrollo activo. El prototipo explora el bucle de combate, la cámara 2.5D y el pipeline de pixel art nativo con una identidad visual propia.",
    note: "Proyecto indie en desarrollo — Godot 4.7.2, GDScript y LibreSprite.",
  },

  {
    id: "vantix",
    number: "04",
    title: "Vantix",
    subtitle: "Laboratorio frontend",
    category: "Diseño UI & Web",
    filter: "web",
    year: "2026",
    status: "Experimental",
    accent: "#C6482D",
    cover: "assets/img/vantix-wide.webp",
    coverAlt:
      "Placa editorial de Vantix con espécimen tipográfico y componentes de interfaz.",
    hero: "assets/img/vantix-wide.webp",
    heroAlt:
      "Sistema de diseño Vantix con tipografía, botones, tokens de color y retícula.",
    heroCaption: "Sistema / tokens, componentes y documentación",
    summary:
      "Un laboratorio de interfaces y sistema de diseño: componentes web de carga instantánea, tokens, documentación y patrones de interacción reutilizables.",
    role: "Diseño de interfaz y arquitectura frontend",
    timeline: "2026 — Experimental",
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
        label: "Ver en GitHub",
        href: "https://github.com/georgemm28d/vantix",
        external: true,
      },
    ],
    challenge:
      "Construir una base de UI que se sienta propia sin depender de un framework. Cada componente debía ser accesible, rápido y fácil de recombinar, con una documentación que no se quedara obsoleta a la primera semana.",
    approach: [
      "Arquitectura HTML-first con CSS Custom Properties y capas (@layer).",
      "Componentes sin dependencias: botones, campos, navegación, feedback y estados.",
      "Motion con transform y opacity, siempre respetando prefers-reduced-motion.",
      "Documentación viva y demos de carga instantánea.",
    ],
    sections: [
      {
        label: "01 / El reto",
        title: "Una base propia, sin ataduras.",
        body: [
          "Los frameworks resuelven mucho, pero también imponen una forma de pensar. Vantix nace como laboratorio para recuperar el control: HTML semántico, CSS moderno y JavaScript suficiente. Nada más.",
          "El objetivo no era crear otro framework, sino un conjunto de decisiones reutilizables: tokens, componentes, estados y documentación que se puedan llevar de un proyecto a otro sin arrastrar una dependencia.",
        ],
      },
      {
        label: "02 / El sistema",
        title: "Tokens como contrato.",
        body: [
          "Color, tipografía, espaciado, radios, sombras y curvas viven en Custom Properties. Cambiar la identidad de un componente es cambiar una variable, no reescribir su CSS.",
          "La arquitectura usa capas para ordenar la cascada y componentes con estados explícitos: hover, focus, active, disabled, loading y error. La documentación muestra el código y el porqué.",
        ],
        media: {
          src: "assets/img/vantix-wide.webp",
          alt: "Espécimen tipográfico y componentes del sistema Vantix.",
          caption: "Sistema / tipografía, tokens y componentes",
        },
      },
      {
        label: "03 / La ejecución",
        title: "Ligero por defecto.",
        body: [
          "Cada interacción usa transform y opacity. Los botones tienen relleno deslizante, los campos validan en vivo y la navegación funciona con teclado. No hay librerías de animación ni runtime de componentes.",
          "El resultado es un laboratorio que sirve como banco de pruebas para decisiones de UI que luego aterrizan en productos reales.",
        ],
        media: {
          src: "assets/img/vantix-detail.webp",
          alt: "Componentes de Vantix: botones, formularios, navegación y motion.",
          caption: "Componentes / estados, accesibilidad y motion",
        },
      },
    ],
    quote: {
      text: "Sistema antes que pantalla.",
      source: "Principio de Vantix / Laboratorio frontend",
    },
    gallery: [
      {
        src: "assets/img/vantix-detail.webp",
        alt: "Detalle de componentes y especímenes del sistema Vantix.",
        caption: "Componentes / variantes, tokens y motion",
        layout: "full",
      },
    ],
    outcome:
      "Un entorno de pruebas para decisiones de UI que luego aterrizan en productos reales: componentes accesibles, carga instantánea y una identidad visual coherente.",
    note: "Laboratorio personal / experimental. Código y documentación en GitHub.",
  },
];

export const getProject = (id) => PROJECTS.find((project) => project.id === id);

export const getNextProject = (id) => {
  const index = PROJECTS.findIndex((project) => project.id === id);
  return PROJECTS[(index + 1) % PROJECTS.length];
};
