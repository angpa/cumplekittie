"use client";

import { useState, useRef, useEffect } from "react";
import { useMusicReactive, TrackMode } from "@/hooks/useMusicReactive";
import { submitRSVP } from "./actions";

type StudioLighting = "fluorescent" | "darkroom";

interface CrtChannel {
  ch: string;
  label: string;
  timecode: string;
  src: string;
  alt: string;
}

interface ReelFrame {
  id: string;
  roll: string;
  title: string;
  note: string;
  src: string;
  alt: string;
}

const CRT_CHANNELS: CrtChannel[] = [
  {
    ch: "CH 01",
    label: "SUNSET // --:--:--",
    timecode: "00:00:12:04",
    src: "/images/boyharsher/01-jvc-sunset.jpg",
    alt: "Monitor JVC CRT mostrando un paisaje crepuscular con código de tiempo",
  },
  {
    ch: "CH 02",
    label: "7TH GIRL // LIDS",
    timecode: "00:01:08:19",
    src: "/images/boyharsher/09-jvc-angel-eyes.jpg",
    alt: "Primer plano de ojos con sombra plateada en monitor JVC CRT",
  },
  {
    ch: "CH 03",
    label: "CORD // RED GLOVE",
    timecode: "00:01:54:02",
    src: "/images/boyharsher/15-jvc-cord-bite.jpg",
    alt: "Chica con trenzas mordiendo un cable negro con guante rojo en monitor JVC",
  },
  {
    ch: "CH 04",
    label: "AUGUSTUS // BLIND",
    timecode: "00:02:17:11",
    src: "/images/boyharsher/20-jvc-august-eyes.jpg",
    alt: "Augustus Muller cubriendo sus ojos en monitor JVC CRT",
  },
  {
    ch: "CH 05",
    label: "CRIMSON // LIPS",
    timecode: "00:02:49:23",
    src: "/images/boyharsher/21-jvc-lips-closeup.jpg",
    alt: "Primer plano de labios carmesí dentro del monitor JVC",
  },
  {
    ch: "CH 06",
    label: "SILVER // GAZE",
    timecode: "00:03:21:07",
    src: "/images/boyharsher/22-jvc-silver-eyes.jpg",
    alt: "Ojos con brillo plateado mirando a cámara en monitor JVC CRT",
  },
];

