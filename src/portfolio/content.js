// Contenido del portfolio insular.
// Fuentes de datos:
// - cv/cv-data.mjs (fuente del CV en PDF: public/cv.pdf y public/cv-en.pdf, generados con `npm run cv`)
// - Repositorio de sólo lectura Copa del Pueblo (/home/bautista/Documentos/Personal/duelo-del-pueblo)
// - Repositorio de sólo lectura Qué Hay (/home/bautista/Documentos/Personal/ideas/agendaeventoslp-web)
// - Sitios web públicos: https://copadelpueblo.com.ar y https://quehay.site
// No inventar métricas, logros ni empleos que no estén respaldados por esas fuentes.
// El CV se resuelve en la app con import.meta.env.BASE_URL; acá va sólo el nombre del archivo.

import { cvVersion } from './cvVersion.js';

export const profile = {
  name: "Bautista D'Alessandro",
  role: 'Desarrollador Java Fullstack',
  location: 'La Plata, Argentina',
  workLocation: 'Buenos Aires (modalidad híbrida)',
  bio: 'Desarrollador Java Fullstack con más de 4 años de experiencia en el desarrollo, mantenimiento y modernización de aplicaciones empresariales críticas de alcance nacional, vinculadas a control, fiscalización y trazabilidad agroalimentaria. Trabajo con Java 11/17, Spring Boot, Hibernate/JPA, Oracle, React y TypeScript, en todo el ciclo de desarrollo: análisis y diseño, code review, testing, despliegue y soporte post-implementación. Por fuera del trabajo diseño, construyo y opero productos web propios en producción.',
  email: 'dalessandrobau@gmail.com',
  github: 'https://github.com/DalessandroBautista',
  linkedin: 'https://linkedin.com/in/bautistadalessandro',
  cvUrl: `cv.pdf?v=${cvVersion}`,
  cvUrlEn: `cv-en.pdf?v=${cvVersion}`,
  skills: [
    'Java 11/17',
    'Spring Boot',
    'Hibernate/JPA',
    'React',
    'TypeScript',
    'Oracle',
    'PostgreSQL',
    'Docker',
    'Keycloak',
    'Git',
  ],
  skillGroups: [
    { category: 'Backend', skills: ['Java 11/17', 'Spring Boot', 'Hibernate/JPA', 'Maven', 'APIs REST', 'JHipster', 'Node.js (Fastify)'] },
    { category: 'Frontend', skills: ['React', 'TypeScript', 'Next.js', 'Vue.js', 'HTML', 'CSS'] },
    { category: 'Bases de datos', skills: ['Oracle', 'PostgreSQL', 'SQL'] },
    { category: 'Infraestructura y seguridad', skills: ['Docker', 'Keycloak', 'Linux', 'WildFly', 'JBoss', 'Vercel'] },
    { category: 'Integraciones', skills: ['REST', 'SOAP', 'JSON', 'OAuth'] },
    { category: 'Herramientas', skills: ['Git', 'GitLab', 'SVN', 'Jira', 'JasperReports', 'Vitest', 'Playwright'] },
    { category: 'Prácticas', skills: ['Scrum', 'Code review', 'Testing', 'Integración de sistemas', 'Modernización de legacy'] },
  ],
  experience: [
    {
      role: 'Desarrollador Java Fullstack Semi Senior',
      organization:
        'SENASA · Servicio Nacional de Sanidad y Calidad Agroalimentaria',
      period: 'Diciembre 2021 – Actualidad',
      location: 'Buenos Aires (modalidad híbrida)',
      description:
        'Desarrollo y modernización de aplicaciones críticas de alcance nacional con Java, Spring Boot, Oracle, React y TypeScript.',
      highlights: [
        'Desarrollo de funcionalidades y mantenimiento evolutivo de aplicaciones de uso nacional con Java 11/17, Spring Boot, Oracle SQL, React y TypeScript.',
        'Implementación de reglas de negocio críticas para procesos de control, fiscalización, certificación y trazabilidad agroalimentaria.',
        'Desarrollo y mantenimiento de APIs REST e integraciones entre sistemas, incluidos servicios legacy REST y SOAP.',
        'Containerización de aplicaciones con Docker y autenticación y autorización centralizadas con Keycloak.',
        'Modernización de aplicaciones Java legacy: actualización de dependencias, frameworks y servidores JBoss/WildFly.',
        'Migración de repositorios de SVN a Git/GitLab, preservando historial, versionado y ramas de desarrollo.',
        'Reportes con JasperReports; análisis, diseño, code review, testing, despliegues y soporte post-implementación junto a equipos técnicos y funcionales (Scrum, Jira).',
      ],
    },
  ],
  education: [
    {
      title: 'Licenciatura en Sistemas (4.º año)',
      organization: 'Universidad Nacional de La Plata (UNLP)',
      period: '2017 – En curso',
    },
  ],
  languages: [
    { language: 'Español', level: 'Nativo' },
    { language: 'Inglés', level: 'Lectura de documentación técnica' },
  ],
};

