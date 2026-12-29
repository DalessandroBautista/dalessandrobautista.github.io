import "@fontsource/jersey-10/latin.css";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "./habitacion/habitacion.css";
import { CARTELES, cartel, mostrarFicha } from "./habitacion/fichas.js";
import { acercar } from "./habitacion/lluvia.js";

const $ = (q) => document.querySelector(q);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const caja = $("#caja");
const luz = $("#luz");
const puntos = $("#puntos");
const nombre = document.title;
const carteles = CARTELES.map(([id, titulo, detalle]) => ({
  id,
  titulo,
  nodo: cartel(id, titulo, detalle, abrir),
}));
puntos.append(...carteles.map((c) => c.nodo));
let escena = null;
let actual = null;

// Los enlaces de los diseños anteriores (#proyecto/x, #isla/x, #cv) siguen abriendo su ficha.
function leerRuta() {
  let id = location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  id = id.replace(/^(isla[-/]|mar\/|proyecto\/)/, "");
  if (["cv", "sobre-mi"].includes(id)) return "yo";
  return id !== "yo" && carteles.some((c) => c.id === id) ? id : null;
}

function abrir(pedido, guardar = true) {
  const id = pedido === "cv" ? "yo" : pedido;
  if (id === actual) return;
  const anterior = actual;
  actual = id;
  if (guardar)
    history.pushState(
      null,
      "",
      id
        ? "#" + (id === "yo" ? "sobre-mi" : id)
        : location.pathname + location.search,
    );

  const cartelActual = carteles.find((c) => c.id === id);
  document.title = cartelActual ? cartelActual.titulo + " · " + nombre : nombre;
  document.body.classList.toggle("lejos", !!id);
  puntos.inert = !!id;
  escena?.irA(id);
  acercar(id === "yo");
  if (id) {
    document.body.classList.toggle("perfil", id === "yo");
    const titulo = mostrarFicha(caja, id, abrir);
    setTimeout(() => titulo.focus({ preventScroll: true }), 350);
  } else {
    carteles
      .find((c) => c.id === anterior)
      ?.nodo.firstChild.focus({ preventScroll: true });
  }
}

addEventListener("popstate", () => abrir(leerRuta(), false));
addEventListener("keydown", (e) => e.key === "Escape" && abrir(null));
luz.addEventListener("click", () => {
  if (escena)
    luz.textContent = escena.lampara()
      ? "Apagar la lámpara"
      : "Prender la lámpara";
});

abrir(leerRuta(), false);
async function entrar() {
  try {
    const { crearEscena } = await import("./habitacion/escena.js");
    escena = await crearEscena({ lienzo: $("#c"), carteles, quieto, abrir });
    escena.irA(actual);
  } catch (error) {
    // Sin WebGL o sin datos, los carteles y las fichas funcionan igual sobre una imagen fija.
    console.warn("La habitación en 3D no está disponible:", error);
    document.body.classList.add("sin3d");
  }
  document.body.classList.remove("cargando");
  $("#carga").classList.add("lista");
}
entrar();
