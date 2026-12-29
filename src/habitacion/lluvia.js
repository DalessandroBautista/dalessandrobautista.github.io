// Lluvia y truenos sintetizados: no hay archivos de audio.
const boton = document.querySelector("#audio");
// Volumen general: con el equipo al 100 % tiene que quedar apenas de fondo (unos -52 LUFS; la música suele estar en -14)
const GENERAL = 0.085;
let sal = null,
  ac = null,
  gen = null,
  pasa = null,
  ruido = null,
  suena = false;
function prepararAudio() {
  ac = new AudioContext();
  const n = ac.sampleRate * 5,
    b = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let a0 = 0,
      a1 = 0,
      a2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      a0 = 0.997 * a0 + 0.03 * w;
      a1 = 0.96 * a1 + 0.08 * w;
      a2 = 0.6 * a2 + 0.2 * w;
      d[i] = (a0 + a1 + a2) * 0.5;
    }
    for (let i = 0; i < 4000; i++) {
      const k = i / 4000;
      d[i] = d[i] * k + d[n - 4000 + i] * (1 - k);
    }
  }
  ruido = b;
  sal = ac.createGain();
  sal.gain.value = GENERAL;
  sal.connect(ac.destination);
  gen = ac.createGain();
  gen.gain.value = 0;
  gen.connect(sal);
  const s = ac.createBufferSource();
  s.buffer = b;
  s.loop = true;
  s.loopEnd = (n - 4000) / ac.sampleRate;
  const alto = ac.createBiquadFilter();
  alto.type = "highpass";
  alto.frequency.value = 220;
  pasa = ac.createBiquadFilter();
  pasa.type = "lowpass";
  pasa.frequency.value = 1100;
  s.connect(alto).connect(pasa).connect(gen);
  s.start();
  gotear();
}
function gotear() {
  setTimeout(gotear, 90 + Math.random() * 420);
  if (!suena || document.hidden) return;
  const t = ac.currentTime,
    o = ac.createOscillator(),
    g = ac.createGain(),
    p = ac.createStereoPanner(),
    f = 900 + Math.random() * 1700;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.05);
  g.gain.setValueAtTime(0.02 + Math.random() * 0.045, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  p.pan.value = Math.random() * 1.6 - 0.8;
  o.connect(g).connect(p).connect(gen);
  o.start(t);
  o.stop(t + 0.07);
}
function soplo(frec, vol, dur, espera = 0) {
  if (!suena) return;
  const t = ac.currentTime + espera,
    s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = ruido;
  f.type = "lowpass";
  f.frequency.value = frec;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.18);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sal);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur);
}
export const trueno = () => soplo(130, 0.3, 3, 0.9);
const VOL = 0.16;
function sonar(si, guardar = true) {
  if (si && !ac) prepararAudio();
  suena = si;
  if (ac) {
    ac.resume();
    gen.gain.cancelScheduledValues(ac.currentTime);
    gen.gain.setTargetAtTime(si ? VOL : 0, ac.currentTime, si ? 1.6 : 0.15);
  }
  boton.textContent = si ? "Silenciar la lluvia" : "Escuchar la lluvia";
  if (guardar)
    try {
      localStorage.setItem("lluvia", si ? "si" : "no");
    } catch {
      /* sin almacenamiento */
    }
}
boton.addEventListener("click", () => sonar(!suena));
// Con la ventana cerca, la lluvia se oye más clara.
export function acercar(si) {
  pasa?.frequency.setTargetAtTime(si ? 2400 : 1100, ac.currentTime, 0.6);
}
// El navegador no deja sonar nada hasta la primera interacción: ahí arranca, salvo que la hayan silenciado antes.
function primera(e) {
  removeEventListener("pointerup", primera);
  removeEventListener("keyup", primera);
  let no = false;
  try {
    no = localStorage.getItem("lluvia") === "no";
  } catch {
    /* sin almacenamiento */
  }
  if (!no && !ac && !boton.contains(e.target)) sonar(true, false);
}
addEventListener("pointerup", primera);
addEventListener("keyup", primera);
document.addEventListener(
  "visibilitychange",
  () => ac && (document.hidden ? ac.suspend() : ac.resume()),
);