const REEL_FRAMES: ReelFrame[] = [
  {
    id: "03",
    roll: "KODAK 01A",
    title: "FLUORESCENT STUDIO // 6 DANCERS",
    note: "Coreografía de Tenaya Kelleher · Estilismo látex por Kirsten Chen",
    src: "/images/boyharsher/03-latex-studio-wide.jpg",
    alt: "Seis bailarinas en trajes de látex negro brillante bajo tubos fluorescentes",
  },
  {
    id: "16",
    roll: "KODAK 02B",
    title: "THE WINK // DIRECT ADDRESS",
    note: "Delineado gráfico, labial rojo y guantes largos de látex negro",
    src: "/images/boyharsher/16-latex-wink-point.jpg",
    alt: "Bailarina en látex negro guiñando un ojo y señalando a cámara",
  },
  {
    id: "13",
    roll: "KODAK 03C",
    title: "STILETTO ON PALM",
    note: "Taco aguja negro presionando sobre palma abierta en linóleo clínico",
    src: "/images/boyharsher/13-stiletto-palm.jpg",
    alt: "Tacón stiletto negro apoyado sobre la palma de una mano en el suelo",
  },
  {
    id: "05",
    roll: "KODAK 04A",
    title: "VENETIAN BLINDS // GROUP FORMATION",
    note: "Tensión en estudio con cadenas, sombrerito mini y brillo especular",
    src: "/images/boyharsher/05-latex-close-group.jpg",
    alt: "Grupo de bailarinas en trajes de látex frente a persianas venecianas",
  },
  {
    id: "08",
    roll: "KODAK 05B",
    title: "HORSE BOLO & STUDDED HOOD",
    note: "Cierres metálicos, capucha con tachas y mirada fría al horizonte",
    src: "/images/boyharsher/08-latex-duo-bolo.jpg",
    alt: "Dos bailarinas en látex negro con capucha con tachas y cierre metálico",
  },
  {
    id: "19",
    roll: "KODAK 06A",
    title: "KEYHOLE LATEX // WHIP",
    note: "Silueta frontal escote gota, látigo negro y botas bucaneras",
    src: "/images/boyharsher/19-latex-solo-whip.jpg",
    alt: "Bailarina en body de látex negro sosteniendo un látigo",
  },
  {
    id: "17",
    roll: "KODAK 07C",
    title: "STUDIO DOLLY CART // 7TH GIRL",
    note: "Látex translúcido ámbar y botas texanas sobre carrito de madera",
    src: "/images/boyharsher/17-dolly-cart-studio.jpg",
    alt: "Dos bailarinas en látex empujando a la chica de látex ámbar en un carrito",
  },
  {
    id: "18",
    roll: "KODAK 08A",
    title: "HARNESS & AMBER LATEX",
    note: "Contraste entre arnés de cuero negro y látex amarillo translúcido",
    src: "/images/boyharsher/18-latex-amber-harness.jpg",
    alt: "Chica de pelo rosa en látex ámbar rodeada de bailarinas con arnés negro",
  },
  {
    id: "07",
    roll: "KODAK 09B",
    title: "WINDOWS // SIDE PROFILE",
    note: "Sincronía en perfil contra ventanales industriales de persianas",
    src: "/images/boyharsher/07-latex-profile-windows.jpg",
    alt: "Perfil lateral de bailarinas en látex bailando frente a ventanales",
  },
  {
    id: "10",
    roll: "KODAK 10A",
    title: "SYNCHRONIZED ARMS // WIDE",
    note: "Brazos en alto bajo seis luminarias fluorescentes blancas",
    src: "/images/boyharsher/10-latex-choreo-arms.jpg",
    alt: "Plano general de seis bailarinas en látex con los brazos en alto",
  },
  {
    id: "11",
    roll: "KODAK 11C",
    title: "DIAGONAL LINEUP // MOTION",
    note: "Desplazamiento diagonal en el estudio de linóleo gris",
    src: "/images/boyharsher/11-latex-diagonal.jpg",
    alt: "Formación diagonal de seis bailarinas en trajes de látex negro",
  },
  {
    id: "14",
    roll: "KODAK 12B",
    title: "THIGH-HIGH BOOTS // FOREGROUND",
    note: "Primer plano en movimiento con botas altas de látex y arneses",
    src: "/images/boyharsher/14-latex-boots-foreground.jpg",
    alt: "Plano dinámico de bailarinas en botas altas y vestidos de látex",
  },
  {
    id: "23",
    roll: "KODAK 13A",
    title: "REAR FORMATION // ROOM TONE",
    note: "Contraluz en la sala blanca antes del corte de secuencia",
    src: "/images/boyharsher/23-latex-choreo-back.jpg",
    alt: "Bailarinas en látex vistas de espalda bajo tubos fluorescentes",
  },
  {
    id: "02",
    roll: "KODAK 14B",
    title: "THE 7TH GIRL // LACE COLLAR",
    note: "Ella (@lordxxella) en encaje blanco y cinta negra al cuello",
    src: "/images/boyharsher/02-angel-lace.jpg",
    alt: "Chica de pelo rosa con camisa de encaje blanco y cinta negra al cuello",
  },
  {
    id: "12",
    roll: "KODAK 15C",
    title: "SUNSET SILHOUETTE // ESCAPE",
    note: "Cielo coral-naranja detrás del encaje · 'Blue skies in her eyes'",
    src: "/images/boyharsher/12-angel-sunset.jpg",
    alt: "Retrato de chica de pelo rosa frente a un atardecer naranja y magenta",
  },
];

const AUDIO_TRACKS: {
  id: TrackMode;
  code: string;
  title: string;
  bpm: string;
  desc: string;
}[] = [
  {
    id: "jeans",
    code: "TRK 01",
    title: "BOY HARSHER — JEANS",
    bpm: "03:36",
    desc: "Tema oficial del video · Get Mean (2026)",
  },
  {
    id: "classic",
    code: "TRK 02",
    title: "BUT NOT TONIGHT — DEPECHE MODE",
    bpm: "04:15",
    desc: "Archivo clásico de Cumple Kittie",
  },
  {
    id: "synth",
    code: "TRK 03",
    title: "LIVE COLDWAVE SYNTH (126 BPM)",
    bpm: "LIVE",
    desc: "Secuenciador analógico interactivo en navegador",
  },
];

