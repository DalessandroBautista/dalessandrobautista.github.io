// Los edificios emblemáticos que se ven por la ventana, modelados a mano sobre su huella real.
import * as T from "three";
import { Malla, CAPA as K } from "./malla.js";
const LAD = [178, 92, 62],
  PIE = [226, 212, 184],
  PIZ = [92, 102, 112],
  HOR = [186, 182, 172],
  COB = [122, 168, 148],
  OSC = [70, 78, 86],
  BLA = [246, 244, 238];

// Marco local: u = a lo ancho, f = hacia el frente. `mira` es el punto al que da la fachada.
class Obra {
  constructor(M, e, mira) {
    this.M = M;
    const r = e.rect;
    this.x = (r[0][0] + r[2][0]) / 2;
    this.z = (r[0][1] + r[2][1]) / 2;
    const l = [
        [1, 0],
        [2, 1],
      ].map(([a, b]) => {
        const x = r[a][0] - r[b][0],
          z = r[a][1] - r[b][1],
          L = Math.hypot(x, z);
        return { x: x / L, z: z / L, L };
      }),
      d = (q) => q.x * (mira[0] - this.x) + q.z * (mira[1] - this.z);
    const [f, u] = Math.abs(d(l[0])) > Math.abs(d(l[1])) ? l : [l[1], l[0]],
      s = Math.sign(d(f)) || 1;
    this.fx = f.x * s;
    this.fz = f.z * s;
    this.ux = -this.fz;
    this.uz = this.fx;
    this.W = u.L;
    this.D = f.L;
    this.ang = Math.atan2(this.uz, this.ux);
  }
  q(u, f) {
    return [
      this.x + this.ux * u + this.fx * f,
      this.z + this.uz * u + this.fz * f,
    ];
  }
  rect(u, f, w, d) {
    return [
      ...this.q(u - w / 2, f - d / 2),
      ...this.q(u + w / 2, f - d / 2),
      ...this.q(u + w / 2, f + d / 2),
      ...this.q(u - w / 2, f + d / 2),
    ];
  }
  caja(
    u,
    f,
    w,
    d,
    y0,
    y1,
    col = PIE,
    capa = K.piedra,
    techo = K.membrana,
    e = 7,
  ) {
    const r = this.rect(u, f, w, d);
    this.M.prisma(r, y0, y1, col, capa, techo, e);
    return this;
  }
  cono(u, f, r0, r1, y0, y1, n = 8, col = PIE, capa = K.piedra) {
    const [x, z] = this.q(u, f);
    this.M.cono(x, z, r0, r1, y0, y1, n, col, capa, this.ang + Math.PI / n);
    return this;
  }
  // Techo a dos aguas a lo largo de `f` (o de `u` si trans).
  aguas(u, f, w, d, y0, y1, col = PIZ, capa = K.chapa, trans = false) {
    const M = this.M,
      P = trans
        ? (a, b) => this.q(u + (b * w) / 2, f + (a * d) / 2)
        : (a, b) => this.q(u + (a * w) / 2, f + (b * d) / 2),
      A = [P(-1, -1), P(-1, 1)],
      B = [P(1, -1), P(1, 1)],
      C = [P(0, -1), P(0, 1)];
    const cara = (p, up) => {
        M.crecer(p.length, 6);
        const a = new T.Vector3(...p[0]),
          n = new T.Vector3(...p[1])
            .sub(a)
            .cross(new T.Vector3(...p[2]).sub(a))
            .normalize();
        let or = [...p];
        if (
          up ? n.y < 0 : n.x * (p[0][0] - this.x) + n.z * (p[0][2] - this.z) < 0
        ) {
          or.reverse();
          n.negate();
        }
        const i0 = M.n;
        for (const v of or)
          M.v(
            v[0],
            v[1],
            v[2],
            n.x,
            n.y,
            n.z,
            (v[0] * this.ux + v[2] * this.uz) / 7,
            (v[1] + v[0] * this.fx + v[2] * this.fz) / 7,
            up ? col : PIE,
            up ? capa : K.piedra,
          );
        M.tri(i0, i0 + 1, i0 + 2);
        if (or.length > 3) M.tri(i0, i0 + 2, i0 + 3);
      },
      v = (q, y) => [q[0], y, q[1]];
    cara([v(A[0], y0), v(A[1], y0), v(C[1], y1), v(C[0], y1)], true);
    cara([v(B[0], y0), v(B[1], y0), v(C[1], y1), v(C[0], y1)], true);
    for (const i of [0, 1])
      cara([v(A[i], y0), v(B[i], y0), v(C[i], y1)], false);
    return this;
  }
  arco(u, f, w, y0, y1, col = [54, 62, 78]) {
    this.caja(u, f, w, 0.5, y0, y1 - w * 0.8, col, K.medianera);
    return this.aguas(u, f, w, 0.5, y1 - w * 0.8, y1, col, K.medianera);
  }
}

