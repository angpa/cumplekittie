"use client";

import { useState, useRef, useEffect } from "react";
import { useMusicReactive, TrackMode } from "@/hooks/useMusicReactive";
import { submitRSVP } from "./actions";

type StudioLighting = "fluorescent" | "darkroom";

const TV_CHANNELS = [
  {
    src: "/images/boyharsher/01-jvc-sunset.jpg",
    alt: "Paisaje nocturno en monitor CRT",
  },
  {
    src: "/images/boyharsher/09-jvc-angel-eyes.jpg",
    alt: "Mirada con brillo plateado en monitor CRT",
  },
  {
    src: "/images/boyharsher/21-jvc-lips-closeup.jpg",
    alt: "Labios rojos en pantalla CRT",
  },
  {
    src: "/images/boyharsher/15-jvc-cord-bite.jpg",
    alt: "Escena nocturna en monitor CRT",
  },
  {
    src: "/images/boyharsher/22-jvc-silver-eyes.jpg",
    alt: "Primer plano en monitor CRT",
  },
  {
    src: "/images/boyharsher/20-jvc-august-eyes.jpg",
    alt: "Señal analógica en monitor CRT",
  },
];

const PARTY_MOOD_IMAGES = [
  {
    src: "/images/boyharsher/03-latex-studio-wide.jpg",
    alt: "Estética de fiesta en estudio fluorescente con trajes de látex",
  },
  {
    src: "/images/boyharsher/16-latex-wink-point.jpg",
    alt: "Actitud de pista en látex negro",
  },
  {
    src: "/images/boyharsher/19-latex-solo-whip.jpg",
    alt: "Look de látex negro y guantes largos",
  },
  {
    src: "/images/boyharsher/12-angel-sunset.jpg",
    alt: "Retrato con luz de atardecer coral",
  },
  {
    src: "/images/boyharsher/13-stiletto-palm.jpg",
    alt: "Detalle de taco stiletto en el piso del estudio",
  },
  {
    src: "/images/boyharsher/05-latex-close-group.jpg",
    alt: "Grupo en látex negro frente a persianas",
  },
  {
    src: "/images/boyharsher/14-latex-boots-foreground.jpg",
    alt: "Botas altas de látex en movimiento",
  },
  {
    src: "/images/boyharsher/17-dolly-cart-studio.jpg",
    alt: "Escena lúdica en el salón",
  },
];

const MOOD_STRIP_IMAGES = [
  {
    src: "/images/boyharsher/08-latex-duo-bolo.jpg",
    alt: "Look látex y delineado gráfico",
  },
  {
    src: "/images/boyharsher/18-latex-amber-harness.jpg",
    alt: "Texturas de látex negro y ámbar",
  },
  {
    src: "/images/boyharsher/10-latex-choreo-arms.jpg",
    alt: "Baile grupal bajo luces fluorescentes",
  },
  {
    src: "/images/boyharsher/02-angel-lace.jpg",
    alt: "Encaje blanco y cinta negra",
  },
  {
    src: "/images/boyharsher/07-latex-profile-windows.jpg",
    alt: "Siluetas en látex frente a ventanales",
  },
  {
    src: "/images/boyharsher/11-latex-diagonal.jpg",
    alt: "Movimiento en pista",
  },
  {
    src: "/images/boyharsher/23-latex-choreo-back.jpg",
    alt: "Contraluz en la pista",
  },
];

const AUDIO_TRACKS: {
  id: TrackMode;
  code: string;
  title: string;
  duration: string;
  desc: string;
}[] = [
  {
    id: "jeans",
    code: "01",
    title: "Boy Harsher — Jeans",
    duration: "03:36",
    desc: "Tema principal de la noche",
  },
  {
    id: "classic",
    code: "02",
    title: "Depeche Mode — But Not Tonight",
    duration: "04:15",
    desc: "Clásico infaltable de la pista",
  },
  {
    id: "synth",
    code: "03",
    title: "Coldwave Synth (126 BPM)",
    duration: "LIVE",
    desc: "Sintetizador en vivo para jugar en la web",
  },
];

