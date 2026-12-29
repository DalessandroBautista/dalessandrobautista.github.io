import * as T from "three";
import * as C from "./ciudad.js";
import { INVADER } from "./invader.js";
import { trueno } from "./lluvia.js";
import { OJO, RUMBO } from "./mirador.js";

const $ = (q) => document.querySelector(q);
const V = (...a) => new T.Vector3(...a);

/**
 * Arma la habitación y la ciudad detrás del vidrio, y ubica los carteles sobre sus objetos.
 * `carteles` es [{ id, nodo }] y `abrir(id | null)` se llama al tocar un objeto o el fondo.
 */
export async function crearEscena({ lienzo, carteles, quieto, abrir }) {
  const PAL = [
    "#0B0A1C",
    "#17143A",
    "#241F5C",
    "#35308A",
    "#4B4BC0",
    "#6F7DE0",
    "#A3B4F5",
    "#ECE8FF",
    "#3D1D5E",
    "#61308C",
    "#8F4BC4",
    "#C887EC",
    "#F2B8E0",
    "#FFD166",
    "#D9803F",
    "#DB3553",
  ];

  // El afiche se dibuja con la misma tipografía que los carteles.
  await document.fonts.load('46px "Jersey 10"');
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: false });
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  R.autoClear = false;
  R.outputColorSpace = T.LinearSRGBColorSpace;
  const cam = new T.PerspectiveCamera(52, 1, 0.05, 4000),
    afuera = new T.Scene(),
    cuarto = new T.Scene();

  /* ---------- La ciudad detrás del vidrio ---------- */
  C.paleta(Array(17).fill("#000"), [
    "#3b3a92",
    "#5a58c0",
    "#ffd166",
    "#2b2670",
    "#7d46b4",
    "#c9a4f2",
    "#000",
    "#2a2a78",
    "#6a3fa8",
    "#000",
    "#3a3488",
    "#2b2670",
    "#26225f",
    "#28286e",
    "#28286e",
    "#332d80",
    "#2a3a90",
  ]);
  C.uni.calle.value.set(0.1, 0.06, 0.22);
  const mapa = await C.cargar();
  const urbe = new T.Group(),
    mat = C.material();
  {
    const g = new T.Group();
    g.position.set(-OJO[0], -OJO[1], -OJO[2]);
    urbe.rotation.y = -(RUMBO + Math.PI);
    urbe.add(g);
    afuera.add(urbe);
    const add = (M) => {
      const m = new T.Mesh(M.geometria(), mat);
      m.frustumCulled = false;
      g.add(m);
    };
    add(C.suelo(mapa));
    add(C.mallaEdificios(mapa));
    add(C.emblemas(mapa));
    g.add(C.arboles(mapa, mat));
    const f = new T.BufferGeometry();
    f.setAttribute("position", new T.BufferAttribute(C.faroles(mapa), 3));
    g.add(
      new T.Points(
        f,
        new T.PointsMaterial({
          color: "#ffd166",
          size: 1.4,
          sizeAttenuation: false,
        }),
      ),
    );
  }
  afuera.background = new T.Color("#1b1750");
  afuera.fog = new T.Fog("#2b2670", 250, 1500);
  const hemi = new T.HemisphereLight("#a3b4f5", "#c887ec", 1.5),
    luna = new T.DirectionalLight("#d5d0ff", 1.3);
  luna.position.set(0.6, 0.7, 0.8);
  afuera.add(hemi, luna);
  function textura(w, h, f) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = T.NearestFilter;
    t.minFilter = T.LinearFilter;
    t.generateMipmaps = false;
    return t;
  }
  const pintaInv = (c, x, y, k, col) => {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = col;
    c.fill(new Path2D(INVADER), "evenodd");
    c.restore();
  };
  const senal = new T.Sprite(
    new T.SpriteMaterial({
      fog: false,
      transparent: true,
      map: textura(128, 128, (c) => {
        c.fillStyle = "#ffd166";
        c.beginPath();
        c.arc(64, 64, 62, 0, 7);
        c.fill();
        pintaInv(c, 25, 34, 6, "#1d1140");
      }),
    }),
  );
  senal.position.set(181, 92, -300);
  senal.scale.setScalar(54);
  afuera.add(senal);
  const haz = new T.Mesh(
    new T.CylinderGeometry(25, 3, 1, 16, 1, true),
    new T.MeshBasicMaterial({
      color: "#c9bcff",
      transparent: true,
      opacity: 0.15,
      side: T.DoubleSide,
      depthWrite: false,
      fog: false,
    }),
  );
  afuera.add(haz);
  function apuntar(x, y, tam) {
    senal.position.x = x;
    senal.position.y = y;
    senal.scale.setScalar(tam);
    haz.scale.x = haz.scale.z = tam / 54;
    const a = V(100, -12, -300),
      d = senal.position.clone().sub(a);
    haz.scale.y = d.length();
    haz.position.copy(a).addScaledVector(d, 0.5);
    haz.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  apuntar(-14, 66, 54);
  const NG = 420,
    gota = new Float32Array(NG * 6),
    gG = new T.BufferGeometry(),
    gp = Array.from({ length: NG }, () => {
      const z = -3 - Math.random() * 26;
      return [
        (Math.random() - 0.5) * -z * 2.6,
        Math.random(),
        z,
        0.8 + Math.random() * 0.5,
      ];
    });
  gG.setAttribute("position", new T.BufferAttribute(gota, 3));
  const lluvia = new T.LineSegments(
    gG,
    new T.LineBasicMaterial({
      color: "#a3b4f5",
      transparent: true,
      opacity: 0.75,
      fog: false,
    }),
  );
  lluvia.frustumCulled = false;
  afuera.add(lluvia);

  // En la cornisa de enfrente hay alguien. Sólo se lo ve bien cuando relampaguea.
  const negro = new T.MeshBasicMaterial({
      color: "#0b0a1c",
      fog: false,
      side: T.DoubleSide,
    }),
    CORN = V(-4.1, -1.0, -20);
  {
    const e = new T.Mesh(
      new T.BoxGeometry(9, 14, 6),
      new T.MeshBasicMaterial({ color: "#17143a", fog: false }),
    );
    e.position.set(CORN.x - 3.6, CORN.y - 7, CORN.z - 1);
    afuera.add(e);
    const b = new T.Mesh(
      new T.BoxGeometry(9.5, 0.35, 6.4),
      new T.MeshBasicMaterial({ color: "#2b2670", fog: false }),
    );
    b.position.set(CORN.x - 3.6, CORN.y - 0.1, CORN.z - 1);
    afuera.add(b);
  }
  const vigia = new T.Group();
  vigia.position.copy(CORN);
  vigia.scale.setScalar(1.35);
  afuera.add(vigia);
  {
    const f = (p) => {
      const q = new T.Shape();
      p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
      const m = new T.Mesh(new T.ShapeGeometry(q), negro);
      vigia.add(m);
      return m;
    };
    f([
      [-0.3, 0],
      [-0.12, 0],
      [-0.05, 0.7],
      [0.08, 0.7],
      [0.16, 0],
      [0.34, 0],
      [0.3, 1.35],
      [0.42, 1.5],
      [0.3, 1.72],
      [0.1, 1.78],
      [-0.12, 1.78],
      [-0.32, 1.7],
      [-0.42, 1.45],
      [-0.3, 1.3],
    ]);
    f([
      [-0.17, 1.75],
      [0.17, 1.75],
      [0.19, 2.1],
      [0.13, 2.16],
      [0.13, 2.3],
      [0.23, 2.3],
      [0.23, 2.4],
      [0.05, 2.4],
      [0.05, 2.2],
      [-0.05, 2.2],
      [-0.05, 2.4],
      [-0.23, 2.4],
      [-0.23, 2.3],
      [-0.13, 2.3],
      [-0.13, 2.16],
      [-0.19, 2.1],
    ]);
  }
  const NCAP = 7,
    capG = new T.BufferGeometry(),
    capP = new Float32Array(NCAP * 6),
    capI = [];
  for (let i = 0; i < NCAP - 1; i++)
    capI.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  capG.setAttribute("position", new T.BufferAttribute(capP, 3));
  capG.setIndex(capI);
  {
    const m = new T.Mesh(capG, negro);
    m.frustumCulled = false;
    vigia.add(m);
  }
  function flamear(t) {
    for (let i = 0; i < NCAP; i++) {
      const k = i / (NCAP - 1),
        o = i * 6,
        on = Math.sin(t / 260 - k * 3.4) * 0.16 * k;
      capP[o] = -0.1 - k * 1.5;
      capP[o + 1] = 1.72 - k * 0.45 + on;
      capP[o + 2] = -0.02;
      capP[o + 3] = -0.05 - k * 1.75;
      capP[o + 4] = 0.25 + k * 0.35 + on * 1.6 + (i % 2 ? 0.13 : -0.05);
      capP[o + 5] = -0.02;
    }
    capG.attributes.position.needsUpdate = true;
  }
  const alaG = new T.BufferGeometry();
  alaG.setAttribute(
    "position",
    new T.BufferAttribute(
      new Float32Array([
        0, 0.05, 0, 0.34, 0.16, 0, 0.24, -0.04, 0, 0, 0.05, 0, 0.24, -0.04, 0,
        0.12, -0.02, 0, 0, 0.05, 0, 0.12, -0.02, 0, 0, -0.1, 0,
      ]),
      3,
    ),
  );
  const bichos = Array.from({ length: 9 }, (_, i) => {
    const g = new T.Group(),
      a = new T.Mesh(alaG, negro),
      b = new T.Mesh(alaG, negro);
    g.add(a, b);
    g.visible = false;
    g.scale.setScalar(0.8 + (i % 3) * 0.25);
    afuera.add(g);
    return {
      g,
      a,
      b,
      f: i * 1.7,
      dx: (i % 3) * 1.1 + i * 0.35,
      dy: Math.sin(i * 2.4) * 1.1,
    };
  });
  let vuelo = -1e9;
  const soltar = (t) => {
    if (t - vuelo > 7000) vuelo = t;
  };
  let rayo = 9000,
    brillo = 0;
  const cielo = [new T.Color("#1b1750"), new T.Color("#7d78e6")],
    niebla = [new T.Color("#2b2670"), new T.Color("#6a64d6")];
  function tormenta(t) {
    const q = t - rayo;
    brillo =
      q < 0 || q > 1100
        ? 0
        : q < 90
          ? q / 90
          : Math.pow(1 - (q - 90) / 1010, 1.6); // un solo destello, sin parpadeo
    if (q > 1100) {
      rayo = t + 15000 + Math.random() * 11000;
    }
    if (q >= 0 && !tormenta.v) {
      tormenta.v = 1;
      trueno();
    }
    if (q < 0) tormenta.v = 0;
    vigia.visible = q > -7000 && q < 700; // y cuando volvés a mirar, ya no está
    afuera.background.lerpColors(cielo[0], cielo[1], brillo);
    afuera.fog.color.lerpColors(niebla[0], niebla[1], brillo * 0.8);
    hemi.intensity = 1.5 + brillo * 2;
    lunaC.intensity = 0.7 + brillo * 2.2;
  }

  /* ---------- La habitación ---------- */
  const L = (col, op) => new T.MeshLambertMaterial({ color: col, ...op }),
    pieza = (g, m, x, y, z, pa = cuarto) => {
      const o = new T.Mesh(g, typeof m === "string" ? L(m) : m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      pa.add(o);
      return o;
    };
  const caja = (w, h, d, m, x, y, z, pa) =>
      pieza(new T.BoxGeometry(w, h, d), m, x, y, z, pa),
    cil = (r0, r1, h, m, x, y, z, pa, n = 14) =>
      pieza(new T.CylinderGeometry(r0, r1, h, n), m, x, y, z, pa);
  const Z = -1.75,
    MD = "#4d43a8",
    PARED = "#43307f",
    MES = -0.46;
  // Pared con hueco de ventana entre x -.35 y 2.05
  caja(3.2, 4, 0.12, PARED, -1.95, 0.3, Z);
  caja(2.6, 1.1, 0.12, PARED, 0.95, -0.93, Z);
  caja(2.6, 1, 0.12, PARED, 0.95, 1.72, Z);
  caja(1.4, 4, 0.12, PARED, 2.75, 0.3, Z);
  caja(0.12, 4, 4, PARED, -2.6, 0.3, 0);
  caja(0.12, 4, 4, PARED, 3.1, 0.3, 0);
  for (const [w, h, x, y] of [
    [2.52, 0.07, 0.85, -0.37],
    [2.52, 0.07, 0.85, 1.22],
    [0.07, 1.6, -0.36, 0.42],
    [0.07, 1.6, 2.06, 0.42],
    [0.05, 1.6, 0.72, 0.42],
  ])
    caja(w, h, 0.16, "#8a6fe0", x, y, Z + 0.02);
  caja(2.7, 0.04, 0.26, "#8a6fe0", 0.85, -0.4, Z + 0.1);
  // Techo, piso y zócalo
  caja(9, 0.1, 7, "#1d1140", 0.2, 2.3, 0.6).castShadow = false;
  caja(6.4, 0.1, 5, "#2c2468", 0.2, -1.46, 0.6);
  caja(6, 0.16, 0.05, "#8a6fe0", 0.2, -1.33, Z + 0.08);
  // Escritorio
  caja(4.6, 0.06, 1.05, MD, 0.3, MES - 0.03, -1.12);
  caja(4.6, 0.1, 0.04, "#2c2468", 0.3, MES - 0.1, -0.61);
  const obj = {},
    grupo = (id, x, y, z, ry = 0) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      cuarto.add(g);
      if (id) obj[id] = g;
      return g;
    };
  // Monitor: la experiencia
  {
    const g = grupo("cv", 0.74, MES, -1.2, -0.12);
    cil(0.13, 0.15, 0.02, "#1a1640", 0, 0.01, 0, g);
    caja(0.05, 0.16, 0.04, "#1a1640", 0, 0.09, -0.02, g);
    caja(0.76, 0.46, 0.04, "#1a1640", 0, 0.37, 0, g);
    const t = textura(192, 112, (c, w, h) => {
      c.fillStyle = "#0b0a1c";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#2b2670";
      c.fillRect(0, 0, w, 9);
      c.fillRect(0, 9, 40, h);
      const K = ["#6670dd", "#ffd166", "#c887ec", "#a3b4f5", "#ece8ff"];
      for (let i = 0; i < 16; i++) {
        let x = 48 + [0, 6, 12, 12, 18, 18, 12, 6][i % 8];
        for (let j = 0; j < 2 + ((i * 7) % 4); j++) {
          const a = 8 + ((i * 13 + j * 29) % 26);
          c.fillStyle = K[(i + j * 3) % 5];
          c.fillRect(x, 15 + i * 6, a, 3);
          x += a + 4;
        }
      }
      for (let i = 0; i < 12; i++) {
        c.fillStyle = i === 3 ? "#ffd166" : "#6670dd";
        c.fillRect(6 + (i % 3) * 3, 15 + i * 7, 18 + ((i * 5) % 12), 2);
      }
    });
    const p = pieza(
      new T.PlaneGeometry(0.7, 0.4),
      new T.MeshBasicMaterial({ map: t }),
      0,
      0.37,
      0.022,
      g,
    );
    p.castShadow = false;
    const l = new T.PointLight("#a3b4f5", 0.55, 1.6, 1.6);
    l.position.set(0, 0.3, 0.35);
    g.add(l);
  }
  // Teclado y mouse
  {
    const g = grupo(null, 0.7, MES, -0.8, -0.08);
    caja(0.5, 0.022, 0.17, "#1a1640", 0, 0.012, 0, g);
    for (let f = 0; f < 4; f++)
      for (let i = 0; i < 13; i++)
        caja(
          0.029,
          0.014,
          0.029,
          (i + f * 5) % 17 === 3 ? "#8f4bc4" : "#ece8ff",
          -0.216 + i * 0.036,
          0.028,
          -0.058 + f * 0.038,
          g,
        ).castShadow = false;
    const m = pieza(
      new T.SphereGeometry(0.036, 10, 6),
      "#1a1640",
      0.36,
      0.014,
      0.02,
      g,
    );
    m.scale.set(0.85, 0.7, 1.4);
  }
  // Lámpara
  const lamp = grupo("lampara", -0.62, MES, -1.28);
  cil(0.1, 0.11, 0.025, "#8f4bc4", 0, 0.012, 0, lamp);
  {
    const br = (a, b) => {
      const d = b.clone().sub(a),
        m = cil(0.011, 0.011, d.length(), "#8f4bc4", 0, 0, 0, lamp, 8);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    };
    br(V(0, 0, 0), V(-0.13, 0.34, 0));
    br(V(-0.13, 0.34, 0), V(0.1, 0.56, 0.06));
    const pa = pieza(
      new T.CylinderGeometry(0.035, 0.115, 0.15, 16, 1, true),
      L("#8f4bc4", { side: T.DoubleSide }),
      0.15,
      0.53,
      0.08,
      lamp,
    );
    pa.rotation.z = 0.42;
    pa.castShadow = false;
  }
  const foco = pieza(
    new T.SphereGeometry(0.036, 10, 8),
    new T.MeshBasicMaterial({ color: "#fff3c4" }),
    0.17,
    0.475,
    0.085,
    lamp,
  );
  foco.castShadow = false;
  const spot = new T.SpotLight("#ffbf8a", 8, 5, 1.12, 0.55, 1.5);
  spot.position.set(0.17, 0.46, 0.085);
  spot.target.position.set(0.42, -0.3, 0.28);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.002;
  lamp.add(spot, spot.target);
  const reb = new T.PointLight("#c887ec", 0.85, 4, 1.3);
  reb.position.set(0.3, 0.12, 0.3);
  lamp.add(reb);
  // Auriculares con micrófono: OrbWisp
  {
    const g = grupo("orbwisp", -0.17, MES, -1.0, 0.5);
    pieza(
      new T.TorusGeometry(0.088, 0.012, 6, 18, Math.PI),
      "#6670dd",
      0,
      0.07,
      0,
      g,
    );
    for (const s of [-1, 1]) {
      const o = cil(0.045, 0.045, 0.035, "#2b2670", s * 0.09, 0.055, 0, g);
      o.rotation.z = Math.PI / 2;
      const q = cil(0.03, 0.03, 0.012, "#6670dd", s * 0.112, 0.055, 0, g);
      q.rotation.z = Math.PI / 2;
    }
    const m = cil(0.006, 0.006, 0.12, "#1a1640", -0.06, 0.02, 0.06, g, 6);
    m.rotation.set(1.2, 0, 0.5);
    pieza(new T.SphereGeometry(0.014, 8, 6), "#8f4bc4", -0.03, 0.012, 0.115, g);
  }
  // Consola portátil: Ludivo
  {
    const g = grupo("ludivo", -0.5, MES + 0.1, -0.74, 0.3);
    g.rotation.x = -0.35;
    caja(0.36, 0.15, 0.028, "#1a1640", 0, 0, 0, g);
    const t = textura(64, 36, (c) => {
      [
        "#8f4bc4",
        "#ffd166",
        "#4b4bc0",
        "#6670dd",
        "#c887ec",
        "#3d1d5e",
        "#a3b4f5",
        "#a3b4f5",
      ].forEach((k, i) => {
        c.fillStyle = k;
        c.fillRect(1 + (i % 4) * 16, 1 + (i >> 2) * 18, 14, 16);
      });
    });
    pieza(
      new T.PlaneGeometry(0.21, 0.118),
      new T.MeshBasicMaterial({ map: t }),
      0,
      0,
      0.0155,
      g,
    );
    for (const s of [-1, 1]) {
      const q = cil(
        0.014,
        0.014,
        0.018,
        "#ece8ff",
        s * 0.143,
        0.032,
        0.016,
        g,
        10,
      );
      q.rotation.x = Math.PI / 2;
    }
    caja(0.026, 0.008, 0.01, "#ece8ff", -0.143, -0.02, 0.016, g);
    caja(0.008, 0.026, 0.01, "#ece8ff", -0.143, -0.02, 0.016, g);
    caja(0.02, 0.02, 0.01, "#8f4bc4", 0.143, -0.02, 0.016, g);
    caja(0.3, 0.015, 0.09, "#8a6fe0", 0, -0.088, 0.02, g);
  }
  // Hamburguesa a medio comer: BurgerMaps
  {
    const g = grupo("burgermaps", 0.2, MES, -0.7);
    cil(0.13, 0.1, 0.014, "#ECE8FF", 0, 0.008, 0, g, 20);
    cil(0.07, 0.066, 0.03, "#E39A4E", 0, 0.032, 0, g);
    cil(0.077, 0.077, 0.012, "#5CB08A", 0, 0.052, 0, g, 9);
    cil(0.074, 0.074, 0.024, "#3A1A2A", 0, 0.068, 0, g);
    const q = caja(0.125, 0.006, 0.125, "#ffd166", 0, 0.083, 0, g);
    q.rotation.y = 0.6;
    cil(0.072, 0.072, 0.012, "#DB3553", 0, 0.092, 0, g);
    const p = pieza(
      new T.SphereGeometry(0.075, 16, 8, 0, 6.3, 0, 1.57),
      "#E39A4E",
      0,
      0.097,
      0,
      g,
    );
    p.scale.y = 0.72;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        k = 0.012 + i * 0.0055;
      caja(
        0.008,
        0.005,
        0.005,
        "#ECE8FF",
        Math.cos(a) * k,
        0.152 - k * 0.32,
        Math.sin(a) * k,
        g,
      );
    }
  }
  // Taza con el invader
  {
    const g = grupo(null, 1.2, MES, -0.78, -0.5);
    const t = textura(128, 48, (c, w, h) => {
      c.fillStyle = "#4b4bc0";
      c.fillRect(0, 0, w, h);
      pintaInv(c, 20, 10, 2.6, "#ece8ff");
      pintaInv(c, 84, 10, 2.6, "#ece8ff");
    });
    const m = pieza(
      new T.CylinderGeometry(0.048, 0.044, 0.105, 18),
      [L("#fff", { map: t }), L("#1d1140"), L("#4b4bc0")],
      0,
      0.053,
      0,
      g,
    );
    m.rotation.y = -1;
    pieza(
      new T.TorusGeometry(0.03, 0.008, 6, 12),
      "#4b4bc0",
      0.06,
      0.053,
      0,
      g,
    );
  }
  // Teléfono rojo, línea directa: contacto
  const ROJO = "#DB3553",
    luzTel = new T.PointLight("#ff4060", 0, 0.9, 1.4);
  {
    const g = grupo("contacto", 1.52, MES, -0.98, -0.35);
    const b = pieza(
      new T.CylinderGeometry(0.085, 0.15, 0.1, 4),
      ROJO,
      0,
      0.05,
      0,
      g,
    );
    b.rotation.y = Math.PI / 4;
    b.scale.z = 0.9;
    const di = cil(0.058, 0.062, 0.014, "#ECE8FF", 0, 0.062, 0.083, g, 16);
    di.rotation.x = 1.0;
    const ce = cil(0.024, 0.024, 0.018, ROJO, 0, 0.066, 0.087, g, 12);
    ce.rotation.x = 1.0;
    for (let i = 0; i < 8; i++) {
      const a = i * 0.7 + 0.5,
        h = cil(
          0.0085,
          0.0085,
          0.018,
          "#17143A",
          Math.cos(a) * 0.041,
          0.063 + Math.sin(a) * 0.034 * 0.55,
          0.085 - Math.sin(a) * 0.034 * -0.84 * -1,
          g,
          6,
        );
      h.rotation.x = 1.0;
    }
    const t = new T.Group();
    t.position.y = 0.128;
    g.add(t);
    caja(0.24, 0.03, 0.036, ROJO, 0, 0.012, 0, t);
    for (const q of [-1, 1]) {
      cil(0.034, 0.038, 0.036, ROJO, q * 0.108, -0.006, 0, t, 12);
      caja(0.02, 0.03, 0.05, "#17143A", q * 0.055, -0.02, 0, t);
    }
    g.tubo = t;
    luzTel.position.set(0, 0.26, 0.12);
    g.add(luzTel);
  }
  // Estante con enredadera y pelota: Copa
  const rep = new T.Group();
  rep.position.y = -0.19;
  cuarto.add(rep);
  caja(1.35, 0.035, 0.24, "#8a6fe0", -1.4, -0.04, Z + 0.18, rep);
  for (const x of [-1.93, -0.88])
    caja(0.03, 0.12, 0.18, "#2c2468", x, -0.115, Z + 0.15, rep);
  {
    const g = grupo("copa-del-pueblo", -1.2, -0.095, Z + 0.18, 0.4);
    pieza(new T.IcosahedronGeometry(0.118, 2), "#ece8ff", 0, 0, 0, g);
    const ico = new T.IcosahedronGeometry(1, 0).attributes.position,
      vis = [];
    for (let i = 0; i < ico.count; i++) {
      const v = V().fromBufferAttribute(ico, i).normalize();
      if (vis.some((q) => q.distanceTo(v) < 0.1)) continue;
      vis.push(v);
      const d = cil(0.041, 0.046, 0.006, "#1a1640", 0, 0, 0, g, 5);
      d.position.copy(v).multiplyScalar(0.1145);
      d.quaternion.setFromUnitVectors(V(0, 1, 0), v);
      d.castShadow = false;
    }
  }
  {
    let x = -1.94;
    for (const [w, h, k] of [
      [0.05, 0.24, "#8f4bc4"],
      [0.035, 0.21, "#4b4bc0"],
      [0.06, 0.26, "#6670dd"],
      [0.04, 0.22, "#ffd166"],
      [0.045, 0.25, "#2b2670"],
      [0.05, 0.2, "#c887ec"],
    ]) {
      caja(w, h, 0.17, k, x + w / 2, -0.02 + h / 2, Z + 0.17, rep);
      x += w + 0.004;
    }
  }
  {
    const g = grupo(null, -0.9, -0.21, Z + 0.19);
    cil(0.075, 0.055, 0.12, "#61308c", 0, 0.06, 0, g);
    let s = 5;
    const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < 7; r++) {
      const a = az() * 6.3,
        lar = 0.15 + az() * 0.4;
      for (let i = 0; i < lar * 22; i++) {
        const t = i / 22,
          h = caja(
            0.052,
            0.05,
            0.012,
            i % 3 ? "#6670dd" : "#a3b4f5",
            Math.cos(a) * (0.05 + Math.min(0.1, t)) + (az() - 0.5) * 0.05,
            0.16 - t + Math.min(0.0, t),
            Math.abs(Math.sin(a)) * 0.1 + 0.04 + (az() - 0.5) * 0.04,
            g,
          );
        h.rotation.set(az(), az() * 3, az() * 3);
      }
    }
  }
  // Afiche de recital: Qué Hay
  {
    const g = grupo("que-hay", 2.42, 0.3, Z + 0.068);
    const t = textura(120, 168, (c, w, h) => {
      c.fillStyle = "#c887ec";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffd166";
      c.fillRect(0, 0, w, 62);
      c.fillStyle = "#1d1140";
      c.font = "bold 46px 'Jersey 10',Impact,sans-serif";
      c.textAlign = "center";
      c.fillText("QUÉ", w / 2, 37);
      c.fillText("HAY", w / 2, 78);
      c.fillStyle = "#8f4bc4";
      c.beginPath();
      c.arc(60, 122, 30, 0, 7);
      c.fill();
      c.fillStyle = "#ece8ff";
      for (let i = 0; i < 5; i++)
        c.fillRect(
          38 + i * 10,
          122 - [8, 16, 22, 14, 9][i],
          6,
          [16, 32, 44, 28, 18][i],
        );
      c.fillStyle = "#1d1140";
      c.fillRect(0, 156, w, 12);
    });
    pieza(
      new T.PlaneGeometry(0.5, 0.7),
      L("#fff", { map: t }),
      0,
      0,
      0,
      g,
    ).castShadow = false;
  }
  // Dron hornero colgado del techo: Diagonal
  {
    const g = grupo("diagonal", 1.5, 0.72, -1.3, 0.5);
    cil(0.002, 0.002, 1.1, "#ece8ff", 0, 0.6, 0, g, 4);
    const b = pieza(new T.IcosahedronGeometry(0.062, 1), "#c887ec", 0, 0, 0, g);
    b.scale.set(1, 0.8, 1.35);
    pieza(new T.IcosahedronGeometry(0.04, 1), "#ece8ff", 0, 0.035, 0.08, g);
    const pi = pieza(
      new T.ConeGeometry(0.012, 0.035, 5),
      "#1a1640",
      0,
      0.03,
      0.128,
      g,
    );
    pi.rotation.x = Math.PI / 2;
    for (const [x, z] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const m = caja(
        0.09,
        0.008,
        0.008,
        "#1a1640",
        x * 0.055,
        0.03,
        z * 0.05,
        g,
      );
      m.rotation.y = -x * z * 0.7;
      const h = cil(
        0.048,
        0.048,
        0.004,
        "#a3b4f5",
        x * 0.095,
        0.042,
        z * 0.085,
        g,
      );
      h.castShadow = false;
    }
    pieza(new T.TorusGeometry(0.016, 0.004, 5, 10), "#ffd166", 0, -0.075, 0, g);
  }
  // Respaldo de la silla vacía, en primer plano
  const silla = grupo(null, 0.52, -0.62, -0.34, 0.12);
  {
    const g = silla;
    const s = caja(0.5, 0.5, 0.06, "#2b2670", 0, 0, 0, g);
    s.rotation.x = -0.12;
  }
  const amb = new T.HemisphereLight("#6f7de0", "#61308c", 1.25),
    lunaC = new T.DirectionalLight("#a3b4f5", 0.7);
  lunaC.position.set(1.2, 1.6, -3);
  lunaC.target.position.set(0, -0.5, 0);
  {
    const r = new T.DirectionalLight("#cfc4ff", 0.55);
    r.position.set(0.4, 0.9, 2);
    cuarto.add(r);
  }
  cuarto.add(amb, lunaC, lunaC.target);
  let prendida = true;
  function lampara() {
    prendida = !prendida;
    spot.intensity = prendida ? 9 : 0;
    reb.intensity = prendida ? 0.85 : 0;
    amb.intensity = prendida ? 1.15 : 1.5;
    foco.material.color.set(prendida ? "#fff3c4" : "#1d1140");
    return prendida;
  }

  /* ---------- Píxel real: baja resolución y dieciséis colores tramados ---------- */
  const rt = new T.WebGLRenderTarget(16, 16, {
    magFilter: T.NearestFilter,
    minFilter: T.NearestFilter,
    type: T.HalfFloatType,
  });
  const post = new T.Scene(),
    cq = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    mp = new T.ShaderMaterial({
      uniforms: {
        t: { value: rt.texture },
        res: { value: new T.Vector2() },
        pal: {
          value: PAL.map((c) => {
            const k = new T.Color();
            k.setStyle(c, T.LinearSRGBColorSpace);
            return k;
          }),
        },
      },
      vertexShader:
        "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: `uniform sampler2D t; uniform vec2 res; uniform vec3 pal[16]; varying vec2 u;
    float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); } float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
    void main() { vec2 p = floor(u * res); vec3 c = texture2D(t, (p + .5) / res).rgb; c = c / (1. + max(c.r, max(c.g, c.b)) * .22) * 1.12; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (b4(p) - .47) * .13; float m = 9.; vec3 o = c; for (int i = 0; i < 16; i++) { vec3 d = (pal[i] - c) * vec3(.9, 1.15, .75); float q = dot(d, d); if (q < m) { m = q; o = pal[i]; } } gl_FragColor = vec4(o, 1.); }`,
    });
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), mp));
  const ancho = (e) => {
    const g = document.createRange();
    g.selectNodeContents(e);
    return g.getBoundingClientRect().width;
  };
  let W,
    H,
    techo = 14,
    titulo = [],
    sucio = true;
  function medir() {
    W = innerWidth;
    H = innerHeight;
    const e = Math.max(2, Math.round(H / 300)),
      w = Math.ceil(W / e),
      h = Math.ceil(H / e);
    R.setPixelRatio(1);
    R.setSize(w, h, false);
    rt.setSize(w, h);
    mp.uniforms.res.value.set(w, h);
    cam.aspect = W / H;
    cam.fov =
      W / H < 1.25
        ? 70
        : Math.min(
            74,
            Math.max(58, (Math.atan(1.109 / cam.aspect) * 360) / Math.PI),
          );
    silla.visible = W / H >= 1.25;
    cam.updateProjectionMatrix();
    document.body.classList.toggle("angosta", W / H < 1.25);
    if (W / H < 1.25) apuntar(57, 26, 42);
    else apuntar(-14, 66, 54);
    const y = $("#yo").getBoundingClientRect(),
      l = $(".leyenda").getBoundingClientRect(),
      t = $(".rol").getBoundingClientRect();
    titulo =
      W / H < 1.25
        ? []
        : [
            [
              y.left,
              y.top,
              t.left +
                Math.min(
                  t.width,
                  $("#yo h1").firstChild ? ancho($("#yo h1")) : 0,
                ),
              t.bottom,
            ],
            [l.left, l.top, l.right, l.bottom],
          ].map(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, c - a, d - b]);
    techo = W / H < 1.25 ? t.bottom + 12 : 14;
    sucio = true;
  }
  addEventListener("resize", medir);
  medir();
  document.fonts.ready.then(medir);

  /* ---------- Cámara, puntos y diálogos ---------- */
  const angosta = () => W / H < 1.25,
    AMIN = -0.4,
    AMAX = 0.72;
  let ang = quieto ? 0.32 : -0.1;
  const FOVX = () =>
    2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
  const casa = () =>
      angosta()
        ? {
            p: V(-0.4, 0.3, 1.35),
            m: V(
              -0.4 + Math.sin(ang) * 3.35,
              -0.12,
              1.35 - Math.cos(ang) * 3.35,
            ),
          }
        : { p: V(0.3, 0.16, 0.62), m: V(0.3, 0.07, -2) },
    pos = casa().p.clone(),
    mira = casa().m.clone();
  let sel = null;
  const DEST = {
    cv: [0.0, 0.37, 0.75],
    orbwisp: [0.1, 0.22, 0.5],
    ludivo: [0.12, 0.22, 0.55],
    burgermaps: [0, 0.25, 0.45],
    contacto: [0, 0.4, 0.35],
    "copa-del-pueblo": [0.25, 0.05, 0.75],
    "que-hay": [-0.35, 0.02, 1],
    diagonal: [0.05, -0.05, 0.6],
  };
  const ALTO = {
    cv: 0.19,
    orbwisp: 0.17,
    ludivo: 0.1,
    burgermaps: 0.185,
    contacto: 0.17,
    "copa-del-pueblo": 0.13,
    "que-hay": 0.36,
    diagonal: 0.08,
  };
  const puntos = carteles.map(({ id, nodo }) => {
    const p = V();
    if (id === "yo") p.copy(senal.position).add(V(0, 27, 0));
    else p.copy(obj[id].position).add(V(0, ALTO[id], 0));
    return { id, d: nodo, p };
  });
  let mx = 0,
    my = 0,
    tira = null,
    tiro = false;
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") {
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    }
    if (tira !== null && !sel && angosta()) {
      const d = e.clientX - tira;
      if (Math.abs(d) > 8 || tiro) {
        if (!tiro) {
          tiro = true;
          tira = e.clientX;
          return;
        }
        ang = Math.max(AMIN, Math.min(AMAX, ang - (d / W) * FOVX()));
        tira = e.clientX;
        document.body.classList.add("movida");
      }
    }
  });
  lienzo.addEventListener("pointerdown", (e) => {
    tira = e.clientX;
    tiro = false;
  });
  for (const n of ["pointerup", "pointercancel"])
    addEventListener(n, () => (tira = null));
  // Con teclado, la cámara acompaña al cartel que tiene el foco
  for (const o of puntos)
    o.d.firstChild.addEventListener("focus", () => {
      if (!angosta() || !o.d.classList.contains("fuera")) return;
      ang = Math.max(
        AMIN,
        Math.min(AMAX, Math.atan2(o.p.x + 0.4, 1.35 - o.p.z)),
      );
    });
  setTimeout(() => {
    if (!document.body.classList.contains("movida")) ang = 0.32;
  }, 700);
  const dp = V(),
    dm = V(),
    q = V();
  let ant = 0;
  function cuadro(t) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (t - ant) / 1000);
    ant = t;
    const k = quieto ? 1 : 1 - Math.exp(-dt * 4);
    const c = casa();
    dp.copy(c.p);
    dm.copy(c.m);
    if (sel === "yo") {
      const w = Math.tan((cam.fov * Math.PI) / 360),
        g = senal.position,
        a = angosta();
      dp.set(a ? 0.1 : 0.5, 0.42, -0.6);
      dm.set(
        dp.x + 3 * (g.x / 300 + (a ? 0 : 0.64 * w * cam.aspect)),
        dp.y + 3 * (g.y / 300 - w * (a ? 0.66 : 0.3)),
        dp.z - 3,
      );
    } else if (sel) {
      const g = obj[sel],
        d = DEST[sel];
      dm.copy(g.position).add(V(0, sel === "cv" ? 0.22 : -0.13, 0));
      dp.copy(g.position).add(V(d[0], d[1] + 0.08, d[2]));
      if (sel === "contacto" || sel === "burgermaps") dm.y -= 0.02;
    }
    if (!quieto) {
      dp.x += mx * 0.12;
      dp.y -= my * 0.06;
    }
    pos.lerp(dp, k);
    mira.lerp(dm, k);
    cam.position.copy(pos);
    cam.lookAt(mira);
    cam.updateMatrixWorld();
    if (!quieto) {
      obj.diagonal.rotation.y = 0.5 + Math.sin(t / 1900) * 0.35;
      obj.diagonal.position.y = 0.72 + Math.sin(t / 1300) * 0.008;
    }
    if (!quieto) {
      tormenta(t);
      flamear(t);
      const la =
        Math.max(0, Math.sin(t / 420)) * (Math.sin(t / 2600) > 0.2 ? 1 : 0);
      luzTel.intensity = 0.15 + la * 0.8;
      obj.contacto.tubo.rotation.z = la * Math.sin(t / 28) * 0.035;
      if (t - vuelo > 26000) vuelo = t;
      const w = (t - vuelo) / 1000;
      for (const b of bichos) {
        b.g.visible = w < 7;
        if (w >= 7) continue;
        const x = 13 - w * 3.6 + b.dx;
        b.g.position.set(
          x,
          2.6 + b.dy + Math.sin(w * 1.8 + b.f) * 0.5 + w * 0.12,
          -15 - (b.f % 3),
        );
        const al = Math.sin(t / 55 + b.f * 3);
        b.a.scale.set(1, 1 + al * 1.6, 1);
        b.b.scale.set(-1, 1 + al * 1.6, 1);
      }
    } else vigia.visible = true;
    gp.forEach((g, i) => {
      if (!quieto) g[1] = (g[1] - ((dt * g[3] * 9) / -g[2]) * 2.2 + 1) % 1;
      const y = (g[1] - 0.4) * -g[2] * 1.7,
        o = i * 6;
      gota[o] = g[0];
      gota[o + 1] = y;
      gota[o + 2] = g[2];
      gota[o + 3] = g[0] + 0.02;
      gota[o + 4] = y + 0.5;
      gota[o + 5] = g[2];
    });
    gG.attributes.position.needsUpdate = true;
    R.setRenderTarget(rt);
    R.clear();
    R.render(afuera, cam);
    R.clearDepth();
    R.render(cuarto, cam);
    R.setRenderTarget(null);
    R.render(post, cq);
    if (sucio) {
      sucio = false;
      for (const o of puntos) {
        o.w = o.d.firstChild.offsetWidth;
        o.h = o.d.firstChild.offsetHeight;
      }
    }
    puestos.length = 0;
    puestos.push(...titulo);
    for (const o of puntos) {
      q.copy(o.p);
      if (o.id === "yo") {
        q.copy(senal.position);
        q.y += senal.scale.y / 2;
      }
      q.project(cam);
      const m = o.w / 2 + 12,
        fuera = angosta() && Math.abs(q.x) > 1.02;
      o.d.classList.toggle("fuera", fuera);
      if (fuera) continue;
      const x = Math.max(m, Math.min(W - m, ((q.x + 1) / 2) * W));
      o.d.style.transform = `translate(${x.toFixed(0)}px,${lugar(x, ((1 - q.y) / 2) * H, o.w, o.h).toFixed(0)}px)`;
    }
  }
  // Si dos carteles se pisan, el segundo se corre al hueco más cercano; de preferencia hacia arriba, para no tapar el objeto
  const puestos = [],
    pisa = (x, y, w, h) =>
      puestos.find(
        (q) =>
          Math.abs(q[0] - x) < (q[2] + w) / 2 + 7 &&
          Math.abs(q[1] - y) < (q[3] + h) / 2 + 7,
      );
  const hueco = (x, y, w, h, s) => {
    for (let i = 0, c; i < 12 && (c = pisa(x, y, w, h)); i++)
      y = c[1] + s * ((c[3] + h) / 2 + 8);
    return y;
  };
  const lugar = (x, pie, w, h) => {
    const y = Math.max(techo + h / 2, pie - 12 - h / 2),
      a = hueco(x, y, w, h, -1),
      b = hueco(x, y, w, h, 1),
      f = a - h / 2 < techo || y - a > (b - y) * 1.6 ? b : a;
    puestos.push([x, f, w, h]);
    return f + h / 2 + 12;
  };
  // También se puede tocar el objeto, no sólo el cartel
  lienzo.onclick = (e) => {
    if (tiro) {
      tiro = false;
      return;
    }
    if (sel) return abrir(null);
    let m = 90,
      id = null;
    for (const o of [...puntos, { id: "cv" }]) {
      q.copy(o.id === "yo" ? senal.position : obj[o.id].position)
        .add(
          o.id === "yo" ? V() : V(0, o.id === "cv" ? 0.3 : ALTO[o.id] / 2, 0),
        )
        .project(cam);
      const d = Math.hypot(
        ((q.x + 1) / 2) * W - e.clientX,
        ((1 - q.y) / 2) * H - e.clientY,
      );
      if (d < m) {
        m = d;
        id = o.id;
      }
    }
    if (id) abrir(id);
  };
  requestAnimationFrame(cuadro);
  return {
    lampara,
    irA(id) {
      sel = id;
      if (id === "yo") soltar(performance.now());
    },
  };
}
