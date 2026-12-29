/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
  Gamepad2,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Mic,
  Moon,
  Pause,
  Play,
  Radar,
  Sandwich,
  ScanLine,
  Volleyball,
  Zap,
} from "lucide-react";
import { projects, profile } from "./portfolio/content";
import "./styles/night.css";

const base = import.meta.env.BASE_URL;
const catalog = projects.filter((p) => !["home", "contact"].includes(p.kind));
const icons = {
  "que-hay": CalendarDays,
  "copa-del-pueblo": Volleyball,
  ludivo: Gamepad2,
  burgermaps: Sandwich,
  orbwisp: Mic,
  diagonal: Zap,
};
const titles = {
  inicio: "Inicio",
  proyectos: "Proyectos",
  radar: "Radar",
  cv: "Experiencia",
  contacto: "Contacto",
};
const labels = {
  "que-hay": "Ver agenda",
  "copa-del-pueblo": "Jugar",
  burgermaps: "Explorar mapa",
};
const art = (id) => 'url("' + base + "noche/" + id + '.webp")';
const link = (p) => "#proyecto/" + p.id;
const number = (n) => String(n + 1).padStart(2, "0");

const ABOUT = "#sobre-mi";
// Mismo trazo que public/favicon.svg.
const INVADER =
  "M2 0h1v1H2zm8 0h1v1h-1zM3 1h1v1H3zm6 0h1v1H9zM3 2h7v1h2v2h1v3h-1V6h-1v2H2V6H1v2H0V5h1V3h2zm0 2v2h2V4zm5 0v2h2V4zM3 8h1v1H3zm6 0h1v1H9zM1 9h2v1H1zm9 0h2v1h-2z";

function readRoute(hash) {
  if (hash === ABOUT) return "cv";
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    return "inicio";
  }
  id = id.replace(/^(isla[-/]|mar\/|proyecto\/)/, "");
  return Object.hasOwn(titles, id) || catalog.some((p) => p.id === id)
    ? id
    : "inicio";
}

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time>
      <Moon size={15} />
      {now.toLocaleTimeString("es-AR", {
        timeZone: "America/Argentina/Buenos_Aires",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })}
    </time>
  );
}