const PARTY_HIGHLIGHTS = [
  {
    tag: "01",
    title: "Comida Vegana",
    detail: "Cosas ricas plant-based para picar y recargar energía toda la noche.",
  },
  {
    tag: "02",
    title: "Traé lo que Quieras Tomar",
    detail: "Vino, birra, gin o tu trago favorito para brindar con Anabella.",
  },
  {
    tag: "03",
    title: "Música Toda la Noche",
    detail: "Boy Harsher, Cold Wave, Dark Wave, 70s/80s/90s, Depeche Mode & And One.",
  },
  {
    tag: "04",
    title: "Proyector & Visuales",
    detail: "Proyecciones hipnóticas y clima CRT iluminando el salón.",
  },
  {
    tag: "05",
    title: "Caño Habilitado",
    detail: "Pista abierta para quien quiera subir a bailar y brillar.",
  },
  {
    tag: "06",
    title: "Shibari Estético",
    detail: "Cuerdas disponibles para nudos artísticos en un espacio cuidado.",
  },
  {
    tag: "07",
    title: "5 Michis Anfitriones",
    detail: "🐈 🐈‍⬛ 🐱 🐈‍⬛ 😺 acompañando el festejo por toda la casa.",
  },
  {
    tag: "08",
    title: "Dress Mood (opcional)",
    detail: "Látex, total black, denim o el outfit con el que te sientas increíble.",
  },
];

const EQ_COUNT = 16;

