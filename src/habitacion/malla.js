// Copiado de Diagonal (src/ciudad.js y src/texturas.js).
import * as T from "three";
export const CAPA = {
  revoque: 0,
  ladrillo: 1,
  antigua: 2,
  balcones: 3,
  deptoLadrillo: 4,
  vidrio: 5,
  racional: 6,
  comercio: 7,
  medianera: 8,
  medLadrillo: 9,
  membrana: 10,
  chapa: 11,
  teja: 12,
  piedra: 13,
  revoqueAlto: 14,
  antiguaAlta: 15,
  comercio2: 16,
  comercio3: 17,
};
export class Malla {
  constructor(n = 4096) {
    this.cap = n;
    this.n = 0;
    this.ni = 0;
    this.p = new Float32Array(n * 3);
    this.u = new Float32Array(n * 2);
    this.k = new Int8Array(n * 4);
    this.c = new Uint8Array(n * 4);
    this.i = new Uint32Array(n * 2);
  }
  crecer(v, i) {
    if (this.n + v > this.cap) {
      this.cap = Math.max(this.cap * 2, this.n + v);
      for (const [k, f, q] of [
        ["p", Float32Array, 3],
        ["u", Float32Array, 2],
        ["k", Int8Array, 4],
        ["c", Uint8Array, 4],
      ]) {
        const a = new f(this.cap * q);
        a.set(this[k]);
        this[k] = a;
      }
    }
    if (this.ni + i > this.i.length) {
      const a = new Uint32Array(Math.max(this.i.length * 2, this.ni + i));
      a.set(this.i);
      this.i = a;
    }
  }
  v(x, y, z, nx, ny, nz, u, v, col, capa) {
    const n = this.n++;
    this.p.set([x, y, z], n * 3);
    this.u[n * 2] = u;
    this.u[n * 2 + 1] = v;
    const k = n * 4;
    this.k[k] = nx * 127;
    this.k[k + 1] = ny * 127;
    this.k[k + 2] = nz * 127;
    this.c[k] = col[0];
    this.c[k + 1] = col[1];
    this.c[k + 2] = col[2];
    this.c[k + 3] = capa;
    return n;
  }
  // Pared vertical de a hacia b, con la cara a la derecha del recorrido.
  pared(ax, az, bx, bz, y0, y1, u1, v0, v1, col, capa) {
    this.crecer(4, 6);
    const L = Math.hypot(bx - ax, bz - az) || 1,
      nx = (bz - az) / L,
      nz = -(bx - ax) / L;
    const n = this.v(ax, y0, az, nx, 0, nz, u1, v0, col, capa);
    this.v(bx, y0, bz, nx, 0, nz, 0, v0, col, capa);
    this.v(bx, y1, bz, nx, 0, nz, 0, v1, col, capa);
    this.v(ax, y1, az, nx, 0, nz, u1, v1, col, capa); // visto de frente, u crece de b hacia a
    this.tri(n, n + 2, n + 1);
    this.tri(n, n + 3, n + 2);
  }
  tri(a, b, c) {
    this.i[this.ni++] = a;
    this.i[this.ni++] = b;
    this.i[this.ni++] = c;
  }
  techo(an, y, col, capa, e = 7, huecos = []) {
    const f = (r) => {
        const s = [];
        for (let i = 0; i < r.length; i += 2)
          s.push(new T.Vector2(r[i], r[i + 1]));
        return s;
      },
      c = f(an),
      h = huecos.map(f),
      t = T.ShapeUtils.triangulateShape(c, h),
      todos = c.concat(...h);
    this.crecer(todos.length, t.length * 3);
    const n = this.n;
    for (const q of todos)
      this.v(q.x, y, q.y, 0, 1, 0, q.x / e, q.y / e, col, capa);
    for (const q of t) {
      const [a, b, d] = q.map((i) => todos[i]);
      const cr = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
      cr > 0
        ? this.tri(n + q[0], n + q[2], n + q[1])
        : this.tri(n + q[0], n + q[1], n + q[2]);
    }
  }
  prisma(an, y0, y1, col, capa = CAPA.medianera, techo = CAPA.membrana, e = 7) {
    const c = an.length / 2;
    let ar = 0;
    for (let i = 0; i < c; i++) {
      const j = (i + 1) % c;
      ar += an[i * 2] * an[j * 2 + 1] - an[j * 2] * an[i * 2 + 1];
    }
    for (let i = 0; i < c; i++) {
      let a = i,
        b = (i + 1) % c;
      if (ar < 0) [a, b] = [b, a];
      const L = Math.hypot(
        an[a * 2] - an[b * 2],
        an[a * 2 + 1] - an[b * 2 + 1],
      );
      this.pared(
        an[a * 2],
        an[a * 2 + 1],
        an[b * 2],
        an[b * 2 + 1],
        y0,
        y1,
        L / e,
        y0 / e,
        y1 / e,
        col,
        capa,
      );
    }
    this.techo(an, y1, col, techo);
  }
  caja(x, z, w, d, y0, y1, ang, col, capa, techo) {
    const c = Math.cos(ang),
      s = Math.sin(ang),
      q = (a, b) => [x + a * c - b * s, z + a * s + b * c];
    this.prisma(
      [
        ...q(-w / 2, -d / 2),
        ...q(w / 2, -d / 2),
        ...q(w / 2, d / 2),
        ...q(-w / 2, d / 2),
      ],
      y0,
      y1,
      col,
      capa,
      techo,
    );
  }
  cono(x, z, r0, r1, y0, y1, lados, col, capa = CAPA.medianera, giro = 0) {
    for (let i = 0; i < lados; i++) {
      const a = (i / lados) * 6.2832 + giro,
        b = ((i + 1) / lados) * 6.2832 + giro,
        m = (a + b) / 2,
        q = Math.hypot(y1 - y0, r0 - r1) || 1,
        ny = (r0 - r1) / q,
        nh = (y1 - y0) / q;
      this.crecer(4, 6);
      const f = (g, r, y, u) =>
        this.v(
          x + Math.cos(g) * r,
          y,
          z + Math.sin(g) * r,
          Math.cos(lados > 8 ? g : m) * nh,
          ny,
          Math.sin(lados > 8 ? g : m) * nh,
          (u * r0 * 6.28) / 7,
          y / 7,
          col,
          capa,
        );
      const n = f(a, r0, y0, i / lados);
      f(b, r0, y0, (i + 1) / lados);
      f(b, r1, y1, (i + 1) / lados);
      f(a, r1, y1, i / lados);
      this.tri(n, n + 2, n + 1);
      this.tri(n, n + 3, n + 2);
    }
  }
  geometria() {
    const g = new T.BufferGeometry(),
      n = this.n;
    g.setAttribute(
      "position",
      new T.BufferAttribute(this.p.slice(0, n * 3), 3),
    );
    g.setAttribute("uv", new T.BufferAttribute(this.u.slice(0, n * 2), 2));
    g.setAttribute(
      "normal",
      new T.BufferAttribute(this.k.slice(0, n * 4), 4, true),
    );
    g.setAttribute("tinte", new T.BufferAttribute(this.c.slice(0, n * 4), 4));
    g.setIndex(new T.BufferAttribute(this.i.slice(0, this.ni), 1));
    g.computeBoundingSphere();
    return g;
  }
}
