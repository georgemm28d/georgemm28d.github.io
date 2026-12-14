export const SITE = {
  name: "George",
  role: "Desarrollador Full-Stack",
  email: "georgemm28d@gmail.com",
  github: "https://github.com/georgemm28d",
  location: "Valencia, Carabobo",
  timezone: "America/Caracas",
  availability: "Disponible para proyectos",
};

export const SUPABASE = {
  url: "", // "https://xxxxxxxxxxxx.supabase.co"
  anonKey: "", // "eyJhbGciOi..."
  table: "contact_messages",
};

export const PROJECTS = [
  {
    slug: "jaazi-barber",
    title: "Jaazi Barber",
    location: "Reservas · 2025",
    url: "proyectos/jaazi-barber.html",
    description:
      "Reservas públicas, agenda privada y panel de ingresos en tiempo real con Supabase y PostgreSQL RLS.",
    image: "assets/img/jaazi-poster.webp",
    tags: [
      { label: "Web App", variant: "sector" },
      { label: "En producción", variant: "award" },
      { label: "Supabase", variant: "status" },
    ],
  },
  {
    slug: "vantix",
    title: "Vántix",
    location: "SaaS B2B · 2026",
    url: "https://github.com/georgemm28d",
    description:
      "Plataforma multi-tenant offline-first de ventas de campo, cobranza, portal B2B y facturación sobre Odoo 19.",
    image: "assets/img/vantix-wide.webp",
    tags: [
      { label: "Multi-Tenant", variant: "sector" },
      { label: "Offline-First", variant: "status" },
      { label: "TypeScript", variant: "market" },
    ],
  },
  {
    slug: "brief-online",
    title: "Brief Online",
    location: "Cloudflare · 2026",
    url: "https://github.com/georgemm28d",
    description:
      "Generador de briefs con enlaces cortos (/b/slug), exportación a PDF vectorial y entrega automática por Resend.",
    image: "assets/img/brief-online-cover.webp",
    tags: [
      { label: "Web App", variant: "sector" },
      { label: "PDF Vectorial", variant: "status" },
      { label: "Cloudflare", variant: "market" },
    ],
  },
  {
    slug: "golden-barber",
    title: "Golden Barber",
    location: "PWA Móvil · 2026",
    url: "https://github.com/georgemm28d",
    description:
      "Web app móvil-first en modo oscuro para reservas, agenda e ingresos construida con React, TypeScript y Supabase.",
    image: "assets/img/golden-barber-cover.webp",
    tags: [
      { label: "React", variant: "sector" },
      { label: "Supabase", variant: "status" },
      { label: "PWA", variant: "market" },
    ],
  },
  {
    slug: "lineas-de-credito",
    title: "Líneas de Crédito",
    location: "Fintech · 2026",
    url: "mailto:georgemm28d@gmail.com?subject=Demo%20dashboard%20de%20l%C3%ADneas%20de%20cr%C3%A9dito",
    description:
      "Dashboard corporativo de afiliados, cupos de crédito, roles, permisos y trazabilidad financiera con PostgreSQL RLS.",
    image: "assets/img/dashboard-wide.webp",
    tags: [
      { label: "Dashboard", variant: "sector" },
      { label: "PostgreSQL", variant: "status" },
      { label: "Privado", variant: "market" },
    ],
  },
  {
    slug: "asda-agregados",
    title: "ASDA Agregados",
    location: "Editorial · 2025",
    url: "https://georgemm28d.github.io/asda-web/",
    description:
      "Landing page editorial industrial sin dependencias orientada a conversión directa por WhatsApp.",
    image: "assets/img/asda-cover.webp",
    tags: [
      { label: "Landing Page", variant: "sector" },
      { label: "En vivo", variant: "status" },
      { label: "Vanilla JS", variant: "market" },
    ],
  },
];