const CALL_SHEET_ITEMS = [
  {
    dept: "01 // CRAFT SERVICES",
    title: "Comida Vegana de Estudio",
    detail: "Mesa plant-based pensada para recargar energía entre sets.",
  },
  {
    dept: "02 // BAR / PROPS",
    title: "Traé lo que Quieras Tomar",
    detail: "Vino, birra, gin, tragos o gaseosas frías en la barra.",
  },
  {
    dept: "03 // SOUNDSTAGE",
    title: "Boy Harsher, Cold Wave & Retro",
    detail: "Dark wave, EBM, Dream Pop, 70s/80s/90s, Depeche Mode & And One.",
  },
  {
    dept: "04 // PROJECTION UNIT",
    title: "Proyector 16mm & Visuales CRT",
    detail: "Loops industriales, estrobos suaves y proyección en gran formato.",
  },
  {
    dept: "05 // CENTER STAGE",
    title: "Caño Habilitado en Pista",
    detail: "Listo para quien quiera subir a hacer su propia coreografía.",
  },
  {
    dept: "06 // RIGGING DEPT",
    title: "Shibari Estético (Espacio Cuidado)",
    detail: "Cuerdas disponibles para nudos artísticos con consentimiento y cuidado.",
  },
  {
    dept: "07 // CAST RESIDENTE",
    title: "5 Michis en Producción",
    detail: "🐈 🐈‍⬛ 🐱 🐈‍⬛ 😺 supervisando todo el set desde el sillón.",
  },
  {
    dept: "08 // WARDROBE",
    title: "Látex, Denim Crudo o Negro Total",
    detail: "Opcional: vení como más te guste brillar (látex, Hardeman denim, cuero o chill).",
  },
];

const EQ_COUNT = 16;