function catedral(o) {
  // neogótica, ladrillo a la vista y dos torres de 112 m
  const { D } = o,
    a = D / 2;
  o.caja(0, 0, 58, D - 6, 0, 1.6, PIE);
  o.caja(0, -6, 17, D - 30, 1.6, 34, LAD, K.medLadrillo).aguas(
    0,
    -6,
    18,
    D - 30,
    34,
    46,
  );
  for (const s of [-1, 1]) {
    o.caja(s * 15, -4, 13, D - 38, 1.6, 17, LAD, K.medLadrillo).aguas(
      s * 15,
      -4,
      13.6,
      D - 38,
      17,
      23,
    );
    for (let f = -a + 24; f < a - 26; f += 8.5) {
      o.arco(s * 21.8, f, 0.5, 4, 14);
      o.caja(s * 23, f + 4.2, 3, 1.5, 1.6, 19, PIE, K.piedra).cono(
        s * 23,
        f + 4.2,
        0.9,
        0,
        19,
        25,
        4,
      );
      o.caja(s * 21.7, f, 0.4, 3.2, 4, 13, [60, 74, 104], K.medianera);
      o.caja(s * 8.7, f, 0.4, 3.4, 22, 32, [60, 74, 104], K.medianera);
    }
  }
  o.caja(0, -16, 62, 17, 1.6, 34, LAD, K.medLadrillo).aguas(
    0,
    -16,
    62,
    18,
    34,
    46,
    PIZ,
    K.chapa,
    true,
  );
  for (const s of [-1, 1]) {
    o.cono(s * 31, -8, 1.8, 1.8, 0, 38).cono(s * 31, -8, 2, 0, 38, 50);
    o.cono(s * 31, -24, 1.8, 1.8, 0, 38).cono(s * 31, -24, 2, 0, 38, 50);
  }
  o.cono(0, -16, 4, 3.4, 44, 58, 8, PIE).cono(
    0,
    -16,
    3.6,
    0,
    58,
    92,
    8,
    COB,
    K.chapa,
  );
  o.cono(0, -a + 14, 12, 12, 0, 30, 10, LAD, K.medLadrillo).cono(
    0,
    -a + 14,
    12.4,
    0,
    30,
    42,
    10,
    PIZ,
    K.chapa,
  );
  const f = a - 14;
  o.caja(0, f, 18, 12, 1.6, 40, LAD, K.medLadrillo).aguas(
    0,
    f,
    18,
    12,
    40,
    54,
    PIE,
    K.piedra,
  );
  o.arco(0, f + 6.2, 9, 1.6, 17, [40, 32, 28]);
  o.cono(0, f + 6.1, 0.1, 0.1, 0, 0.1);
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * 6.283;
    o.caja(
      Math.cos(g) * 4,
      f + 6.3,
      1.7,
      0.4,
      28 + Math.sin(g) * 4 - 0.9,
      28 + Math.sin(g) * 4 + 0.9,
      i % 2 ? [70, 96, 150] : [150, 74, 70],
      K.medianera,
    );
  }
  for (const s of [-1, 1]) {
    const u = s * 16.5;
    o.caja(u, f, 14, 14, 1.6, 44, LAD, K.medLadrillo).caja(
      u,
      f,
      12.6,
      12.6,
      44,
      68,
      PIE,
      K.piedra,
    );
    o.arco(u, f + 7.2, 5, 1.6, 12, [40, 32, 28]).arco(u, f + 7.2, 3.6, 20, 38);
    for (const q of [0, 1])
      for (const t of [-1, 1])
        for (const k of [-2.6, 2.6])
          q
            ? o.caja(u + t * 6.4, f + k, 0.4, 2.6, 47, 65, OSC, K.medianera)
            : o.arco(u + k, f + t * 6.4, 2.6, 47, 65, OSC);
    for (const [x, y] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      o.caja(u + x * 7, f + y * 7, 2.4, 2.4, 0, 46, PIE, K.piedra);
      o.cono(u + x * 6.6, f + y * 6.6, 1.6, 1.3, 46, 70, 6).cono(
        u + x * 6.6,
        f + y * 6.6,
        1.6,
        0,
        70,
        83,
        6,
      );
    }
    o.cono(u, f, 6.6, 5.6, 68, 78, 8)
      .cono(u, f, 5.8, 0.25, 78, 109, 8)
      .caja(u, f, 0.3, 0.3, 109, 112.5, OSC, K.medianera)
      .caja(u, f, 1.8, 0.3, 111, 111.4, OSC, K.medianera);
  }
  for (let i = 0; i < 6; i++)
    o.caja(0, a - 5 + i * 0.6, 46 - i, 1.2, 0, 1.6 - i * 0.26, PIE, K.piedra);
}
function torre(o) {
  const { W, D } = o,
    w = Math.min(W, 44),
    d = Math.min(D, 38);
  o.caja(0, 0, w, d, 0, 5, HOR, K.vidrio)
    .caja(
      0,
      0,
      w * 0.86,
      d * 0.86,
      5,
      64,
      [226, 220, 208],
      K.racional,
      K.membrana,
      6,
    )
    .caja(0, 0, w * 0.4, d * 0.4, 64, 70, HOR, K.medianera);
  for (let i = -3; i <= 3; i++)
    for (const s of [-1, 1])
      o.caja(i * w * 0.135, s * d * 0.44, 0.7, 1, 5, 64.6, BLA, K.medianera);
}

const OBRAS = { catedral, torre2: torre };
export function mallaEmblemas(mapa) {
  const M = new Malla(20000);
  for (const e of mapa.json.emblemas) OBRAS[e.id](new Obra(M, e, [0, 0]));
  return M;
}
