// La Plata real, con los datos de Diagonal, dibujada con una paleta plana.
// Tipos (tinte.a): 0 pared, 1 techo, 2 vidrio, 3 pizarra, 4 ladrillo, 5 piedra, 10+ suelo, 20 copa, 21 jacarandá, 22 tronco
import * as T from "three";
import json from "./datos/ciudad.json";
import datos from "./datos/ciudad.bin?url";
import { Malla, CAPA } from "./malla.js";
import { mallaEmblemas } from "./emblemas.js";

export async function cargar() {
  const r = await fetch(datos);
  if (!r.ok) throw new Error("No se pudieron cargar los datos de la ciudad");
  return {
    json,
    esc: 1 / json.escala,
    b: new Int16Array(await r.arrayBuffer()),
  };
}

// Recorre los polígonos con agujeros de una capa: f([anillo, …]) con anillo = [x, z, x, z…]
function capa(mapa, nombre, f) {
  let [p, n] = mapa.json.capas[nombre];
  const { b, esc } = mapa;
  while (n--) {
    const an = [];
    let q = b[p++];
    while (q--) {
      const v = b[p++],
        r = new Array(v * 2);
      for (let i = 0; i < v * 2; i++) r[i] = b[p++] * esc;
      an.push(r);
    }
    f(an);
  }
}

// Edificios comunes: paredes con uv en metros para poder calcar las ventanas en el shader.
export function mallaEdificios(mapa) {
  const M = new Malla(200000),
    { b, esc } = mapa;
  let p = 0;
  for (let k = 0; k < mapa.json.edificios; k++) {
    const n = b[p],
      h = b[p + 1] / 10,
      id = b[p + 2],
      v = Array.from(b.subarray(p + 3, p + 3 + n * 2), (q) => q * esc);
    p += 3 + n * 2;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += v[i * 2] * v[j * 2 + 1] - v[j * 2] * v[i * 2 + 1];
    }
    const col = [(id * 7919) % 256, (id * 104729) % 256, Math.min(255, h * 4)];
    for (let i = 0; i < n; i++) {
      let d = i,
        a = (i + 1) % n;
      if (area < 0) [d, a] = [a, d];
      const ax = v[d * 2],
        az = v[d * 2 + 1],
        bx = v[a * 2],
        bz = v[a * 2 + 1];
      M.pared(ax, az, bx, bz, 0, h, Math.hypot(bx - ax, bz - az), 0, h, col, 0);
    }
    M.techo(v, h, col, 1);
  }
  return M;
}
const TIPO = {
  [CAPA.vidrio]: 2,
  [CAPA.chapa]: 3,
  [CAPA.ladrillo]: 4,
  [CAPA.medLadrillo]: 4,
  [CAPA.membrana]: 1,
};
export function emblemas(mapa) {
  const M = mallaEmblemas(mapa);
  for (let i = 0; i < M.n; i++) {
    const k = M.c[i * 4 + 3],
      os = M.c[i * 4] < 90;
    M.c[i * 4 + 3] = os ? 2 : (TIPO[k] ?? 5);
    M.c[i * 4] = 0;
  }
  return M;
}
export function suelo(mapa) {
  const M = new Malla(300000),
    B = 12000,
    col = [0, 0, 0];
  M.techo([-B, -B, B, -B, B, B, -B, B], -0.6, col, 10, 1);
  const tapa = (n, tipo, y) =>
    capa(mapa, n, (an) =>
      M.techo(
        an[0],
        y,
        [Math.abs(an[0][0] * 13) % 256, 0, 0],
        tipo,
        1,
        an.slice(1),
      ),
    );
  tapa("manzanas", 11, 0);
  tapa("patios", 12, 0.15);
  tapa("verde", 13, 0.3);
  tapa("canchas", 14, 0.5);
  tapa("sendas", 15, 0.55);
  tapa("agua", 16, 0.6);
  return M;
}
// Árboles como instancias: una copa facetada. Uno de cada siete es jacarandá.
export function arboles(mapa, mat) {
  const [ini, cant] = mapa.json.capas.arboles,
    { b, esc } = mapa,
    l = [];
  for (let i = 0; i < cant; i++) {
    const p = ini + i * 3;
    l.push([b[p] * esc, b[p + 1] * esc, b[p + 2] / 10, i]);
  }
  const g = new T.IcosahedronGeometry(1, 0),
    c = g.attributes.position.count,
    t = new Uint8Array(c * 4);
  for (let i = 0; i < c; i++) t[i * 4 + 3] = 20;
  g.setAttribute("tinte", new T.BufferAttribute(t, 4));
  g.computeVertexNormals();
  const m = new T.InstancedMesh(g, mat, l.length),
    M = new T.Matrix4(),
    q = new T.Quaternion(),
    ej = new T.Vector3(0, 1, 0),
    jac = new Float32Array(l.length);
  l.forEach(([x, z, h, i], k) => {
    const r = h * 0.42;
    q.setFromAxisAngle(ej, i);
    M.compose(new T.Vector3(x, h * 0.62, z), q, new T.Vector3(r, h * 0.42, r));
    m.setMatrixAt(k, M);
    jac[k] =
      (Math.floor(x / 95) * 31 + Math.floor(z / 95) * 17) % 7 === 0 ? 1 : 0;
  });
  g.setAttribute("jac", new T.InstancedBufferAttribute(jac, 1));
  m.castShadow = true;
  m.frustumCulled = false;
  return m;
}
export function faroles(mapa) {
  const [ini, cant] = mapa.json.capas.faroles,
    { b, esc } = mapa,
    p = [];
  for (let i = 0; i < cant; i++)
    p.push(b[ini + i * 2] * esc, 7, b[ini + i * 2 + 1] * esc);
  return new Float32Array(p);
}