// Las coordenadas del SVG son píxeles de noche/inicio.webp (762 × 334).
function Beacon() {
  return (
    <div className="sky">
      <div className="sky-art">
        <a className="beacon" href={ABOUT} aria-label="Sobre mí">
          <span>Sobre mí</span>
        </a>
        <svg viewBox="0 0 762 334" aria-hidden="true">
          <defs>
            <linearGradient id="haz" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffc25c" stopOpacity=".75" />
              <stop offset="1" stopColor="#ffc25c" stopOpacity=".2" />
            </linearGradient>
          </defs>
          <path fill="url(#haz)" d="M553 158 541 84h54l-38 74z" />
          <g className="beam-disc" shapeRendering="crispEdges">
            <path d="M558 60h20v2h8v4h6v6h4v16h-4v6h-6v4h-8v2h-20v-2h-8v-4h-6v-6h-4V72h4v-6h6v-4h8z" />
            <path
              className="beam-mark"
              fillRule="evenodd"
              transform="translate(554.5 72) scale(2)"
              d={INVADER}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Home() {
  return (
    <section className="hero">
      <Beacon />
      <div className="intro">
        <h1>
          Bautista
          <br />
          D’Alessandro
        </h1>
        <p>{profile.role}</p>
        <div className="actions">
          <a className="cta" href="#proyectos">
            <Play fill="currentColor" size={19} />
            Ver proyectos
          </a>
          <a className="cta gold" href={ABOUT}>
            <svg viewBox="0 0 13 10" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d={INVADER}
              />
            </svg>
            Sobre mí
          </a>
        </div>
      </div>
      <a className="monitor" href="#radar">
        <ScanLine size={18} /> Activar radar
      </a>
    </section>
  );
}

function Gallery() {
  return (
    <section className="gallery">
      <h1>Proyectos</h1>
      <div className="tiles">
        {catalog.map((p, i) => {
          const Icon = icons[p.id];
          return (
            <a key={p.id} href={link(p)} style={{ "--tile": art(p.id) }}>
              <small>
                <Icon /> {number(i)}
              </small>
              <strong>{p.title}</strong>
              <ArrowUpRight />
            </a>
          );
        })}
      </div>
    </section>
  );
}

const positions = [
  [29, 34],
  [67, 24],
  [49, 48],
  [21, 63],
  [78, 58],
  [54, 79],
];
function Console() {
  const [index, select] = useState(0);
  useEffect(() => {
    function tune(event) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        select((i) => (i + catalog.length + direction) % catalog.length);
      }
    }
    window.addEventListener("keydown", tune);
    return () => window.removeEventListener("keydown", tune);
  }, []);
  const p = catalog[index];
  const Icon = icons[p.id];
  return (
    <section className="console">
      <div
        className="scope"
        style={{ "--preview": art(p.id) }}
        role="group"
        aria-label="Mapa interactivo de proyectos"
      >
        <div className="streets" />
        <div className="beam" />
        {catalog.map((item, i) => {
          const [left, top] = positions[i];
          const Pin = icons[item.id];
          return (
            <button
              key={item.id}
              style={{ left: left + "%", top: top + "%" }}
              onClick={() => select(i)}
              aria-label={item.title}
              title={item.title}
              aria-pressed={i === index}
            >
              <Pin />
            </button>
          );
        })}
      </div>
      <div className="signal">
        <small>
          <Radar /> Radar de proyectos
        </small>
        <div className="feed" style={{ backgroundImage: art(p.id) }} />
        <div className="tune">
          <button
            aria-label="Señal anterior"
            onClick={() =>
              select((index + catalog.length - 1) % catalog.length)
            }
          >
            <ChevronLeft />
          </button>
          <small>
            SEÑAL {number(index)} / {catalog.length}
          </small>
          <button
            aria-label="Señal siguiente"
            onClick={() => select((index + 1) % catalog.length)}
          >
            <ChevronRight />
          </button>
        </div>
        <div aria-live="polite">
          <h1>{p.title}</h1>
          <p>{p.shortDescription}</p>
        </div>
        <a href={link(p)} className="cta">
          <Icon /> Abrir proyecto
        </a>
      </div>
    </section>
  );
}

