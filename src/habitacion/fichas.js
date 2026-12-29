import { profile, projects } from "../portfolio/content.js";
import { INVADER } from "./invader.js";

const base = import.meta.env.BASE_URL;
const proyecto = Object.fromEntries(projects.map((p) => [p.id, p]));

// El orden es el de lectura y el de la tecla Tab.
export const CARTELES = [
  ["yo", "Sobre mí", "Quién soy, experiencia y CV"],
  ["que-hay", "Qué Hay", "agenda de eventos"],
  ["copa-del-pueblo", "Copa del Pueblo", "juego de cartas de fútbol"],
  ["orbwisp", "OrbWisp", "asistente por voz"],
  ["burgermaps", "BurgerMaps", "mapa de hamburgueserías"],
  ["diagonal", "Diagonal", "juego en 3D"],
  ["ludivo", "Ludivo", "biblioteca de juegos"],
  ["contacto", "Contacto", "mail y redes"],
];
const PROPIOS = CARTELES.filter(([id]) => id !== "yo" && id !== "contacto");

function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
}

function enlace(texto, url) {
  const a = crear("a", "", texto);
  a.href = url;
  a.target = "_blank";
  a.rel = "noreferrer";
  return a;
}

function boton(texto, accion) {
  const b = crear("button", "", texto);
  b.type = "button";
  b.addEventListener("click", accion);
  return b;
}

export function cartel(id, nombre, detalle, abrir) {
  const nodo = crear("div", id === "yo" ? "punto senal" : "punto");
  const b = boton("", () => abrir(id));
  if (id === "yo")
    b.innerHTML = `<svg viewBox="0 0 13 10" aria-hidden="true"><path fill-rule="evenodd" d="${INVADER}"/></svg>`;
  b.append(nombre, " ", crear("small", "", detalle));
  nodo.append(b);
  return nodo;
}

function sobreMi(cuerpo, acciones, abrir) {
  const trabajo = profile.experience[0];
  const tareas = crear("ul");
  tareas.append(...trabajo.highlights.map((t) => crear("li", "", t)));

  const formacion = crear("div");
  formacion.append(crear("h3", "", "Formación"));
  for (const e of profile.education)
    formacion.append(
      crear("p", "baja", e.title),
      crear("p", "", e.organization),
      crear("p", "", e.period),
    );
  const idiomas = crear("div");
  idiomas.append(crear("h3", "", "Idiomas"));
  for (const l of profile.languages) {
    const linea = crear("p");
    linea.append(crear("strong", "", l.language), ": " + l.level);
    idiomas.append(linea);
  }
  const dos = crear("div", "perfil-dos");
  dos.append(formacion, idiomas);

  const tecnologias = crear("dl");
  for (const g of profile.skillGroups)
    tecnologias.append(
      crear("dt", "", g.category),
      crear("dd", "", g.skills.join(", ")),
    );
  const propios = crear("div", "propios");
  propios.append(
    ...PROPIOS.map(([id, nombre]) => boton(nombre, () => abrir(id))),
  );

  cuerpo.append(
    crear("p", "baja", profile.role + ". " + profile.location),
    crear("p", "", profile.bio),
    crear("h3", "", "Experiencia"),
    crear("p", "baja", trabajo.role),
    crear("p", "", trabajo.organization),
    crear("p", "", trabajo.period + ". " + trabajo.location),
    tareas,
    dos,
    crear("h3", "", "Con qué trabajo"),
    tecnologias,
    crear("h3", "", "Proyectos propios"),
    propios,
  );
  acciones.append(
    enlace("Bajar el CV", base + profile.cvUrl),
    enlace("In English", base + profile.cvUrlEn),
  );
}

/** Llena el cuadro de diálogo y devuelve su título, que recibe el foco. */
export function mostrarFicha(caja, id, abrir) {
  const cuerpo = crear("div");
  const acciones = crear("div", "fila");
  const titulo = crear("h2");
  titulo.id = "tit";
  titulo.tabIndex = -1;
  cuerpo.append(titulo);
  caja.replaceChildren(cuerpo);
  caja.scrollTop = 0;
  caja.classList.add("sola");

  if (id === "yo") {
    titulo.textContent = "Sobre mí";
    sobreMi(cuerpo, acciones, abrir);
  } else if (id === "contacto") {
    titulo.textContent = "Línea directa";
    cuerpo.append(crear("p", "baja", profile.email));
    acciones.append(
      enlace("Mandar mail", "mailto:" + profile.email),
      enlace("LinkedIn", profile.linkedin),
      enlace("GitHub", profile.github),
    );
  } else {
    const p = proyecto[id];
    titulo.textContent = p.title;
    cuerpo.append(
      crear("p", "baja", p.shortDescription),
      crear("p", "", p.about),
      crear("p", "con", p.stack.join(", ")),
    );
    if (p.liveUrl) acciones.append(enlace("Abrir " + p.title, p.liveUrl));
    if (p.image) {
      const captura = crear("img");
      captura.src = base + p.image;
      captura.alt = p.imageAlt || "Captura de " + p.title;
      caja.append(captura);
      caja.classList.remove("sola");
    }
  }
  acciones.append(boton("Volver a la habitación", () => abrir(null)));
  cuerpo.append(acciones);
  return titulo;
}