export const uni = {
  noche: { value: 1 },
  dia: { value: null },
  osc: { value: null },
  luzV: { value: new T.Color("#ffe39a") },
  calle: { value: new T.Vector3(0.62, 0.25, 0.07) },
  foco: { value: new T.Vector3(0, 0, -1) },
};
const N = 17;
export function paleta(dia, noche) {
  // arreglos de 17 colores, índice = tipo (los árboles usan 7 y 8)
  const f = (l) => l.map((c) => new T.Color(c));
  uni.dia.value = f(dia);
  uni.osc.value = f(noche);
}
export function material(op = {}) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, ...op });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      uNoche: uni.noche,
      uDia: uni.dia,
      uOsc: uni.osc,
      uLuz: uni.luzV,
      uCalle: uni.calle,
    });
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
      attribute vec4 tinte; varying vec4 vT; varying vec2 vQ; varying vec3 vW;
      #ifdef USE_INSTANCING
      attribute float jac;
      #endif`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      vT = tinte / vec4(255., 255., 255., 1.); vQ = uv; vW = normal;
      #ifdef USE_INSTANCING
      vT.a = jac > .5 ? 21. : 20.;
      #endif`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
      uniform float uNoche; uniform vec3 uDia[${N}]; uniform vec3 uOsc[${N}]; uniform vec3 uLuz; uniform vec3 uCalle; varying vec4 vT; varying vec2 vQ; varying vec3 vW;
      float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } vec3 luzPropia;`,
      )
      .replace(
        "#include <color_fragment>",
        `
      int t = int(vT.a + .5); if (t == 20) t = 7; else if (t == 21) t = 8;
      vec3 c = mix(uDia[t], uOsc[t], uNoche); luzPropia = vec3(0.);
      if (t == 0 || t == 1) c *= .9 + .2 * vT.g;
      if (t == 0) {
        vec2 p = vQ / vec2(3.4, 3.1), k = floor(p), f = fract(p);
        float cerca = 1. - smoothstep(.12, .5, max(fwidth(p.x), fwidth(p.y)));
        float v = step(.3, f.x) * step(f.x, .72) * step(.28, f.y) * step(f.y, .78);
        float az = azar(k + vT.rg * 97.), on = step(.86 - .1 * vT.b, az) * uNoche;
        c = mix(c, c * mix(.62, .72, uNoche), v * cerca);
        luzPropia = uLuz * v * on * mix(.5, 1., cerca) * (.65 + .35 * azar(k * 3.1 + vT.gr * 31.));
        c = mix(c, vec3(0.), v * on);
      }
      if (t == 10) luzPropia = uCalle * uNoche;
      diffuseColor.rgb = c;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance += luzPropia;",
      );
  };
  return m;
}
