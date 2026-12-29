# Portfolio de Bautista D'Alessandro

Una habitación violeta en 3D, de noche y con lluvia, con La Plata del otro lado de
la ventana. Cada objeto del escritorio es un proyecto; la señal en el cielo abre
"Sobre mí" (perfil, experiencia, formación y CV) y el teléfono rojo, el contacto.

## Stack

- JavaScript sin framework y Vite 5
- three.js: la escena se dibuja a baja resolución con tramado a 16 colores
- WebAudio: la lluvia y los truenos se sintetizan, no hay archivos de audio
- ESLint para lint

Respeta `prefers-reduced-motion`. Sin WebGL muestra la escena como imagen fija, con
los mismos carteles y fichas.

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
  Diagonal. Para sumar uno, agregá su cartel en `src/habitacion/fichas.js` y su
  objeto en `src/habitacion/escena.js` (`obj`, `DEST` y `ALTO`).
- Cada ficha tiene enlace directo: `#que-hay`, `#ludivo`, `#sobre-mi`, `#contacto`.
  Los enlaces de los diseños anteriores (`#cv`, `#proyecto/<id>`, `#isla/<id>`)
  siguen funcionando.

## La ciudad

`src/habitacion/datos/` tiene sólo la parte de La Plata que se ve por la ventana. Se
genera con `node scripts/recortar-ciudad.mjs <carpeta>` a partir de `ciudad.json` y
`ciudad.bin` de Diagonal. Los datos son © colaboradores de OpenStreetMap y Microsoft
(ODbL): el crédito tiene que quedar visible en la página.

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
src/main.js             carteles, rutas y diálogo
src/habitacion/         escena 3D, ciudad, lluvia, fichas y estilos
src/portfolio/          contenido (content.js) y pantallas del diseño de islas, sin uso
scripts/                recorte de los datos de la ciudad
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
