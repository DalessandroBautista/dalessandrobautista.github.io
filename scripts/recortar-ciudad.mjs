// Recorta los datos de La Plata a lo que se ve por la ventana de la habitación.
// Uso: node scripts/recortar-ciudad.mjs <carpeta con ciudad.json y ciudad.bin de Diagonal>
// Datos © colaboradores de OpenStreetMap y Microsoft Building Footprints, licencia ODbL.
import { readFileSync, writeFileSync } from "node:fs";
import { OJO, RUMBO } from "../src/habitacion/mirador.js";

const origen = process.argv[2];
if (!origen) throw new Error("Falta la carpeta con ciudad.json y ciudad.bin");
const json = JSON.parse(readFileSync(origen + "/ciudad.json", "utf8"));
const crudo = readFileSync(origen + "/ciudad.bin");
const b = new Int16Array(crudo.buffer, crudo.byteOffset, crudo.length / 2);
const metros = 1 / json.escala;
const salida = [];

// Visible: cerca del mirador o dentro de los 100 grados a cada lado de la vista.
function visible(x, z, alcance) {
  const dx = x - OJO[0];
  const dz = z - OJO[2];
  const lejos = Math.hypot(dx, dz);
  if (lejos > alcance) return false;
  if (lejos < 150) return true;
  const giro = Math.atan2(dx, dz) - RUMBO;
  return Math.cos(giro) > Math.cos((100 * Math.PI) / 180);
}

// Edificio: cantidad de vértices, alto en decímetros, tono y vértices x, z.
let edificios = 0;
let id = 0;
for (const [, , inicio, cantidad] of json.indice) {
  let p = inicio;
  for (let k = 0; k < cantidad; k++, id++) {
    const n = b[p];
    const x = b[p + 4] * metros;
    const z = b[p + 5] * metros;
    if (Math.hypot(x + 300, z - 250) <= 1150 && visible(x, z, 1e9)) {
      const pegado = Math.hypot(x - OJO[0], z - OJO[2]) < 75;
      salida.push(n, pegado ? Math.min(b[p + 1], 90) : b[p + 1], id % 256);
      for (let j = 0; j < n; j++)
        salida.push(b[p + 4 + j * 3], b[p + 5 + j * 3]);
      edificios++;
    }
    p += 4 + n * 3;
  }
}

const capas = {};
for (const nombre of [
  "manzanas",
  "patios",
  "verde",
  "canchas",
  "sendas",
  "agua",
]) {
  let [p, n] = json.capas[nombre];
  const inicio = salida.length;
  let quedan = 0;
  while (n--) {
    const desde = p;
    let anillos = b[p++];
    let adentro = false;
    while (anillos--) {
      let vertices = b[p++];
      while (vertices--) {
        adentro ||= visible(b[p] * metros, b[p + 1] * metros, 1700);
        p += 2;
      }
    }
    if (!adentro) continue;
    for (let i = desde; i < p; i++) salida.push(b[i]);
    quedan++;
  }
  capas[nombre] = [inicio, quedan];
}

for (const [nombre, paso, cx, cz, radio] of [
  ["arboles", 3, -100, 120, 520],
  ["faroles", 2, -300, 250, 1100],
]) {
  const [ini, n] = json.capas[nombre];
  const inicio = salida.length;
  let quedan = 0;
  for (let i = 0; i < n; i++) {
    const p = ini + i * paso;
    const x = b[p] * metros;
    const z = b[p + 1] * metros;
    if (Math.hypot(x - cx, z - cz) >= radio || !visible(x, z, 1e9)) continue;
    for (let j = 0; j < paso; j++) salida.push(b[p + j]);
    quedan++;
  }
  capas[nombre] = [inicio, quedan];
}

const emblemas = json.emblemas
  .filter((e) => visible(e.rect[0][0], e.rect[0][1], 1700))
  .map(({ id, nombre, rect }) => ({ id, nombre, rect }));
const destino = new URL("../src/habitacion/datos/", import.meta.url);
writeFileSync(
  new URL("ciudad.bin", destino),
  new Uint8Array(Int16Array.from(salida).buffer),
);
writeFileSync(
  new URL("ciudad.json", destino),
  JSON.stringify({ escala: json.escala, edificios, capas, emblemas }),
);
console.log(
  `${edificios} edificios, ${emblemas.length} emblemas, ${Math.round((salida.length * 2) / 1024)} KB`,
);