export default function CumpleAnabella2026() {
  const [entered, setEntered] = useState(false);
  const [divingIntoTv, setDivingIntoTv] = useState(false);
  const [lighting, setLighting] = useState<StudioLighting>("fluorescent");
  const [tvIdx, setTvIdx] = useState(0);
  const [moodIdx, setMoodIdx] = useState(0);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const eqRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const {
    isPlaying,
    trackMode,
    kickEnabled,
    arpEnabled,
    setKickEnabled,
    setArpEnabled,
    startDefaultTrack,
    togglePlayback,
    switchTrack,
  } = useMusicReactive();

  // RSVP State
  const [nombre, setNombre] = useState("");
  const [cancion, setCancion] = useState("");
  const [bebida, setBebida] = useState("");
  const [nombreTouched, setNombreTouched] = useState(false);
  const [nombreError, setNombreError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [passCode, setPassCode] = useState("");
  const [loading, setLoading] = useState(false);

  const nombreInputRef = useRef<HTMLInputElement>(null);

  // Live EQ visualizer driven by Web Audio AnalyserNode
  useEffect(() => {
    window.__onMusicFrame = (data) => {
      eqRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const base = i < 5 ? data.low : i < 11 ? data.mid : data.high;
        const jitter = ((i % 3) + 1) * 0.14;
        const pct = Math.min(100, Math.max(10, ((base * (0.7 + jitter)) / 170) * 100));
        bar.style.height = `${pct}%`;
      });
    };
    return () => {
      window.__onMusicFrame = undefined;
    };
  }, []);

  // Cycle the entry TV screen subtly
  useEffect(() => {
    if (entered) return;
    const id = window.setInterval(() => {
      setTvIdx((prev) => (prev + 1) % TV_CHANNELS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [entered]);

  // Cycle party mood photo gently when inside
  useEffect(() => {
    if (!entered) return;
    const id = window.setInterval(() => {
      setMoodIdx((prev) => (prev + 1) % PARTY_MOOD_IMAGES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [entered]);

  const enterParty = (withMusic: boolean) => {
    if (withMusic) {
      startDefaultTrack(audioRef.current);
    }
    setDivingIntoTv(true);
    window.setTimeout(() => {
      setEntered(true);
      setDivingIntoTv(false);
      window.scrollTo({ top: 0 });
    }, 520);
  };

  const validateNombre = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return "Ingresá tu nombre para quedar en la lista de Anabella.";
    if (trimmed.length < 2) return "Mínimo 2 caracteres.";
    return null;
  };

  const handleNombreBlur = () => {
    setNombreTouched(true);
    setNombreError(validateNombre(nombre));
  };

  const handleNombreChange = (val: string) => {
    setNombre(val);
    if (nombreError) setNombreError(null);
    if (serverError) setServerError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNombreTouched(true);
    const err = validateNombre(nombre);
    setNombreError(err);

    if (err) {
      nombreInputRef.current?.focus();
      return;
    }

    setLoading(true);
    setServerError(null);

    try {
      const formData = new FormData();
      formData.append("nombre", nombre.trim());
      if (cancion.trim()) formData.append("cancion", cancion.trim());
      if (bebida.trim()) formData.append("bebida", bebida.trim());

      const result = await submitRSVP(formData);
      if (result.success) {
        setPassCode(Math.random().toString(36).substring(2, 7).toUpperCase());
        setEnviado(true);

        fetch("https://formsubmit.co/ajax/pangarano@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            Nombre: nombre.trim(),
            TemaODeseo: cancion.trim() || "—",
            BrindisOLook: bebida.trim() || "—",
            Evento: "Cumple de Anabella 2026",
            _subject: "Confirmación Cumple de Anabella 2026 ✨",
            _cc: "fanabellaf@gmail.com",
            _template: "table",
            _captcha: "false",
          }),
        }).catch((mailErr) => console.error("Backup email error", mailErr));
      } else {
        setServerError(result.message);
      }
    } catch (error) {
      console.error("RSVP submit error", error);
      setServerError("Error de conexión. ¡Avisale a Anabella por WhatsApp!");
    } finally {
      setLoading(false);
    }
  };

  const currentTv = TV_CHANNELS[tvIdx];
  const currentMood = PARTY_MOOD_IMAGES[moodIdx];

  return (
    <div
      data-studio={lighting}
      className="relative min-h-[100dvh] bg-[var(--studio-bg)] text-[var(--studio-ink)] transition-colors duration-300 selection:bg-[var(--studio-cobalt)] selection:text-white"
    >
      {/* Subtle 16mm grain + Venetian blinds light pattern */}
      <div className="kodak-grain fixed inset-0 z-30" aria-hidden="true" />
      <div className="venetian-slats fixed inset-0 z-10" aria-hidden="true" />

      {/* Primary Audio Element (/audio/Jeans.mp3) */}
      <audio
        ref={audioRef}
        src="/audio/Jeans.mp3"
        loop
        muted
        playsInline
        crossOrigin="anonymous"
      />

      {/* ========================================================= */}
      {/* SCREEN 1: LA TELE JVC EN EL CUARTO CLÍNICO -> ENTRAR      */}
      {/* ========================================================= */}
      {!entered && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#cfd7d3] via-[#c3ccc7] to-[#aeb7b2] px-4 py-6 ${
            divingIntoTv ? "tv-dive-active" : ""
          }`}
        >
          {/* Olive vinyl tablecloth at the bottom of the room, echoing the JVC room */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[28vh] bg-gradient-to-b from-[#9aa067] via-[#848a54] to-[#686d3f] border-t-4 border-[#5a5e34]/40 shadow-[inset_0_20px_50px_rgba(0,0,0,0.22)]"
          />

          {/* Centered JVC Broadcast CRT TV */}
          <div className="relative z-10 max-w-xl w-full">
            <div className="bg-[#1b1c20] text-[#edf1ee] p-4 sm:p-6 rounded-sm border-4 border-[#0e0f12] shadow-[0_32px_70px_rgba(0,0,0,0.55)]">
              {/* Top JVC Label */}
              <div className="flex items-center justify-between mb-3">
                <span className="font-bh-mono text-xs font-bold tracking-[0.28em] text-white/60">
                  JVC
                </span>
                <span className="font-bh-mono text-[10px] tracking-[0.25em] text-[#d4d86a]">
                  20.12.2026 · CANAL ANABELLA
                </span>
              </div>

              {/* CRT Glass Screen with Live Signal + Enter Party CTA */}
              <div className="relative aspect-[4/3] bg-black border-[6px] border-[#0a0b0d] overflow-hidden flex flex-col justify-between">
                <img
                  src={currentTv.src}
                  alt={currentTv.alt}
                  fetchPriority="high"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/60"
                />
                <div className="crt-scanlines absolute inset-0" aria-hidden="true" />

                {/* Top Screen HUD */}
                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between font-bh-mono text-[11px] text-[#d4d86a]">
                  <span>● LIVE // BS.AS.</span>
                  <span>--:--:--</span>
                </div>

                {/* Center Invitation Signal inside the TV */}
                <div className="relative z-10 px-5 text-center my-auto">
                  <p className="font-bh-serif text-xl sm:text-2xl text-[#6e9ce6] leading-none tracking-tight">
                    CUMPLE DE
                  </p>
                  <h1 className="font-bh-sans text-5xl sm:text-7xl text-[#4b7fd1] leading-[0.86] drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)] mt-1">
                    ANABELLA
                  </h1>
                  <p className="font-bh-mono text-[11px] sm:text-xs uppercase tracking-[0.26em] text-white/90 mt-2">
                    KITTIE 2026 · 20 DE DICIEMBRE · 22:30 HS
                  </p>
                </div>

                {/* Bottom Action inside TV */}
                <div className="relative z-10 p-4 sm:p-5 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => enterParty(true)}
                    className="latex-gloss w-full sm:w-auto px-7 py-3.5 text-white font-bh-mono text-xs uppercase tracking-[0.22em] border border-[#4b7fd1] cursor-pointer"
                  >
                    ▶ Sintonizar y Entrar a la Fiesta
                  </button>
                  <button
                    type="button"
                    onClick={() => enterParty(false)}
                    className="font-bh-mono text-[10px] uppercase tracking-[0.2em] text-white/75 hover:text-[#d4d86a] transition-colors py-1 cursor-pointer"
                  >
                    Entrar sin sonido
                  </button>
                </div>
              </div>

              {/* Monitor Bottom Physical Controls */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2" aria-hidden="true">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-4 h-3 bg-[#101114] border border-white/15 rounded-[1px]"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTvIdx((i) => (i + 1) % TV_CHANNELS.length)}
                    className="font-bh-mono text-[10px] px-2.5 py-1 bg-[#101114] border border-white/20 text-white/75 hover:text-white cursor-pointer"
                  >
                    CH +
                  </button>
                  <span className="inline-flex items-center gap-1.5 font-bh-mono text-[10px] text-[#3ed660]">
                    <span className="w-2 h-2 rounded-full bg-[#3ed660]" />
                    POWER
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SCREEN 2: ADENTRO DE LA FIESTA DE ANABELLA                */}
      {/* ========================================================= */}
      {entered && (
        <div className="party-reveal">
          {/* Overhead Fluorescent Lighting Bar */}
          <div className="w-full h-2 fluorescent-tube relative z-40" aria-hidden="true" />

          <header className="sticky top-0 z-40 border-b-2 border-[var(--studio-ink)] bg-[var(--studio-bg)]/94 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <a href="#fiesta-inicio" className="flex items-baseline gap-2 group">
                <span className="font-bh-serif text-lg sm:text-xl text-[var(--studio-cobalt)] leading-none">
                  ANABELLA
                </span>
                <span className="font-bh-sans text-2xl sm:text-3xl leading-none text-[var(--studio-ink)] group-hover:text-[var(--studio-cobalt)] transition-colors">
                  2026
                </span>
              </a>

              <nav
                aria-label="Secciones de la fiesta"
                className="hidden lg:flex items-center gap-6 font-bh-mono text-xs uppercase tracking-widest"
              >
                <a href="#fiesta-inicio" className="hover:text-[var(--studio-cobalt)]">
                  La Fiesta
                </a>
                <a href="#que-hay" className="hover:text-[var(--studio-cobalt)]">
                  Qué Hay
                </a>
                <a href="#musica" className="hover:text-[var(--studio-cobalt)]">
                  Música
                </a>
                <a
                  href="#rsvp"
                  className="text-[var(--studio-crimson)] font-bold underline underline-offset-4"
                >
                  Confirmar
                </a>
              </nav>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Clima de luces"
                  className="flex border border-[var(--studio-border)] bg-[var(--studio-surface)] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setLighting("fluorescent")}
                    aria-pressed={lighting === "fluorescent"}
                    className={`px-2.5 py-1 font-bh-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                      lighting === "fluorescent"
                        ? "bg-[var(--studio-ink)] text-[var(--studio-bg)] font-bold"
                        : "text-[var(--studio-muted)]"
                    }`}
                  >
                    Estudio
                  </button>
                  <button
                    type="button"
                    onClick={() => setLighting("darkroom")}
                    aria-pressed={lighting === "darkroom"}
                    className={`px-2.5 py-1 font-bh-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                      lighting === "darkroom"
                        ? "bg-[var(--studio-cobalt)] text-white font-bold"
                        : "text-[var(--studio-muted)]"
                    }`}
                  >
                    Noche
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => togglePlayback(audioRef.current)}
                  aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
                  className="min-h-[36px] px-3 py-1 border border-[var(--studio-ink)] bg-[var(--studio-surface)] font-bh-mono text-[11px] uppercase tracking-wider hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors cursor-pointer"
                >
                  {isPlaying ? "❚❚ PAUSA" : "▶ JEANS"}
                </button>
              </div>
            </div>
          </header>

          <main id="fiesta-inicio" className="relative z-20">
            {/* ===================================================== */}
            {/* HERO: INVITACIÓN EXCLUSIVA AL CUMPLE DE ANABELLA      */}
            {/* ===================================================== */}
            <section
              aria-labelledby="party-hero-title"
              className="border-b-2 border-[var(--studio-ink)]"
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left: Party Invitation Copy */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="flex flex-wrap items-center gap-3 font-bh-mono text-xs uppercase tracking-[0.24em]">
                    <span className="px-2.5 py-1 bg-[var(--studio-crimson)] text-white font-bold">
                      KITTIE EDITION 2026
                    </span>
                    <span className="text-[var(--studio-muted)]">
                      SOLO UNA NOCHE · BUENOS AIRES
                    </span>
                  </div>

                  <div>
                    <p className="font-bh-serif text-4xl sm:text-5xl text-[var(--studio-cobalt)] leading-none tracking-tight">
                      CUMPLE DE
                    </p>
                    <h1
                      id="party-hero-title"
                      className="font-bh-sans text-7xl sm:text-8xl xl:text-[6.5rem] leading-[0.84] text-[var(--studio-cobalt)] mt-1"
                    >
                      ANABELLA
                    </h1>
                  </div>

                  <p className="font-bh-grotesque text-base sm:text-lg leading-relaxed max-w-xl">
                    Saliste de la tele y ya estás adentro de{" "}
                    <strong className="text-[var(--studio-crimson)]">
                      la fiesta de Anabella
                    </strong>
                    . Luces frías, brillo de látex, cold wave sonando fuerte,
                    proyector encendido, trago en mano y{" "}
                    <strong>5 michis</strong> acompañando hasta el amanecer.
                  </p>

                  {/* Date & Venue */}
                  <div className="grid sm:grid-cols-2 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)]">
                    <div className="p-4 border-b-2 sm:border-b-0 sm:border-r-2 border-[var(--studio-ink)]">
                      <p className="font-bh-mono text-[10px] uppercase tracking-[0.25em] text-[var(--studio-muted)]">
                        CUÁNDO
                      </p>
                      <p className="font-bh-grotesque font-extrabold text-lg mt-1">
                        20 de Diciembre · 22:30 hs
                      </p>
                    </div>
                    <div className="p-4">
                      <p className="font-bh-mono text-[10px] uppercase tracking-[0.25em] text-[var(--studio-muted)]">
                        DÓNDE
                      </p>
                      <a
                        href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bh-grotesque font-extrabold text-lg text-[var(--studio-cobalt)] hover:underline underline-offset-4 mt-1 inline-block"
                      >
                        Av. Santa Fe 2982, 5° I ↗
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href="#rsvp"
                      className="latex-gloss inline-flex items-center justify-center min-h-[50px] px-8 py-3.5 text-white font-bh-mono text-xs uppercase tracking-[0.24em] border border-black"
                    >
                      Confirmar Asistencia ↓
                    </a>
                    <button
                      type="button"
                      onClick={() => togglePlayback(audioRef.current)}
                      className="inline-flex items-center justify-center min-h-[50px] px-6 py-3.5 bg-[var(--studio-surface)] text-[var(--studio-ink)] border-2 border-[var(--studio-ink)] font-bh-mono text-xs uppercase tracking-[0.2em] hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors cursor-pointer"
                    >
                      {isPlaying ? "❚❚ Pausar Música" : "▶ Play Boy Harsher — Jeans"}
                    </button>
                  </div>
                </div>

                {/* Right: Party Visual Mood Stage (No video portfolio captions) */}
                <div className="lg:col-span-6">
                  <div className="border-2 border-[var(--studio-ink)] bg-[#08090b] p-2 shadow-[12px_12px_0px_var(--studio-cobalt)]">
                    <div className="relative aspect-[4/3] overflow-hidden bg-black">
                      <img
                        src={currentMood.src}
                        alt={currentMood.alt}
                        fetchPriority="high"
                        className="w-full h-full object-cover transition-opacity duration-500"
                      />
                    </div>
                    <div className="pt-2.5 px-2 pb-1 flex items-center justify-between text-white font-bh-mono text-[11px]">
                      <span>PISTA // ANABELLA 2026</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setMoodIdx(
                              (i) =>
                                (i - 1 + PARTY_MOOD_IMAGES.length) %
                                PARTY_MOOD_IMAGES.length
                            )
                          }
                          aria-label="Imagen anterior"
                          className="px-2 py-0.5 border border-white/25 hover:border-white cursor-pointer"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMoodIdx((i) => (i + 1) % PARTY_MOOD_IMAGES.length)
                          }
                          aria-label="Imagen siguiente"
                          className="px-2 py-0.5 border border-white/25 hover:border-white cursor-pointer"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ===================================================== */}
            {/* PARTY MARQUEE RIBBON                                  */}
            {/* ===================================================== */}
            <div className="border-b-2 border-[var(--studio-ink)] bg-[#08090b] text-[#edf1ee] py-2.5 overflow-hidden relative flex items-center">
              <div
                className={`studio-marquee flex whitespace-nowrap font-bh-mono text-xs uppercase tracking-[0.28em] ${
                  marqueePaused ? "studio-marquee-paused" : ""
                }`}
              >
                <span className="px-6">
                  {"★ CUMPLE DE ANABELLA 2026 ★ 20 DE DICIEMBRE 22:30 HS ★ AV. SANTA FE 2982 PISO 5 I ★ BOY HARSHER · COLD WAVE · 70S/80S/90S · DEPECHE MODE ★ 5 MICHIS ★"}
                </span>
                <span className="px-6" aria-hidden="true">
                  {"★ CUMPLE DE ANABELLA 2026 ★ 20 DE DICIEMBRE 22:30 HS ★ AV. SANTA FE 2982 PISO 5 I ★ BOY HARSHER · COLD WAVE · 70S/80S/90S · DEPECHE MODE ★ 5 MICHIS ★"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                aria-label={marqueePaused ? "Reanudar cinta" : "Pausar cinta"}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-[#18191d] text-white font-bh-mono text-[10px] border border-white/25 cursor-pointer"
              >
                {marqueePaused ? "▶" : "❚❚"}
              </button>
            </div>

            {/* ===================================================== */}
            {/* SECCIÓN 2: QUÉ VA A HABER EN LA FIESTA + AMBIENT STRIP */}
            {/* ===================================================== */}
            <section
              id="que-hay"
              aria-labelledby="que-hay-heading"
              className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 border-b-2 border-[var(--studio-ink)]"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[var(--studio-crimson)] mb-2">
                    CUMPLE DE ANABELLA · 20.12.2026
                  </p>
                  <h2
                    id="que-hay-heading"
                    className="font-bh-sans text-5xl sm:text-6xl leading-none"
                  >
                    QUÉ VA A HABER EN LA FIESTA
                  </h2>
                </div>
                <a
                  href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bh-mono text-xs uppercase tracking-widest px-4 py-2.5 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)] hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors"
                >
                  VER EN GOOGLE MAPS ↗
                </a>
              </div>

              {/* Clean Party Highlights Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)] mb-10">
                {PARTY_HIGHLIGHTS.map((item, idx) => (
                  <article
                    key={item.tag}
                    className={`p-6 border-b-2 md:border-r-2 border-[var(--studio-ink)] ${
                      idx >= 4 ? "lg:border-b-0" : ""
                    }`}
                  >
                    <p className="font-bh-mono text-xs text-[var(--studio-crimson)] font-bold mb-2">
                      {item.tag}
                    </p>
                    <h3 className="font-bh-grotesque font-extrabold text-lg mb-2">
                      {item.title}
                    </h3>
                    <p className="font-bh-grotesque text-sm text-[var(--studio-muted)] leading-relaxed">
                      {item.detail}
                    </p>
                  </article>
                ))}
              </div>

              {/* Pure Aesthetic Mood Strip (no captions / no portfolio vibe) */}
              <div
                aria-label="Estética visual de la fiesta"
                className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
              >
                {MOOD_STRIP_IMAGES.map((img) => (
                  <div
                    key={img.src}
                    className="border border-[var(--studio-ink)] bg-black overflow-hidden aspect-[4/5]"
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ===================================================== */}
            {/* SECCIÓN 3: LA MÚSICA DE LA FIESTA                     */}
            {/* ===================================================== */}
            <section
              id="musica"
              aria-labelledby="musica-heading"
              className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 border-b-2 border-[var(--studio-ink)]"
            >
              <div className="grid lg:grid-cols-12 gap-10 items-center">
                {/* Left: Clean Atmospheric Aesthetic Visuals */}
                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="col-span-2 border-2 border-[var(--studio-ink)] bg-black overflow-hidden">
                    <img
                      src="/images/boyharsher/04-band-blinds-guitar.jpg"
                      alt="Atmósfera de sonido cold wave"
                      loading="lazy"
                      className="w-full aspect-[16/9] object-cover"
                    />
                  </div>
                  <div className="border-2 border-[var(--studio-ink)] bg-black overflow-hidden">
                    <img
                      src="/images/boyharsher/06-jae-denim-closeup.jpg"
                      alt="Estética nocturna denim"
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                  <div className="border-2 border-[var(--studio-ink)] bg-black overflow-hidden">
                    <img
                      src="/images/boyharsher/24-band-blinds-singing.jpg"
                      alt="Visual de clima musical"
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>

                {/* Right: Party Audio Deck */}
                <div className="lg:col-span-6 bg-[var(--studio-surface)] border-2 border-[var(--studio-ink)] p-6 sm:p-8 shadow-[10px_10px_0px_var(--studio-ink)]">
                  <div className="flex items-center justify-between border-b-2 border-[var(--studio-ink)] pb-4 mb-6">
                    <div>
                      <p className="font-bh-mono text-xs uppercase tracking-[0.25em] text-[var(--studio-crimson)]">
                        SOUNDTRACK // ANABELLA 2026
                      </p>
                      <h2
                        id="musica-heading"
                        className="font-bh-sans text-4xl sm:text-5xl leading-none mt-1"
                      >
                        MÚSICA EN VIVO
                      </h2>
                    </div>
                    <img
                      src="/images/boyharsher/25-title-card-jeans.png"
                      alt="Estética tipográfica azul cobalto"
                      loading="lazy"
                      className="w-20 h-14 object-cover border border-black shrink-0"
                    />
                  </div>

                  {/* 16-Band Equalizer */}
                  <div
                    aria-hidden="true"
                    className="h-14 bg-[#08090b] border border-black p-2 flex items-end gap-1 mb-5"
                  >
                    {Array.from({ length: EQ_COUNT }).map((_, i) => (
                      <span
                        key={i}
                        ref={(el) => {
                          eqRefs.current[i] = el;
                        }}
                        style={{ height: "14%" }}
                        className={`flex-1 transition-all duration-75 ${
                          i % 4 === 0 ? "bg-[#b81623]" : "bg-[#3f6eb8]"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Track Selector */}
                  <div
                    className="space-y-2.5 mb-6"
                    role="group"
                    aria-label="Seleccionar canción"
                  >
                    {AUDIO_TRACKS.map((trk) => {
                      const selected = trackMode === trk.id;
                      return (
                        <button
                          key={trk.id}
                          type="button"
                          onClick={() => switchTrack(trk.id, audioRef.current)}
                          aria-pressed={selected}
                          className={`w-full text-left p-3.5 border-2 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            selected
                              ? "border-[var(--studio-cobalt)] bg-[var(--studio-cobalt)] text-white"
                              : "border-[var(--studio-border)] bg-[var(--studio-bg)] hover:border-[var(--studio-ink)]"
                          }`}
                        >
                          <div>
                            <p className="font-bh-mono text-xs font-bold">
                              {`${trk.code} · ${trk.title}`}
                            </p>
                            <p
                              className={`font-bh-grotesque text-xs mt-0.5 ${
                                selected ? "text-white/85" : "text-[var(--studio-muted)]"
                              }`}
                            >
                              {trk.desc}
                            </p>
                          </div>
                          <span className="font-bh-mono text-xs shrink-0">
                            {selected && isPlaying ? "● SONANDO" : trk.duration}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Synth Stems for Track 03 */}
                  <div className="border-t border-[var(--studio-border)] pt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-bh-mono text-[11px] uppercase tracking-wider text-[var(--studio-muted)]">
                      CAPAS SYNTH (PISTA 03):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setKickEnabled((k) => !k);
                          if (trackMode !== "synth") {
                            switchTrack("synth", audioRef.current);
                          }
                        }}
                        aria-pressed={kickEnabled}
                        className={`px-3 py-1.5 font-bh-mono text-xs border cursor-pointer ${
                          kickEnabled
                            ? "bg-[#b81623] text-white border-black"
                            : "bg-[var(--studio-bg)] border-[var(--studio-border)] text-[var(--studio-muted)]"
                        }`}
                      >
                        {kickEnabled ? "DRUMS: ON" : "DRUMS: OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setArpEnabled((a) => !a);
                          if (trackMode !== "synth") {
                            switchTrack("synth", audioRef.current);
                          }
                        }}
                        aria-pressed={arpEnabled}
                        className={`px-3 py-1.5 font-bh-mono text-xs border cursor-pointer ${
                          arpEnabled
                            ? "bg-[#3f6eb8] text-white border-black"
                            : "bg-[var(--studio-bg)] border-[var(--studio-border)] text-[var(--studio-muted)]"
                        }`}
                      >
                        {arpEnabled ? "ARP: ON" : "ARP: OFF"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ===================================================== */}
            {/* SECCIÓN 4: RSVP — SUMATE A LA LISTA DE ANABELLA       */}
            {/* ===================================================== */}
            <section
              id="rsvp"
              aria-labelledby="rsvp-heading"
              className="max-w-3xl mx-auto px-5 sm:px-8 py-16 md:py-24"
            >
              <div className="border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)] p-6 sm:p-10 shadow-[12px_12px_0px_var(--studio-cobalt)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--studio-ink)] pb-5 mb-8">
                  <div>
                    <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[var(--studio-crimson)] mb-1">
                      LISTA DE INVITADXS · 20.12.2026
                    </p>
                    <h2
                      id="rsvp-heading"
                      className="font-bh-sans text-4xl sm:text-5xl leading-none"
                    >
                      CONFIRMAR ASISTENCIA
                    </h2>
                  </div>
                  <span className="font-bh-mono text-xs px-3 py-1 bg-[#08090b] text-[#3ed660] border border-black">
                    ● ABIERTA
                  </span>
                </div>

                {enviado ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="latex-gloss text-white p-8 border-2 border-[#3f6eb8] text-center space-y-3"
                  >
                    <p className="font-bh-mono text-xs uppercase tracking-[0.3em] text-[#3ed660]">
                      INVITACIÓN CONFIRMADA
                    </p>
                    <h3 className="font-bh-sans text-5xl text-[#3f6eb8]">
                      ¡NOS VEMOS, {nombre.trim()}!
                    </h3>
                    <p className="font-bh-mono text-xs text-white/80">
                      CUMPLE DE ANABELLA · 20 DIC 2026 · 22:30 HS · AV. SANTA FE 2982, 5° I
                    </p>
                    <p className="font-bh-mono text-xs text-[#d4d86a] pt-2">
                      PASE Nº: ANABELLA-2026-{passCode}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    aria-labelledby="rsvp-heading"
                    noValidate
                    className="space-y-5"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="nombre-invitado"
                        className="font-bh-mono text-xs uppercase tracking-wider font-bold"
                      >
                        Tu nombre <span className="text-[var(--studio-crimson)]">*</span>
                      </label>
                      <input
                        ref={nombreInputRef}
                        id="nombre-invitado"
                        name="nombre"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Ingresá tu nombre..."
                        value={nombre}
                        onChange={(e) => handleNombreChange(e.target.value)}
                        onBlur={handleNombreBlur}
                        aria-invalid={Boolean(nombreTouched && nombreError)}
                        aria-describedby={nombreError ? "nombre-error" : undefined}
                        className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--studio-bg)] border-2 border-[var(--studio-ink)] text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-cobalt)]"
                      />
                      {nombreTouched && nombreError && (
                        <p
                          id="nombre-error"
                          role="alert"
                          className="font-bh-mono text-xs text-[var(--studio-crimson)] font-bold"
                        >
                          {nombreError}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="cancion-pedido"
                        className="font-bh-mono text-xs uppercase tracking-wider font-bold"
                      >
                        Un tema o deseo para Anabella (opcional)
                      </label>
                      <input
                        id="cancion-pedido"
                        name="cancion"
                        type="text"
                        enterKeyHint="next"
                        maxLength={140}
                        placeholder="Ej. Boy Harsher - Jeans, Depeche Mode..."
                        value={cancion}
                        onChange={(e) => setCancion(e.target.value)}
                        className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--studio-bg)] border-2 border-[var(--studio-ink)] text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-cobalt)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="bebida-look"
                        className="font-bh-mono text-xs uppercase tracking-wider font-bold"
                      >
                        ¿Qué vas a tomar o qué look traés? (opcional)
                      </label>
                      <input
                        id="bebida-look"
                        name="bebida"
                        type="text"
                        enterKeyHint="done"
                        maxLength={140}
                        placeholder="Ej. Gin tonic, vino tinto, look látex..."
                        value={bebida}
                        onChange={(e) => setBebida(e.target.value)}
                        className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--studio-bg)] border-2 border-[var(--studio-ink)] text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-cobalt)]"
                      />
                    </div>

                    {serverError && (
                      <div
                        role="alert"
                        aria-live="polite"
                        className="p-3 border-2 border-[var(--studio-crimson)] bg-[var(--studio-crimson)]/10 font-bh-mono text-xs text-center font-bold"
                      >
                        {serverError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="latex-gloss w-full min-h-[54px] px-8 py-4 text-white font-bh-mono text-xs uppercase tracking-[0.26em] border border-black disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loading ? "CONFIRMANDO..." : "CONFIRMAR ASISTENCIA →"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          </main>

          <footer className="border-t-2 border-[var(--studio-ink)] bg-[#08090b] text-[#939da3] py-8 px-6 text-center font-bh-mono text-[11px] uppercase tracking-[0.26em]">
            <p>
              {"CUMPLE DE ANABELLA 2026 // KITTIE EDITION // AV. SANTA FE 2982 // 5 MICHIS"}
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}