export const skillGroups = profile.skillGroups;
export const languages = profile.languages;

export const projects = [
  {
    id: 'inicio',
    title: 'Inicio',
    kind: 'home',
    shortDescription:
      'Quién soy, qué hago y qué proyectos vas a encontrar en este portfolio.',
    description:
      "Soy Bautista D'Alessandro, desarrollador Java Fullstack con foco en backend. Acá reúno los proyectos que construyo y mantengo: sistemas de gestión, aplicaciones de escritorio, mapas y juegos. Recorré las islas para conocerlos y escribime si querés contactarme.",
    tagline: 'Desarrollador Java Fullstack orientado a backend',
    about:
      'Portfolio insular navegable. Presenta mi trayectoria profesional, experiencia en sistemas críticos del sector público y proyectos personales en producción.',
    role: 'Desarrollador Fullstack',
    features: [
      'Navegación interactiva por islas con canvas 2D y pixel art',
      'Rutas directas con historial y soporte completo de teclado',
      'CV completo interactivo y versión optimizada para impresión',
      'Diseño accesible con soporte para movimiento reducido',
    ],
    stack: ['React', 'Vite', 'Canvas API', 'CSS moderno'],
    status: 'En desarrollo',
    image: null,
    imageAlt: null,
    tags: ['Desarrollador Java Fullstack', 'Java', 'Spring Boot', 'React'],
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: 'que-hay',
    title: 'Qué Hay',
    kind: 'agenda',
    shortDescription: 'Agenda de eventos, recitales y fiestas en La Plata, CABA y Miami.',
    description:
      'Sitio que reúne en un solo lugar la agenda de La Plata, CABA y Miami: eventos, recitales y fiestas para saber qué hay para hacer en cada ciudad.',
    tagline: 'La agenda de La Plata, CABA y Miami en un solo lugar',
    about:
      'Plataforma web colaborativa para descubrir y compartir eventos, recitales y salidas. Nació en La Plata y hoy reúne tres ciudades en el mismo sitio: La Plata, CABA y Miami. Permite explorar qué hacer por fecha, lugar y presupuesto mediante un mapa interactivo y filtros avanzados, además de publicar eventos y guardar recordatorios.',
    role: 'Creador y desarrollador fullstack: concepción, arquitectura, desarrollo de backend y frontend, modelo de datos y despliegue continuo.',
    features: [
      'Una agenda propia para cada ciudad: La Plata, CABA y Miami',
      'Versión de Miami en inglés y español',
      'Mapa interactivo con geolocalización de eventos culturales y salidas',
      'Filtros avanzados por fecha, lugar y presupuesto',
      'Detalle completo por evento con flyer, ubicación y accesos',
      'Publicación colaborativa de eventos con carga simplificada',
      'Autenticación con Google OAuth y guardado de eventos favoritos',
    ],
    stack: [
      'React',
      'TypeScript',
      'Vite',
      'React Leaflet',
      'Fastify',
      'Neon Postgres',
      'Drizzle ORM',
      'Vercel',
      'Render',
    ],
    status: 'En producción',
    image: 'projects/que-hay.webp',
    imageAlt:
      'Tres capturas de Qué Hay en el celular, con las agendas de La Plata, CABA y Miami',
    tags: ['Agenda cultural', 'La Plata', 'CABA', 'Miami', 'Eventos'],
    liveUrl: 'https://quehay.site',
    repoUrl: null,
  },
  {
    id: 'copa-del-pueblo',
    title: 'Copa del Pueblo',
    kind: 'copa',
    shortDescription:
      'Duelo del Pueblo: juego de cartas de fútbol argentino por turnos.',
    description:
      'Duelo del Pueblo es un juego de cartas coleccionables de fútbol argentino por turnos, que se juega gratis en el navegador en copadelpueblo.com.ar.',
    tagline:
      'Juego de cartas coleccionables por turnos del fútbol argentino de todas las épocas',
    about:
      'Juego web por turnos ambientado en el fútbol argentino histórico y contemporáneo ("Duelo del Pueblo"). Construido sobre un monorepo modular con un motor de reglas determinista y versionado (rulesets), soporte para partidas contra CPU heurística y multijugador en tiempo real con repetición jugada a jugada.',
    role: 'Creador y desarrollador fullstack: diseño e implementación del motor determinista de reglas por turnos, CPU con IA heurística, backend API, interfaz web y suite de pruebas automatizadas.',
    features: [
      'Motor determinista de reglas por turnos con reglas versionadas',
      'Partidas contra CPU con IA heurística y simulación de jugadas',
      'Constructor y validador de mazos personalizados ("Mazos del Duelo")',
      'Replay determinista y relato jugada a jugada a partir del log de comandos',
      'Autenticación de usuarios y persistencia de partidas en PostgreSQL',
    ],
    stack: [
      'Next.js 16 (App Router)',
      'React 19',
      'TypeScript',
      'PostgreSQL',
      'Vitest',
      'Playwright',
      'Vercel',
    ],
    status: 'En producción',
    image: 'projects/copa-del-pueblo.webp',
    imageAlt:
      'Captura de pantalla de Copa del Pueblo mostrando el tablero del Duelo del Pueblo',
    tags: ['Juego de cartas', 'Fútbol argentino', 'Navegador'],
    liveUrl: 'https://copadelpueblo.com.ar',
    repoUrl: null,
  },
  {
    id: 'ludivo',
    title: 'Ludivo',
    kind: 'biblioteca',
    shortDescription: 'Tus juegos de PC en una sola biblioteca.',
    description: 'Reuní tus juegos de distintas tiendas y abrilos desde el mismo lugar.',
    tagline: 'Una biblioteca para todas tus tiendas de PC',
    about: 'Ludivo reúne juegos de Steam, Epic, GOG, Xbox, Lutris y carpetas propias. Explica qué encontró en el disco y cómo sabe si un juego está instalado.',
    role: 'Desarrollé la integración de bibliotecas y el flujo de detección y lanzamiento desde el escritorio.',
    features: ['Detección de instalaciones locales', 'Agrupación de duplicados y carátulas', 'Inicio desde el launcher correspondiente'],
    stack: ['Rust', 'HTTP', 'JSON'],
    status: 'Disponible',
    image: 'projects/ludivo.webp',
    tags: ['Escritorio', 'Gaming'],
    liveUrl: 'https://ludivo.vercel.app/',
  },
  {
    id: 'burgermaps',
    title: 'BurgerMaps',
    kind: 'mapa',
    shortDescription: 'Hamburgueserías abiertas en La Plata, con menús y precios.',
    description: 'Compará hamburguesas por precio, ingredientes y distancia antes de salir a comer.',
    tagline: 'Dónde comer una hamburguesa en La Plata',
    about: 'Un mapa y un comparador para elegir entre los locales de la ciudad, consultar promociones y revisar qué está abierto.',
    role: 'Armé el comparador, el cálculo de horarios y las vistas para explorar el mapa desde el celular.',
    features: ['Filtros por ingredientes y tamaño', 'Horarios y distancia al local', 'Temas gráficos con modo día y noche'],
    stack: ['JavaScript', 'CSS', 'Node.js'],
    status: 'En producción',
    image: 'projects/burgermaps.webp',
    tags: ['Gastronomía', 'La Plata'],
    liveUrl: 'https://burgermaps.site/',
  },
  {
    id: 'orbwisp',
    title: 'OrbWisp',
    kind: 'asistente',
    shortDescription: 'Un asistente de escritorio que responde a tu voz.',
    description: 'Señalá un elemento en pantalla y pedí ayuda por voz mientras trabajás.',
    tagline: 'Voz y puntero para interactuar con tu escritorio',
    about: 'Asistente de código abierto para Linux, Windows y macOS. La demo web permite explorar la interacción sin habilitar el micrófono ni capturar la pantalla.',
    role: 'Integré voz, contexto visual y herramientas de IA en una aplicación de escritorio y preparé la simulación web.',
    features: ['Interacción por voz y puntero', 'Configuración de idiomas', 'Integración con asistentes de línea de comandos'],
    stack: ['Python', 'Qt', 'FFmpeg'],
    status: 'Código abierto',
    image: 'projects/orbwisp.webp',
    tags: ['IA', 'Escritorio'],
    liveUrl: 'https://orbwisp.com/',
  },
  {
    id: 'diagonal',
    title: 'Diagonal',
    kind: 'juego',
    shortDescription: 'Un juego de entregas entre las diagonales de La Plata.',
    description: 'Recorré el casco urbano a escala real con una soga y un dron hornero.',
    tagline: 'La Plata a escala 1:1 en el navegador',
    about: 'Vera es una mensajera que cruza la ciudad balanceándose entre edificios. En las zonas bajas, un dron hornero sostiene el gancho.',
    role: 'Construí la escena urbana en 3D y trabajé en la física del desplazamiento y las colisiones.',
    features: ['Casco urbano a escala real', 'Movimiento con soga y gancho', 'Asistencia del dron en zonas bajas'],
    stack: ['Three.js', 'JavaScript', 'Vite'],
    status: 'Prototipo',
    tags: ['Juego 3D', 'La Plata'],
  },
  {
    id: 'contacto',
    title: 'Contacto',
    kind: 'contact',
    shortDescription: 'Escribime: email, LinkedIn, GitHub y CV.',
    description:
      'Canales directos para conversar sobre oportunidades laborales, proyectos o colaboraciones: correo electrónico, perfiles profesionales de LinkedIn y GitHub, o descarga de mi currículum en PDF.',
    tagline: 'Canales directos de comunicación profesional y perfiles',
    about:
      'Página de contacto del portfolio insular. Reúne vías directas para escribirme por correo, conectar en redes profesionales o descargar mi currículum vitae actualizado.',
    role: 'Desarrollador Java Fullstack',
    features: [
      'Copia rápida de email al portapapeles con confirmación accesible',
      'Enlaces directos a perfiles profesionales en LinkedIn y GitHub',
      'Descarga directa del CV actualizado en formato PDF',
    ],
    stack: ['Email', 'LinkedIn', 'GitHub', 'CV (PDF)'],
    status: 'Disponible',
    image: null,
    imageAlt: null,
    tags: ['Email', 'LinkedIn', 'GitHub', 'CV'],
    liveUrl: null,
    repoUrl: null,
  },
];
