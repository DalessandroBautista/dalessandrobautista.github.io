# Portfolio de Bautista D'Alessandro

Portfolio en pixel art ambientado en La Plata de noche. El monitor abre un radar
interactivo. También se puede entrar directamente a la galería, el CV y los
canales de contacto. Las flechas izquierda y derecha cambian la señal del radar.
Escape vuelve a la galería desde una ficha o al inicio desde otra pantalla.

## Stack

- React 18 + Vite 5
- Escenas WebP, animaciones CSS y soporte para movimiento reducido
- `lucide-react` para iconografía
- ESLint para lint

## Requisitos

- Node.js 18 o superior (recomendado 20 LTS)
- npm

## Puesta en marcha

```sh
npm ci        # instala dependencias exactas del package-lock
npm run dev   # servidor de desarrollo con HMR
```

Vite imprime la URL local (por defecto `http://localhost:5173`).

## Build y previsualización

```sh
npm run build     # genera dist/
npm run preview   # sirve dist/ localmente
npm run lint      # ESLint
```

## Contenido

Los datos de perfil y proyectos viven en `src/portfolio/content.js`:

- `profile`: nombre, rol, ubicación, bio, contacto, CV, skills, experiencia y
  educación. El CV se resuelve en la app como
  `${import.meta.env.BASE_URL}cv.pdf` (y `cv-en.pdf`); en `content.js`
  sólo se guarda el nombre del archivo, sin barra inicial.
- `projects` reúne Qué Hay, Copa del Pueblo, Ludivo, BurgerMaps, OrbWisp y
  Diagonal. Para sumar una ficha, agregá su imagen en `public/noche/<id>.webp`,
  su ícono y su posición en el radar en `src/App.jsx`. Los puntos del radar son
  ilustrativos. El enlace directo de una ficha es `#proyecto/<id>`.
- Las rutas principales son `#inicio`, `#radar`, `#proyectos`, `#cv` y `#contacto`.
  Las rutas anteriores de las islas también abren las fichas.

## Deploy en GitHub Pages

Repositorio público: `DalessandroBautista/dalessandrobautista.github.io`. Al
llamarse así, GitHub lo publica como sitio de usuario en
`https://dalessandrobautista.github.io/`, con base `/` (la de Vite por defecto).

El workflow `.github/workflows/pages.yml` corre en cada push a `main` y también
a mano (`workflow_dispatch`): ejecuta `npm ci`, construye, sube el artefacto de
Pages y lo despliega. Pages está configurado con **GitHub Actions** como fuente.

```sh
npm run build     # base /
npm run preview   # sirve dist/ localmente
```

Después de publicar, comprobá que `https://dalessandrobautista.github.io/` y
`https://dalessandrobautista.github.io/cv.pdf` respondan
sin 404. El PDF vive en `public/` y Vite lo copia a `dist/`.

## Estructura

```
public/                 archivos estáticos (CV, favicon)
src/App.jsx             composición general y navegación
src/portfolio/          contenido y escena del portfolio
public/noche/           escenas de la ciudad en pixel art
src/styles/night.css    estilos del portfolio nocturno
.github/workflows/      workflow manual de deploy a GitHub Pages
docs/                   contrato de implementación y revisión de contenido
designs/                referencias visuales e historial de diseño
```

## CV en PDF

El CV en español (`public/cv.pdf`) y en inglés (`public/cv-en.pdf`) se generan desde
`cv/cv-data.mjs` con Chrome headless:

```bash
npm run cv
```

Editá el contenido en `cv/cv-data.mjs`, regenerá y commiteá los PDF. URLs públicas:
`https://dalessandrobautista.github.io/cv.pdf` y `https://dalessandrobautista.github.io/cv-en.pdf`.