function Project({ project: p }) {
  const i = catalog.indexOf(p);
  const next = catalog[(i + 1) % catalog.length];
  const Icon = icons[p.id];
  return (
    <>
      <section className="hero">
        <div className="intro">
          <a className="back" href="#proyectos">
            <ArrowLeft size={17} />
            Proyectos
          </a>
          <h1>
            <Icon />
            {p.title}
          </h1>
          <p>{p.shortDescription}</p>
          {p.liveUrl && (
            <a
              className="cta"
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
            >
              {labels[p.id] || "Visitar sitio"} <ArrowUpRight />
            </a>
          )}
          <button
            className="more"
            onClick={() => document.getElementById("detalle").scrollIntoView()}
          >
            Ficha técnica <ArrowDown size={17} />
          </button>
        </div>
      </section>
      <article id="detalle">
        <small>{p.status}</small>
        <h2>{p.tagline}</h2>
        <p>{p.about}</p>
        <h3>Mi trabajo</h3>
        <p>{p.role}</p>
        <ul>
          {p.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="chips">
          {p.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {p.image && (
          <img
            loading="lazy"
            src={base + p.image}
            alt={p.imageAlt || p.title}
          />
        )}
        <a className="cta" href={link(next)}>
          {next.title}
          <ArrowRight />
        </a>
      </article>
    </>
  );
}

function Experience() {
  const job = profile.experience[0];
  return (
    <>
      <section className="hero">
        <div className="intro">
          <h1>
            <BriefcaseBusiness />
            Experiencia
          </h1>
          <p>Desarrollo de software en el sector público.</p>
          <div className="job">
            SENASA <span>{job.role}</span>
          </div>
          <div className="chips">
            {["Java", "Spring Boot", "React"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <a className="cta" href={base + profile.cvUrl} download>
            <Download />
            Descargar CV
          </a>
          <a className="more" href={base + profile.cvUrlEn} download>
            CV en inglés <Download size={17} />
          </a>
          <button
            className="more"
            onClick={() => document.getElementById("perfil").scrollIntoView()}
          >
            Ver recorrido <ArrowDown size={17} />
          </button>
        </div>
      </section>
      <article id="perfil" tabIndex={-1}>
        <div className="print-name">
          {profile.name} · {profile.role} · {profile.email}
        </div>
        <h2>Sobre mí</h2>
        <p>{profile.bio}</p>
        <h3>{job.organization}</h3>
        <small>{job.period}</small>
        <ul>
          {job.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <h3>Formación</h3>
        {profile.education.map((e) => (
          <p key={e.title}>
            {e.title} · {e.organization} · {e.period}
          </p>
        ))}
        {profile.languages.map((l) => (
          <p key={l.language}>
            {l.language} · {l.level}
          </p>
        ))}
        {profile.skillGroups.map((g) => (
          <div key={g.category}>
            <h3>{g.category}</h3>
            <div className="chips">
              {g.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        ))}
        <a className="cta" href="#proyectos">
          Proyectos personales <ArrowRight />
        </a>
        <button className="more" onClick={() => window.print()}>
          Imprimir CV
        </button>
      </article>
    </>
  );
}

function Contact() {
  const [notice, setNotice] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setNotice("Correo copiado");
    } catch {
      setNotice(profile.email);
    }
  }
  return (
    <section className="hero">
      <div className="intro">
        <h1>
          <Mail />
          Contacto
        </h1>
        <p>Hablemos de proyectos, ideas o colaboraciones.</p>
        {[
          ["Email", Mail, "mailto:" + profile.email],
          ["GitHub", Github, profile.github],
          ["LinkedIn", Linkedin, profile.linkedin],
        ].map(([name, Icon, url]) => (
          <a className="channel" key={name} href={url}>
            <Icon />
            {name}
            <ArrowUpRight />
          </a>
        ))}
        <button className="more" onClick={copyEmail}>
          <Copy size={16} />
          Copiar correo
        </button>
        <span role="status">{notice}</span>
      </div>
    </section>
  );
}

export default function App() {
  const [hash, setHash] = useState(location.hash);
  const route = readRoute(hash);
  const [paused, toggle] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const project = catalog.find((p) => p.id === route);
  useEffect(() => {
    function update() {
      setHash(location.hash);
    }
    function escape(e) {
      if (e.key === "Escape") location.hash = project ? "proyectos" : "inicio";
    }
    window.addEventListener("hashchange", update);
    window.addEventListener("keydown", escape);
    document.title = (project?.title || titles[route]) + " · " + profile.name;
    if (hash === ABOUT) {
      const about = document.getElementById("perfil");
      about.scrollIntoView();
      about.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      document.querySelector("main").focus({ preventScroll: true });
    }
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("keydown", escape);
    };
  }, [hash, route, project]);
  return (
    <div className={"site " + route + (paused ? " paused" : "")}>
      <div
        key={"scene-" + route}
        className="scene"
        style={{
          backgroundImage: art(route === "radar" ? "proyectos" : route),
        }}
      />
      <div className="rain" aria-hidden="true" />
      <header>
        <a className="brand" href="#inicio" aria-label="Inicio">
          <img src={base + "favicon.svg"} alt="" />
          B.DA
        </a>
        <nav>
          {[
            ["proyectos", "Proyectos"],
            ["cv", "CV"],
            ["contacto", "Contacto"],
          ].map(([key, name]) => (
            <a
              href={"#" + key}
              key={key}
              aria-current={
                (project ? "proyectos" : route) === key ? "page" : undefined
              }
            >
              {name}
            </a>
          ))}
        </nav>
      </header>
      <main key={route} tabIndex={-1}>
        {project ? (
          <Project project={project} />
        ) : (
          {
            inicio: <Home />,
            proyectos: <Gallery />,
            cv: <Experience />,
            contacto: <Contact />,
            radar: <Console />,
          }[route]
        )}
      </main>
      <footer>
        <a className="scanner" href={route === "radar" ? "#inicio" : "#radar"}>
          <Radar size={20} />
          {route === "radar" ? "Inicio" : "Radar"}
        </a>
        <span>
          <MapPin size={15} />
          La Plata, AR
        </span>
        <Clock />
        <button
          aria-label={paused ? "Activar movimiento" : "Pausar movimiento"}
          onClick={() => toggle(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      </footer>
    </div>
  );
}