export default function BoyHarsherCumpleKittie2026() {
  const [entered, setEntered] = useState(false);
  const [lighting, setLighting] = useState<StudioLighting>("fluorescent");
  const [activeCrtIdx, setActiveCrtIdx] = useState(0);
  const [autoScanCrt, setAutoScanCrt] = useState(true);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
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
        const base =
          i < 5 ? data.low : i < 11 ? data.mid : data.high;
        const jitter = ((i % 3) + 1) * 0.14;
        const pct = Math.min(100, Math.max(10, (base * (0.7 + jitter) / 170) * 100));
        bar.style.height = `${pct}%`;
      });
    };
    return () => {
      window.__onMusicFrame = undefined;
    };
  }, []);

  // Auto-cycle JVC CRT channels when enabled
  useEffect(() => {
    if (!autoScanCrt) return;
    const id = window.setInterval(() => {
      setActiveCrtIdx((prev) => (prev + 1) % CRT_CHANNELS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoScanCrt]);

  const enterWithAudio = () => {
    setEntered(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    startDefaultTrack(audioRef.current);
  };

  const enterMuted = () => {
    setEntered(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateNombre = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return "Ingresá tu nombre para emitir tu Studio Pass.";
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
            TrackPedido: cancion.trim() || "—",
            LookOBebida: bebida.trim() || "—",
            Edicion: "Cumple Kittie 2026 · Boy Harsher Jeans Edition",
            _subject: "STUDIO PASS · Cumple Kittie 2026 (Boy Harsher)",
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
      setServerError("Error de conexión. ¡Avisanos por WhatsApp!");
    } finally {
      setLoading(false);
    }
  };

  const currentCrt = CRT_CHANNELS[activeCrtIdx];
  const currentReel = REEL_FRAMES[activeReelIdx];

  return (
    <div
      data-studio={lighting}
      className="relative min-h-[100dvh] bg-[var(--studio-bg)] text-[var(--studio-ink)] transition-colors duration-300 selection:bg-[var(--studio-cobalt)] selection:text-white"
    >
      {/* Subtle 16mm Kodak grain + Venetian blinds light pattern */}
      <div className="kodak-grain fixed inset-0 z-30" aria-hidden="true" />
      <div className="venetian-slats fixed inset-0 z-10" aria-hidden="true" />

      {/* Primary Audio Element (Default: /audio/Jeans.mp3) */}
      <audio
        ref={audioRef}
        src="/audio/Jeans.mp3"
        loop
        muted
        playsInline
        crossOrigin="anonymous"
      />

      {/* ========================================================= */}
      {/* ENTRY GATE: BLACK-BOX TITLE CARD + JVC MONITOR STANDBY    */}
      {/* ========================================================= */}
      {!entered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-5 overflow-y-auto">
          <div className="max-w-3xl w-full border border-[#3f6eb8]/60 bg-[#050507] text-[#edf1ee] p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center shadow-[0_0_80px_rgba(63,110,184,0.22)]">
            {/* Left: Cobalt-blue stacked Boy Harsher / Jeans Title Lockup */}
            <div className="md:col-span-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-3 font-bh-mono text-[11px] uppercase tracking-[0.24em] text-[#939da3]">
                <span>C.A.V.E. // NUDE CLUB</span>
                <span className="text-[#3ed660]">● REC</span>
              </div>

              <div className="py-2 select-none">
                <p className="font-bh-serif text-3xl sm:text-4xl leading-none text-[#3f6eb8] tracking-tight scale-y-125 origin-left">
                  CUMPLE KITTIE
                </p>
                <h1 className="font-bh-sans text-7xl sm:text-8xl leading-[0.84] text-[#3f6eb8] mt-1">
                  GET MEAN
                </h1>
                <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[#edf1ee]/80 mt-3">
                  20.12.2026 · 22:30 HS · BUENOS AIRES
                </p>
              </div>

              <p className="font-bh-mono text-xs text-[#939da3] leading-relaxed">
                Estudio clínico fluorescente, trajes de látex negro, monitores JVC
                CRT, coldwave 126 BPM y 5 michis en el hogar de Anabella &amp; Pablo.
              </p>

              <div className="flex flex-col gap-3 pt-1">
                <button
                  type="button"
                  onClick={enterWithAudio}
                  className="latex-gloss w-full min-h-[50px] px-6 py-3.5 text-white font-bh-mono text-xs uppercase tracking-[0.24em] border border-[#3f6eb8] cursor-pointer"
                >
                  ▶ POWER ON // PLAY BOY HARSHER - JEANS
                </button>
                <button
                  type="button"
                  onClick={enterMuted}
                  className="w-full min-h-[42px] font-bh-mono text-[11px] uppercase tracking-[0.2em] text-[#939da3] hover:text-[#3f6eb8] transition-colors cursor-pointer"
                >
                  Entrar en silencio
                </button>
              </div>
            </div>

            {/* Right: JVC Monitor Standby Preview */}
            <div className="md:col-span-6">
              <div className="bg-[#18191c] p-3.5 border border-white/15 shadow-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bh-mono text-[10px] font-bold tracking-[0.25em] text-white/60">
                    JVC TM-A130SU
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bh-mono text-[10px] text-[#3ed660]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3ed660]" />
                    IN-A
                  </span>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden bg-black border border-black">
                  <img
                    src="/images/boyharsher/01-jvc-sunset.jpg"
                    alt="Monitor JVC CRT en modo standby"
                    fetchPriority="high"
                    className="w-full h-full object-cover"
                  />
                  <div className="crt-scanlines absolute inset-0" aria-hidden="true" />
                </div>
                <div className="mt-2.5 flex items-center justify-between font-bh-mono text-[10px] text-[#d4d86a]">
                  <span>CH 00 // STANDBY</span>
                  <span>--:--:--</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* OVERHEAD FLUORESCENT LIGHTING BAR & STICKY STUDIO HEADER  */}
      {/* ========================================================= */}
      <div className="w-full h-2 fluorescent-tube relative z-40" aria-hidden="true" />

      <header className="sticky top-0 z-40 border-b-2 border-[var(--studio-ink)] bg-[var(--studio-bg)]/94 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <a
            href="#studio-top"
            className="flex items-baseline gap-2 group"
          >
            <span className="font-bh-serif text-lg sm:text-xl text-[var(--studio-cobalt)] leading-none">
              KITTIE
            </span>
            <span className="font-bh-sans text-2xl sm:text-3xl leading-none text-[var(--studio-ink)] group-hover:text-[var(--studio-cobalt)] transition-colors">
              2026
            </span>
          </a>

          <nav
            aria-label="Secciones del estudio"
            className="hidden lg:flex items-center gap-6 font-bh-mono text-xs uppercase tracking-widest"
          >
            <a href="#monitor" className="hover:text-[var(--studio-cobalt)]">
              01 // JVC CRT
            </a>
            <a href="#soundstage" className="hover:text-[var(--studio-cobalt)]">
              02 // Synth Deck
            </a>
            <a href="#choreography" className="hover:text-[var(--studio-cobalt)]">
              03 // Látex Reel
            </a>
            <a href="#callsheet" className="hover:text-[var(--studio-cobalt)]">
              04 // Call Sheet
            </a>
            <a
              href="#rsvp"
              className="text-[var(--studio-crimson)] font-bold underline underline-offset-4"
            >
              05 // Studio Pass
            </a>
          </nav>

          {/* Studio Light Switch + Audio Transport */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Iluminación del estudio"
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
                Fluorescent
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
                Darkroom
              </button>
            </div>

            <button
              type="button"
              onClick={() => togglePlayback(audioRef.current)}
              aria-label={isPlaying ? "Pausar audio" : "Reproducir audio"}
              className="min-h-[36px] px-3 py-1 border border-[var(--studio-ink)] bg-[var(--studio-surface)] font-bh-mono text-[11px] uppercase tracking-wider hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors cursor-pointer"
            >
              {isPlaying ? "❚❚ PAUSE" : "▶ JEANS"}
            </button>
          </div>
        </div>
      </header>

      <main id="studio-top" className="relative z-20">
        {/* ========================================================= */}
        {/* SECTION 1: CLINICAL STUDIO HERO + LIVE JVC CRT MONITOR    */}
        {/* ========================================================= */}
        <section
          id="monitor"
          aria-labelledby="studio-hero-title"
          className="border-b-2 border-[var(--studio-ink)]"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Cobalt-Blue Jeans / Boy Harsher Lockup + Party Intel */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3 font-bh-mono text-xs uppercase tracking-[0.24em]">
                <span className="px-2.5 py-1 bg-[var(--studio-crimson)] text-white font-bold">
                  LATEX &amp; COLDWAVE
                </span>
                <span className="text-[var(--studio-muted)]">
                  HOGAR DE ANABELLA &amp; PABLO // V.2026
                </span>
              </div>

              <div>
                <p className="font-bh-serif text-4xl sm:text-5xl text-[var(--studio-cobalt)] leading-none tracking-tight">
                  CUMPLE KITTIE
                </p>
                <h1
                  id="studio-hero-title"
                  className="font-bh-sans text-7xl sm:text-8xl xl:text-[6.5rem] leading-[0.84] text-[var(--studio-cobalt)] mt-1"
                >
                  JEANS 2026
                </h1>
              </div>

              <p className="font-bh-grotesque text-base sm:text-lg leading-relaxed max-w-xl">
                <em>&ldquo;Stayed up for you to come around.&rdquo;</em> Una
                noche de estética{" "}
                <strong className="text-[var(--studio-crimson)]">
                  Boy Harsher — Jeans
                </strong>
                : estudio fluorescente, trajes de látex negro brillante, visual
                en monitor JVC CRT, música 70s/80s/90s/EBM y{" "}
                <strong>5 michis</strong> supervisando el set.
              </p>

              {/* Coordinate Strip */}
              <div className="grid sm:grid-cols-2 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)]">
                <div className="p-4 border-b-2 sm:border-b-0 sm:border-r-2 border-[var(--studio-ink)]">
                  <p className="font-bh-mono text-[10px] uppercase tracking-[0.25em] text-[var(--studio-muted)]">
                    FECHA DE RODAJE
                  </p>
                  <p className="font-bh-grotesque font-extrabold text-lg mt-1">
                    20 DIC 2026 · 22:30 HS
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-bh-mono text-[10px] uppercase tracking-[0.25em] text-[var(--studio-muted)]">
                    ESTUDIO // PALERMO
                  </p>
                  <a
                    href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bh-grotesque font-extrabold text-lg text-[var(--studio-cobalt)] hover:underline underline-offset-4 mt-1 inline-block"
                  >
                    AV. SANTA FE 2982, 5° I ↗
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#rsvp"
                  className="latex-gloss inline-flex items-center justify-center min-h-[50px] px-8 py-3.5 text-white font-bh-mono text-xs uppercase tracking-[0.24em] border border-black"
                >
                  Emitir Studio Pass ↓
                </a>
                <button
                  type="button"
                  onClick={() => togglePlayback(audioRef.current)}
                  className="inline-flex items-center justify-center min-h-[50px] px-6 py-3.5 bg-[var(--studio-surface)] text-[var(--studio-ink)] border-2 border-[var(--studio-ink)] font-bh-mono text-xs uppercase tracking-[0.2em] hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors cursor-pointer"
                >
                  {isPlaying ? "❚❚ Pausar Música" : "▶ Escuchar Boy Harsher — Jeans"}
                </button>
              </div>
            </div>

            {/* Right: Interactive Hardware JVC PVM Broadcast Monitor */}
            <div className="lg:col-span-6">
              <div className="bg-[#18191d] text-[#edf1ee] p-4 sm:p-6 border-2 border-black shadow-[12px_12px_0px_var(--studio-cobalt)]">
                {/* Monitor Top Bezel */}
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-bh-mono text-xs font-bold tracking-[0.3em] text-white/75">
                      JVC
                    </span>
                    <span className="font-bh-mono text-[10px] text-white/45">
                      COLOR VIDEO MONITOR
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-bh-mono text-[10px]">
                    <span className="inline-block w-2 h-2 rounded-full bg-[#3ed660]" />
                    <span className="text-[#3ed660]">
                      {autoScanCrt ? "AUTO-SCAN" : "MANUAL LOCK"}
                    </span>
                  </div>
                </div>

                {/* CRT Glass Screen */}
                <div className="relative aspect-[4/3] bg-black border-4 border-[#0b0c0e] overflow-hidden">
                  <img
                    src={currentCrt.src}
                    alt={currentCrt.alt}
                    fetchPriority="high"
                    className="w-full h-full object-cover transition-opacity duration-200"
                  />
                  <div className="crt-scanlines absolute inset-0" aria-hidden="true" />
                  {/* Yellow-green Phosphor OSD Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-bh-mono text-[11px] text-[#d4d86a] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                    <span>
                      {`${currentCrt.ch} // ${currentCrt.label}`}
                    </span>
                    <span>{currentCrt.timecode}</span>
                  </div>
                </div>

                {/* Monitor Front Hardware Buttons */}
                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Canales del monitor JVC"
                    className="flex flex-wrap gap-1.5"
                  >
                    {CRT_CHANNELS.map((ch, idx) => {
                      const active = idx === activeCrtIdx;
                      return (
                        <button
                          key={ch.ch}
                          type="button"
                          onClick={() => {
                            setAutoScanCrt(false);
                            setActiveCrtIdx(idx);
                          }}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 font-bh-mono text-[10px] border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#3f6eb8] border-[#3f6eb8] text-white font-bold"
                              : "bg-[#0e0f12] border-white/20 text-white/75 hover:border-white"
                          }`}
                        >
                          {ch.ch}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAutoScanCrt((s) => !s)}
                    className={`px-2.5 py-1.5 font-bh-mono text-[10px] border cursor-pointer ${
                      autoScanCrt
                        ? "border-[#3ed660] text-[#3ed660]"
                        : "border-white/25 text-white/60"
                    }`}
                  >
                    {autoScanCrt ? "SCAN: ON" : "SCAN: OFF"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: STUDIO TAPE MARQUEE (With WCAG Pause Button)   */}
        {/* ========================================================= */}
        <div className="border-b-2 border-[var(--studio-ink)] bg-[#08090b] text-[#edf1ee] py-2.5 overflow-hidden relative flex items-center">
          <div
            className={`studio-marquee flex whitespace-nowrap font-bh-mono text-xs uppercase tracking-[0.28em] ${
              marqueePaused ? "studio-marquee-paused" : ""
            }`}
          >
            <span className="px-6">
              {"/// BOY HARSHER — JEANS EDITION /// CUMPLE KITTIE 2026 /// AV. SANTA FE 2982 PISO 5 I /// LATEX · HARDEMAN DENIM · COLDWAVE 126 BPM · 5 MICHIS EN EL SET ///"}
            </span>
            <span className="px-6" aria-hidden="true">
              {"/// BOY HARSHER — JEANS EDITION /// CUMPLE KITTIE 2026 /// AV. SANTA FE 2982 PISO 5 I /// LATEX · HARDEMAN DENIM · COLDWAVE 126 BPM · 5 MICHIS EN EL SET ///"}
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

        {/* ========================================================= */}
        {/* SECTION 3: SOUNDSTAGE SYNTH DECK & HARDEMAN BLINDS        */}
        {/* ========================================================= */}
        <section
          id="soundstage"
          aria-labelledby="soundstage-heading"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 border-b-2 border-[var(--studio-ink)]"
        >
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            {/* Left: Visual Stills from Band + Title Card */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <figure className="col-span-2 border-2 border-[var(--studio-ink)] bg-black overflow-hidden relative">
                <img
                  src="/images/boyharsher/04-band-blinds-guitar.jpg"
                  alt="Jae Matthews en traje denim y Augustus Muller con guitarra Telecaster frente a persianas"
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover"
                />
                <figcaption className="p-2.5 bg-[#08090b] text-white font-bh-mono text-[11px] flex justify-between">
                  <span>UNIT B // BLINDS &amp; TELECASTER</span>
                  <span className="text-[#3f6eb8]">HARDEMAN™ DENIM</span>
                </figcaption>
              </figure>

              <figure className="border-2 border-[var(--studio-ink)] bg-black overflow-hidden">
                <img
                  src="/images/boyharsher/06-jae-denim-closeup.jpg"
                  alt="Primer plano de Jae Matthews en campera denim con costuras amarillas"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover"
                />
              </figure>

              <figure className="border-2 border-[var(--studio-ink)] bg-black overflow-hidden">
                <img
                  src="/images/boyharsher/24-band-blinds-singing.jpg"
                  alt="Jae Matthews cantando frente a persianas venecianas"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover"
                />
              </figure>
            </div>

            {/* Right: Interactive Coldwave Synth + Stem Matrix */}
            <div className="lg:col-span-6 bg-[var(--studio-surface)] border-2 border-[var(--studio-ink)] p-6 sm:p-8 shadow-[10px_10px_0px_var(--studio-ink)]">
              <div className="flex items-center justify-between border-b-2 border-[var(--studio-ink)] pb-4 mb-6">
                <div>
                  <p className="font-bh-mono text-xs uppercase tracking-[0.25em] text-[var(--studio-crimson)]">
                    BOOTH 04 // ANALOG AUDIO ENGINE
                  </p>
                  <h2
                    id="soundstage-heading"
                    className="font-bh-sans text-4xl sm:text-5xl leading-none mt-1"
                  >
                    SYNTH &amp; DRUM MACHINE
                  </h2>
                </div>
                <img
                  src="/images/boyharsher/25-title-card-jeans.png"
                  alt="Logo Boy Harsher Jeans"
                  loading="lazy"
                  className="w-20 h-14 object-cover border border-black shrink-0"
                />
              </div>

              {/* 16-Band Oscilloscope */}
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
                aria-label="Seleccionar pista del estudio"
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
                          {`${trk.code} // ${trk.title}`}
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
                        {selected && isPlaying ? "● LIVE" : trk.bpm}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Synth Stem Toggles */}
              <div className="border-t border-[var(--studio-border)] pt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-bh-mono text-[11px] uppercase tracking-wider text-[var(--studio-muted)]">
                  LIVE STEMS (TRK 03 SYNTH):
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

        {/* ========================================================= */}
        {/* SECTION 4: LATEX CHOREOGRAPHY REEL & 16MM CONTACT SHEET   */}
        {/* ========================================================= */}
        <section
          id="choreography"
          aria-labelledby="choreo-heading"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 border-b-2 border-[var(--studio-ink)]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[var(--studio-crimson)] mb-2">
                KODAK 16MM CONTACT SHEET // KIRSTEN CHEN LATEX
              </p>
              <h2
                id="choreo-heading"
                className="font-bh-sans text-5xl sm:text-6xl leading-none"
              >
                COREOGRAFÍA EN LÁTEX
              </h2>
            </div>
            <p className="font-bh-mono text-xs text-[var(--studio-muted)]">
              FRAME {String(activeReelIdx + 1).padStart(2, "0")} /{" "}
              {String(REEL_FRAMES.length).padStart(2, "0")} · CLICK PARA INSPECCIONAR
            </p>
          </div>

          {/* Featured Stage Frame */}
          <div className="border-2 border-[var(--studio-ink)] bg-[#08090b] text-[#edf1ee] mb-6 grid lg:grid-cols-12">
            <div className="lg:col-span-8 bg-black overflow-hidden relative">
              <img
                src={currentReel.src}
                alt={currentReel.alt}
                loading="lazy"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
            <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between border-t-2 lg:border-t-0 lg:border-l-2 border-white/15">
              <div>
                <p className="font-bh-mono text-xs uppercase tracking-[0.25em] text-[#3f6eb8] mb-2">
                  {`${currentReel.roll} // FRAME ${currentReel.id}`}
                </p>
                <h3 className="font-bh-sans text-3xl sm:text-4xl leading-none text-white mb-4">
                  {currentReel.title}
                </h3>
                <p className="font-bh-grotesque text-sm text-[#939da3] leading-relaxed">
                  {currentReel.note}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-6">
                <button
                  type="button"
                  onClick={() =>
                    setActiveReelIdx(
                      (i) => (i - 1 + REEL_FRAMES.length) % REEL_FRAMES.length
                    )
                  }
                  className="flex-1 min-h-[44px] border border-white/30 font-bh-mono text-xs uppercase hover:bg-white hover:text-black transition-colors cursor-pointer"
                >
                  ← PREV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveReelIdx((i) => (i + 1) % REEL_FRAMES.length)
                  }
                  className="flex-1 min-h-[44px] bg-[#3f6eb8] border border-[#3f6eb8] text-white font-bh-mono text-xs uppercase hover:opacity-90 transition-opacity cursor-pointer"
                >
                  NEXT →
                </button>
              </div>
            </div>
          </div>

          {/* 15-Frame Thumbnail Contact Sheet */}
          <div
            role="group"
            aria-label="Tira de contactos 16mm"
            className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-5 gap-2.5"
          >
            {REEL_FRAMES.map((frame, idx) => {
              const active = idx === activeReelIdx;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setActiveReelIdx(idx)}
                  aria-pressed={active}
                  className={`group text-left border-2 p-1 transition-all cursor-pointer ${
                    active
                      ? "border-[var(--studio-crimson)] bg-[var(--studio-crimson)] text-white"
                      : "border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-[var(--studio-ink)]"
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden bg-black">
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="pt-1 px-1 flex justify-between font-bh-mono text-[10px]">
                    <span>#{frame.id}</span>
                    <span className="truncate ml-2">{frame.roll}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: C.A.V.E. PRODUCTION CALL SHEET (PARTY INFO)    */}
        {/* ========================================================= */}
        <section
          id="callsheet"
          aria-labelledby="callsheet-heading"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 border-b-2 border-[var(--studio-ink)]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[var(--studio-cobalt)] mb-2">
                PRODUCTION SCHEDULE // UNIT 2982
              </p>
              <h2
                id="callsheet-heading"
                className="font-bh-sans text-5xl sm:text-6xl leading-none"
              >
                CALL SHEET DE LA FIESTA
              </h2>
            </div>
            <a
              href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bh-mono text-xs uppercase tracking-widest px-4 py-2.5 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)] hover:bg-[var(--studio-ink)] hover:text-[var(--studio-bg)] transition-colors"
            >
              UBICACIÓN: AV. SANTA FE 2982, 5° I ↗
            </a>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)]">
            {CALL_SHEET_ITEMS.map((item, idx) => (
              <article
                key={item.dept}
                className={`p-6 border-b-2 md:border-r-2 border-[var(--studio-ink)] ${
                  idx >= 4 ? "lg:border-b-0" : ""
                }`}
              >
                <p className="font-bh-mono text-[10px] uppercase tracking-[0.22em] text-[var(--studio-crimson)] font-bold mb-2">
                  {item.dept}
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
        </section>

        {/* ========================================================= */}
        {/* SECTION 6: STUDIO ACCESS CLEARANCE // RSVP                */}
        {/* ========================================================= */}
        <section
          id="rsvp"
          aria-labelledby="rsvp-heading"
          className="max-w-3xl mx-auto px-5 sm:px-8 py-16 md:py-24"
        >
          <div className="border-2 border-[var(--studio-ink)] bg-[var(--studio-surface)] p-6 sm:p-10 shadow-[12px_12px_0px_var(--studio-cobalt)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--studio-ink)] pb-5 mb-8">
              <div>
                <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[var(--studio-crimson)] mb-1">
                  NUDE CLUB // CLEARANCE FORM
                </p>
                <h2
                  id="rsvp-heading"
                  className="font-bh-sans text-4xl sm:text-5xl leading-none"
                >
                  CONFIRMAR ASISTENCIA
                </h2>
              </div>
              <span className="font-bh-mono text-xs px-3 py-1 bg-[#08090b] text-[#3ed660] border border-black">
                ● OPEN SET
              </span>
            </div>

            {enviado ? (
              <div
                role="status"
                aria-live="polite"
                className="latex-gloss text-white p-8 border-2 border-[#3f6eb8] text-center space-y-3"
              >
                <p className="font-bh-mono text-xs uppercase tracking-[0.3em] text-[#3ed660]">
                  CLEARANCE GRANTED // PASS READY
                </p>
                <h3 className="font-bh-sans text-5xl text-[#3f6eb8]">
                  ALL ACCESS: {nombre.trim()}
                </h3>
                <p className="font-bh-mono text-xs text-white/80">
                  20 DIC 2026 · 22:30 HS · AV. SANTA FE 2982, PISO 5 DEPTO I
                </p>
                <p className="font-bh-mono text-xs text-[#d4d86a] pt-2">
                  BADGE ID: BH-2026-{passCode}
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
                    placeholder="Ej. Anabella, Pablo..."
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
                    Tema para la pista (opcional)
                  </label>
                  <input
                    id="cancion-pedido"
                    name="cancion"
                    type="text"
                    enterKeyHint="next"
                    maxLength={140}
                    placeholder="Ej. Jeans, Pain, LA, Depeche Mode..."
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
                    ¿Qué vas a tomar o traer? / Look (opcional)
                  </label>
                  <input
                    id="bebida-look"
                    name="bebida"
                    type="text"
                    enterKeyHint="done"
                    maxLength={140}
                    placeholder="Ej. Gin tonic + total black / látex..."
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
                  {loading ? "EMITIENDO PASS..." : "CONFIRMAR ASISTENCIA →"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[var(--studio-ink)] bg-[#08090b] text-[#939da3] py-8 px-6 text-center font-bh-mono text-[11px] uppercase tracking-[0.26em]">
        <p>
          {"CUMPLE KITTIE 2026 // BOY HARSHER — JEANS EDITION // AV. SANTA FE 2982 // 5 MICHIS"}
        </p>
      </footer>
    </div>
  );
}
