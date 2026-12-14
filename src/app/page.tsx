"use client";

import { useState, useRef, useEffect } from "react";
import { useMusicReactive, TrackMode } from "@/hooks/useMusicReactive";
import { submitRSVP } from "./actions";

type EraTheme = "born-to-die" | "calico" | "ultraviolence";

const ERA_OPTIONS: { id: EraTheme; label: string; year: string }[] = [
  { id: "born-to-die", label: "Born to Die", year: "2012" },
  { id: "calico", label: "Calico", year: "2026" },
  { id: "ultraviolence", label: "Ultraviolence", year: "2014" },
];

const MUSIC_TRACKS: {
  id: TrackMode;
  code: string;
  title: string;
  subtitle: string;
  duration: string;
}[] = [
  {
    id: "lana",
    code: "01",
    title: "Born to Dream (Lana Synth)",
    subtitle: "Acordes analógicos & vinilo",
    duration: "04:20",
  },
  {
    id: "classic",
    code: "02",
    title: "But Not Tonight (Classic Mix)",
    subtitle: "Depeche Mode · Original Track",
    duration: "04:15",
  },
  {
    id: "ocean",
    code: "03",
    title: "Ocean Blvd Nocturne",
    subtitle: "Melancolía nocturna 35mm",
    duration: "05:08",
  },
];

const NIGHT_TRACKLIST = [
  {
    side: "A1",
    duration: "03:45",
    title: "Comida Vegana de Medianoche",
    detail: "Cherry pie vibes, snacks y delicias plant-based.",
  },
  {
    side: "A2",
    duration: "04:12",
    title: "Traé lo que Quieras Tomar",
    detail: "Vino tinto, champagne, birra o cherry cola bien fría.",
  },
  {
    side: "A3",
    duration: "05:30",
    title: "Lana Del Rey, Dream Pop & 70s/80s/90s",
    detail: "Depeche Mode, And One y vinilos girando hasta tarde.",
  },
  {
    side: "B1",
    duration: "03:58",
    title: "Proyector 35mm & Visuales Retro",
    detail: "Loops cinematográficos, grano analógico y Old Hollywood.",
  },
  {
    side: "B2",
    duration: "04:40",
    title: "Caño Habilitado en Escena",
    detail: "Para quien quiera subir a brillar bajo las luces.",
  },
  {
    side: "B3",
    duration: "06:15",
    title: "Shibari Estético (Espacio Cuidado)",
    detail: "Cuerdas disponibles para nudos artísticos y seguros.",
  },
];

const EQ_BAR_COUNT = 12;

export default function CumpleKittie2026() {
  const [entrar, setEntrar] = useState(false);
  const [era, setEra] = useState<EraTheme>("born-to-die");
  const [tickerPaused, setTickerPaused] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const eqBarsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const {
    isPlaying,
    trackMode,
    startLanaSynth,
    togglePlayback,
    switchTrack,
  } = useMusicReactive();

  // RSVP state
  const [nombre, setNombre] = useState("");
  const [cancion, setCancion] = useState("");
  const [bebida, setBebida] = useState("");
  const [nombreTouched, setNombreTouched] = useState(false);
  const [nombreError, setNombreError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [confirmCode, setConfirmCode] = useState("");
  const [loading, setLoading] = useState(false);

  const nombreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.__onMusicFrame = (data) => {
      const bands = [
        data.low,
        data.low * 0.9,
        data.mid * 0.85,
        data.mid,
        data.mid * 1.05,
        data.high * 0.9,
        data.high,
        data.total,
        data.mid * 0.95,
        data.low * 0.8,
        data.high * 1.1,
        data.total * 0.85,
      ];
      eqBarsRef.current.forEach((bar, idx) => {
        if (!bar) return;
        const val = Math.min(100, Math.max(14, (bands[idx] / 180) * 100));
        bar.style.height = `${val}%`;
      });
    };

    return () => {
      window.__onMusicFrame = undefined;
    };
  }, []);

  const enterWithMusic = () => {
    setEntrar(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    startLanaSynth();
  };

  const enterSilently = () => {
    setEntrar(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateNombre = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return "Ingresá tu nombre para quedar en la lista.";
    if (trimmed.length < 2) return "El nombre debe tener al menos 2 caracteres.";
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

  const enviarAsistencia = async (e: React.FormEvent) => {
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
        setConfirmCode(Math.random().toString(36).substring(2, 7).toUpperCase());
        setEnviado(true);

        fetch("https://formsubmit.co/ajax/pangarano@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            Nombre: nombre.trim(),
            TrackODeseo: cancion.trim() || "—",
            Bebida: bebida.trim() || "—",
            Era: era,
            _subject: "Confirmación Cumple Kittie 2026 ✨ (Lana Edition)",
            _cc: "fanabellaf@gmail.com",
            _template: "table",
            _captcha: "false",
          }),
        }).catch((mailErr) => console.error("Backup email failed", mailErr));
      } else {
        setServerError(result.message);
      }
    } catch (error) {
      console.error("Error al enviar", error);
      setServerError("Hubo un problema con el envío. ¡Avisanos por WhatsApp!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-era={era}
      className="relative min-h-[100dvh] bg-[var(--era-bg)] text-[var(--era-ink)] transition-colors duration-500 selection:bg-[var(--era-accent)] selection:text-white"
    >
      {/* Subtle 35mm Analog Film Grain */}
      <div className="film-grain fixed inset-0 z-30" aria-hidden="true" />

      {/* Hidden Classic Track Audio */}
      <audio
        ref={audioRef}
        src="/audio/ButNotTonight.mp3"
        loop
        muted
        playsInline
        crossOrigin="anonymous"
      />

      {/* ========================================================= */}
      {/* ENTRY GATE: VINTAGE 7" VINYL SLEEVE & CINEMA TICKET        */}
      {/* ========================================================= */}
      {!entrar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#19090b]/92 backdrop-blur-md p-5 overflow-y-auto">
          <div className="relative max-w-2xl w-full bg-[#f3ede2] text-[#1e1b1b] border-2 border-[#1e1b1b] shadow-[14px_14px_0px_#990000] grid md:grid-cols-12 overflow-hidden">
            {/* Left Vinyl Sleeve Art */}
            <div className="md:col-span-5 relative bg-[#1e1b1b] min-h-[220px] flex items-center justify-center overflow-hidden">
              <img
                src="/images/hero-cinema.jpg"
                alt="Balcón vintage al atardecer"
                fetchPriority="high"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
              <span className="absolute bottom-3 left-3 font-typewriter text-[10px] uppercase tracking-[0.25em] text-[#f3ede2]/90">
                KODAK PORTRA 400 // AR
              </span>
            </div>

            {/* Right Record Label & CTA */}
            <div className="md:col-span-7 p-7 md:p-9 flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center justify-between border-b border-[#1e1b1b]/20 pb-3 mb-5">
                  <span className="font-typewriter text-[11px] uppercase tracking-[0.25em] text-[#990000]">
                    SIDE A · 33⅓ RPM
                  </span>
                  <span className="font-typewriter text-[11px] uppercase tracking-widest text-[#5a4e49]">
                    DEC 20, 2026
                  </span>
                </div>

                <h1 className="font-steelfish text-5xl md:text-6xl leading-[0.9] mb-1">
                  CUMPLE KITTIE
                </h1>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-[3px] w-12 bg-[#990000]" aria-hidden="true" />
                  <span className="font-steelfish text-2xl text-[#990000]">
                    DEL REY · EDITION 2026
                  </span>
                </div>

                <p className="font-baskerville italic text-sm md:text-base text-[#5a4e49] leading-relaxed mb-7">
                  Una noche de terciopelo rojo, vinilos girando lento, visuals
                  en 35mm y cinco michis en el hogar de Anabella &amp; Pablo.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={enterWithMusic}
                  className="w-full min-h-[48px] px-6 py-3.5 bg-[#990000] text-[#f3ede2] font-typewriter text-xs uppercase tracking-[0.22em] border border-[#1e1b1b] hover:bg-[#1e1b1b] transition-colors cursor-pointer"
                >
                  ▶ Reproducir Vinilo &amp; Entrar
                </button>
                <button
                  type="button"
                  onClick={enterSilently}
                  className="w-full min-h-[44px] px-4 py-2 font-typewriter text-[11px] uppercase tracking-[0.2em] text-[#5a4e49] hover:text-[#990000] transition-colors cursor-pointer"
                >
                  Entrar sin audio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* EDITORIAL MASTHEAD NAVIGATION (Scraped Header Structure)  */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 border-b border-[var(--era-border)] bg-[var(--era-bg)]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <a
            href="#inicio"
            className="font-steelfish text-2xl sm:text-3xl tracking-wider text-[var(--era-ink)] hover:text-[var(--era-accent)] transition-colors"
          >
            KITTIE <span className="text-[var(--era-accent)]">DEL REY</span> 2026
          </a>

          <nav
            aria-label="Secciones de la invitación"
            className="hidden md:flex items-center gap-6 font-typewriter text-xs uppercase tracking-widest"
          >
            <a href="#historia" className="hover:text-[var(--era-accent)] transition-colors">
              La Historia
            </a>
            <a href="#tracklist" className="hover:text-[var(--era-accent)] transition-colors">
              Tracklist
            </a>
            <a href="#polaroids" className="hover:text-[var(--era-accent)] transition-colors">
              Polaroids
            </a>
            <a href="#rsvp" className="text-[var(--era-accent)] font-bold underline underline-offset-4">
              Confirmar
            </a>
          </nav>

          {/* Era Switcher + Audio Toggle */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Elegir filtro de era Lana Del Rey"
              className="flex items-center border border-[var(--era-border)] bg-[var(--era-surface)] p-0.5"
            >
              {ERA_OPTIONS.map((opt) => {
                const active = era === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEra(opt.id)}
                    aria-pressed={active}
                    className={`px-2.5 py-1 font-typewriter text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--era-accent)] text-[var(--era-accent-ink)] font-bold"
                        : "text-[var(--era-muted)] hover:text-[var(--era-ink)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => togglePlayback(audioRef.current)}
              aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
              className="min-h-[36px] px-3 py-1 border border-[var(--era-border)] bg-[var(--era-surface)] font-typewriter text-[11px] uppercase tracking-wider hover:border-[var(--era-accent)] transition-colors cursor-pointer"
            >
              {isPlaying ? "❚❚ Pausa" : "▶ Play"}
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* SECTION 1: MAGAZINE COVER SPLIT HERO                      */}
      {/* ========================================================= */}
      <main id="inicio">
        <section
          aria-labelledby="hero-title"
          className="relative border-b border-[var(--era-border)]"
          style={{ backgroundImage: "var(--era-hero-wash)" }}
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 md:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Typographic Stack */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3 font-typewriter text-xs uppercase tracking-[0.26em] text-[var(--era-accent)]">
                <span>VOL. 2026</span>
                <span aria-hidden="true">·</span>
                <span>HOGAR DE ANABELLA &amp; PABLO</span>
              </div>

              <div className="space-y-1">
                <h1
                  id="hero-title"
                  className="font-steelfish text-6xl sm:text-8xl md:text-[7.2rem] leading-[0.86] text-[var(--era-ink)]"
                >
                  CUMPLE
                  <br />
                  <span className="inline-flex items-center gap-4">
                    <span className="underline decoration-[var(--era-accent)] decoration-4 underline-offset-8">
                      KITTIE
                    </span>
                    <span className="text-[var(--era-accent)]">2026</span>
                  </span>
                </h1>
                <p className="font-script text-3xl sm:text-4xl text-[var(--era-accent)] pt-2">
                  Born to Celebrate in Buenos Aires
                </p>
              </div>

              <p
                id="historia"
                className="font-baskerville text-base sm:text-lg leading-relaxed text-[var(--era-ink)]/90 max-w-xl"
              >
                <span className="italic">
                  Bienvenidx a la noche donde empieza la película.
                </span>{" "}
                Melancolía glam, terciopelo rojo, vinilos girando lento y{" "}
                <strong>5 michis</strong> (🐈, 🐈‍⬛, 🐱, 🐈‍⬛, 😺) mirando el
                cielo. Brindá, bailá en slow motion y vení: esta versión 2026 la
                escribimos juntxs.
              </p>

              {/* Editorial Info Grid */}
              <div className="grid sm:grid-cols-2 border border-[var(--era-border)] bg-[var(--era-surface)]">
                <div className="p-4 border-b sm:border-b-0 sm:border-r border-[var(--era-border)]">
                  <p className="font-typewriter text-[10px] uppercase tracking-[0.25em] text-[var(--era-muted)]">
                    Fecha &amp; Hora
                  </p>
                  <p className="font-baskerville font-bold text-base mt-1">
                    20 de Diciembre · 22:30 hs
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-typewriter text-[10px] uppercase tracking-[0.25em] text-[var(--era-muted)]">
                    Locación
                  </p>
                  <a
                    href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-baskerville font-bold text-base text-[var(--era-accent)] hover:underline underline-offset-4 mt-1 inline-block"
                  >
                    Av. Santa Fe 2982, 5° I ↗
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#rsvp"
                  className="inline-flex items-center justify-center min-h-[48px] px-8 py-3 bg-[var(--era-accent)] text-[var(--era-accent-ink)] font-bold font-typewriter text-xs uppercase tracking-[0.22em] border border-[var(--era-ink)] hover:opacity-90 transition-opacity"
                >
                  Confirmar Lugar ↓
                </a>
                <button
                  type="button"
                  onClick={() => togglePlayback(audioRef.current)}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 bg-[var(--era-surface)] text-[var(--era-ink)] font-typewriter text-xs uppercase tracking-[0.2em] border border-[var(--era-border)] hover:border-[var(--era-accent)] transition-colors cursor-pointer"
                >
                  {isPlaying ? "❚❚ Pausar Vinilo" : "▶ Escuchar Side A"}
                </button>
              </div>
            </div>

            {/* Right 35mm Film Frame Photography */}
            <div className="lg:col-span-5">
              <figure className="relative bg-[#141212] p-3 sm:p-4 border border-[var(--era-border)] shadow-[12px_12px_0px_var(--era-pill-bg)]">
                <div className="flex justify-between font-typewriter text-[10px] text-[#f3ede2]/65 pb-2 px-1">
                  <span>KODAK PORTRA 400</span>
                  <span>26A · 35MM</span>
                </div>
                <div className="overflow-hidden aspect-[4/5] bg-black">
                  <img
                    src="/images/hero-cinema.jpg"
                    alt="Puertas francesas con cortinas de terciopelo rojo y encaje hacia un balcón al atardecer"
                    fetchPriority="high"
                    className="era-photo w-full h-full object-cover"
                  />
                </div>
                <figcaption className="flex justify-between items-center pt-3 px-1 text-[#f3ede2]">
                  <span className="font-script text-2xl text-[#ecd3b9]">
                    palermo, diciembre 2026
                  </span>
                  <span className="font-typewriter text-[10px] uppercase tracking-widest text-[#f3ede2]/60">
                    FRAME 01
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: VINTAGE NEOCITIES MARQUEE RIBBON               */}
        {/* ========================================================= */}
        <div className="border-b border-[var(--era-border)] bg-[var(--era-ink)] text-[var(--era-bg)] py-2.5 overflow-hidden relative flex items-center">
          <div
            className={`ticker-track flex whitespace-nowrap font-typewriter text-xs uppercase tracking-[0.28em] ${
              tickerPaused ? "ticker-paused" : ""
            }`}
          >
            <span className="px-6">
              ★ CUMPLE KITTIE 2026 ★ AV. SANTA FE 2982 ★ 20 DE DICIEMBRE 22:30 HS ★ LANA DEL REY · DREAM POP · 70S/80S/90S · DEPECHE MODE ★ 5 MICHIS EN EL SET ★
            </span>
            <span className="px-6" aria-hidden="true">
              ★ CUMPLE KITTIE 2026 ★ AV. SANTA FE 2982 ★ 20 DE DICIEMBRE 22:30 HS ★ LANA DEL REY · DREAM POP · 70S/80S/90S · DEPECHE MODE ★ 5 MICHIS EN EL SET ★
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTickerPaused((p) => !p)}
            aria-label={tickerPaused ? "Reanudar marquesina" : "Pausar marquesina"}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-[var(--era-bg)] text-[var(--era-ink)] font-typewriter text-[10px] uppercase tracking-wider border border-[var(--era-border)] cursor-pointer"
          >
            {tickerPaused ? "▶" : "❚❚"}
          </button>
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: INTERACTIVE VINYL TURNTABLE & LP TRACKLIST     */}
        {/* ========================================================= */}
        <section
          id="tracklist"
          aria-labelledby="tracklist-heading"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-24 border-b border-[var(--era-border)]"
        >
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Left: Interactive Turntable & Track Switcher */}
            <div className="lg:col-span-5 bg-[var(--era-surface)] border border-[var(--era-border)] p-6 sm:p-8 shadow-[8px_8px_0px_var(--era-pill-bg)]">
              <div className="flex items-center justify-between border-b border-[var(--era-border)] pb-3 mb-6">
                <span className="font-typewriter text-xs uppercase tracking-[0.25em] text-[var(--era-accent)]">
                  JUKEBOX // VINYL PLAYER
                </span>
                <span className="font-typewriter text-[11px] text-[var(--era-muted)]">
                  {isPlaying ? "ON AIR" : "STANDBY"}
                </span>
              </div>

              {/* Photo + Vinyl Disc Graphic */}
              <div className="relative flex items-center justify-center mb-6">
                <div className="w-full aspect-[4/3] overflow-hidden border border-[var(--era-border)]">
                  <img
                    src="/images/vinyl-cherries.jpg"
                    alt="Tocadiscos vintage con vinilo y vaso de cherry cola con cerezas"
                    loading="lazy"
                    className="era-photo w-full h-full object-cover"
                  />
                </div>

                {/* Spinning Vinyl Badge */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(circle, #342f2f 0%, #161414 60%, #0a0909 100%)",
                  }}
                  className={`absolute -bottom-5 right-4 w-24 h-24 rounded-full border-4 border-[#1e1b1b] shadow-xl flex items-center justify-center ${
                    isPlaying ? "vinyl-spin" : ""
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#990000] border border-[#f3ede2]/70 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-[#f3ede2]" />
                  </div>
                </div>
              </div>

              {/* Audio Visualizer Bars */}
              <div
                aria-hidden="true"
                className="h-8 flex items-end gap-1.5 mb-5 pt-2"
              >
                {Array.from({ length: EQ_BAR_COUNT }).map((_, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      eqBarsRef.current[i] = el;
                    }}
                    style={{ height: "16%" }}
                    className="flex-1 bg-[var(--era-accent)] opacity-75 transition-all duration-75"
                  />
                ))}
              </div>

              {/* Selectable Audio Tracks */}
              <div className="space-y-2" role="group" aria-label="Seleccionar pista de audio">
                {MUSIC_TRACKS.map((tr) => {
                  const selected = trackMode === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => switchTrack(tr.id, audioRef.current)}
                      aria-pressed={selected}
                      className={`w-full text-left p-3 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        selected
                          ? "border-[var(--era-accent)] bg-[var(--era-pill-bg)]"
                          : "border-[var(--era-border)] hover:border-[var(--era-accent)]"
                      }`}
                    >
                      <div>
                        <p className="font-typewriter text-xs font-bold">
                          {tr.code} · {tr.title}
                        </p>
                        <p className="font-baskerville italic text-xs text-[var(--era-muted)]">
                          {tr.subtitle}
                        </p>
                      </div>
                      <span className="font-typewriter text-xs text-[var(--era-accent)]">
                        {selected && isPlaying ? "♪ PLAYING" : tr.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: LP Back-Cover Tracklist (Party Highlights) */}
            <div className="lg:col-span-7">
              <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-[var(--era-accent)] mb-2">
                LINER NOTES // QUÉ VA A PASAR
              </p>
              <h2
                id="tracklist-heading"
                className="font-steelfish text-5xl sm:text-6xl leading-none mb-8"
              >
                TRACKLIST DE LA NOCHE
              </h2>

              <ol className="divide-y divide-[var(--era-border)] border-y border-[var(--era-border)]">
                {NIGHT_TRACKLIST.map((item) => (
                  <li
                    key={item.side}
                    className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-typewriter text-sm font-bold text-[var(--era-accent)] shrink-0">
                        {item.side}
                      </span>
                      <div>
                        <h3 className="font-baskerville font-bold text-lg">
                          {item.title}
                        </h3>
                        <p className="font-baskerville italic text-sm text-[var(--era-muted)] mt-0.5">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span className="font-typewriter text-xs text-[var(--era-muted)] sm:text-right pl-9 sm:pl-0">
                      {item.duration}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[var(--era-muted)] mt-5">
                PRODUCED BY ANABELLA &amp; PABLO · STARRING 5 MICHIS · STEREO 2026
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 4: 35MM POLAROID SCRAPBOOK & LOCATION POSTCARD    */}
        {/* ========================================================= */}
        <section
          id="polaroids"
          aria-labelledby="polaroids-heading"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-24 border-b border-[var(--era-border)]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-[var(--era-accent)] mb-2">
                35MM ARCHIVE // MEMORIES
              </p>
              <h2
                id="polaroids-heading"
                className="font-steelfish text-5xl sm:text-6xl leading-none"
              >
                POSTALES DEL SET &amp; LOS 5 MICHIS
              </h2>
            </div>
            <p className="font-baskerville italic text-sm text-[var(--era-muted)] max-w-sm">
              Estética analógica, proyector encendido y coordenadas exactas para
              llegar a la fiesta.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10 items-center mb-16">
            <figure
              className="polaroid-card"
              style={{ transform: "rotate(-2.5deg)" }}
            >
              <div className="aspect-square overflow-hidden bg-black">
                <img
                  src="/images/michis-polaroid.jpg"
                  alt="Cinco gatos descansando frente a un proyector de cine vintage"
                  loading="lazy"
                  className="polaroid-photo w-full h-full object-cover"
                />
              </div>
              <figcaption className="font-script text-3xl text-center mt-4 text-[#242222]">
                5 michis en el proyector
              </figcaption>
            </figure>

            <figure
              className="polaroid-card"
              style={{ transform: "rotate(1.8deg)" }}
            >
              <div className="aspect-square overflow-hidden bg-black">
                <img
                  src="/images/vinyl-cherries.jpg"
                  alt="Vinilo girando junto a vaso con cerezas"
                  loading="lazy"
                  className="polaroid-photo w-full h-full object-cover"
                />
              </div>
              <figcaption className="font-script text-3xl text-center mt-4 text-[#242222]">
                cherry cola &amp; vinilos
              </figcaption>
            </figure>

            {/* Vintage Motel / Buenos Aires Postcard */}
            <div
              className="bg-[#fbf7ef] text-[#1e1b1b] border-2 border-[#1e1b1b] p-6 sm:p-7 shadow-[10px_10px_0px_#990000]"
              style={{ transform: "rotate(-1deg)" }}
            >
              <div className="flex justify-between items-start border-b border-[#1e1b1b]/20 pb-4 mb-4">
                <div>
                  <p className="font-typewriter text-[10px] uppercase tracking-[0.25em] text-[#990000]">
                    POSTCARD // AIR MAIL
                  </p>
                  <h3 className="font-steelfish text-3xl mt-1">
                    GREETINGS FROM SANTA FE 2982
                  </h3>
                </div>
                <div className="w-14 h-16 border-2 border-dashed border-[#990000] flex flex-col items-center justify-center text-center p-1 shrink-0">
                  <span className="font-typewriter text-[9px] font-bold text-[#990000]">
                    KDR
                  </span>
                  <span className="font-typewriter text-[9px]">2026</span>
                  <span className="font-typewriter text-[8px] text-[#5a4e49]">
                    BS AS
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 font-baskerville text-sm">
                <p>
                  <strong>Día:</strong> 20 de Diciembre de 2026
                </p>
                <p>
                  <strong>Hora:</strong> 10:30 PM hasta que salga el sol
                </p>
                <p>
                  <strong>Dirección:</strong> Avenida Santa Fe 2982, Piso 5,
                  Depto I
                </p>
                <p className="italic text-[#5a4e49] text-xs pt-1">
                  Mood sugerido (no obligatorio): terciopelo, encaje, denim
                  retro o gafas oscuras.
                </p>
              </div>

              <a
                href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center w-full min-h-[46px] px-4 py-2.5 bg-[#1e1b1b] text-[#f3ede2] font-typewriter text-xs uppercase tracking-[0.2em] hover:bg-[#990000] transition-colors"
              >
                Abrir Mapa en Google Maps ↗
              </a>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: FAN CLUB / JUKEBOX RSVP SLIP                   */}
        {/* ========================================================= */}
        <section
          id="rsvp"
          aria-labelledby="rsvp-heading"
          className="max-w-3xl mx-auto px-5 sm:px-8 py-16 md:py-24"
        >
          <div className="border-2 border-[var(--era-ink)] bg-[var(--era-surface)] p-2 shadow-[12px_12px_0px_var(--era-pill-bg)]">
            <div className="border border-[var(--era-border)] p-6 sm:p-10">
              <div className="text-center mb-8">
                <p className="font-typewriter text-xs uppercase tracking-[0.32em] text-[var(--era-accent)] mb-2">
                  FAN CLUB REGISTRY // PASS 2026
                </p>
                <h2
                  id="rsvp-heading"
                  className="font-steelfish text-5xl sm:text-6xl leading-none"
                >
                  CONFIRMAR ASISTENCIA
                </h2>
                <p className="font-baskerville italic text-sm text-[var(--era-muted)] mt-2">
                  Dejá tu nombre en los créditos de la noche.
                </p>
              </div>

              {enviado ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="border-2 border-dashed border-[var(--era-accent)] bg-[var(--era-pill-bg)] p-7 text-center space-y-2"
                >
                  <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-[var(--era-accent)]">
                    BACKSTAGE PASS ISSUED
                  </p>
                  <h3 className="font-steelfish text-4xl">
                    ¡NOS VEMOS EN LA FIESTA, {nombre.trim()}!
                  </h3>
                  <p className="font-baskerville italic text-sm text-[var(--era-muted)]">
                    20 de Diciembre · 22:30 hs · Av. Santa Fe 2982, Piso 5 Depto I
                  </p>
                  <p className="font-typewriter text-xs pt-2">
                    TICKET Nº: KDR-2026-{confirmCode}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={enviarAsistencia}
                  aria-labelledby="rsvp-heading"
                  noValidate
                  className="space-y-5 max-w-lg mx-auto"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="nombre-invitado"
                      className="font-typewriter text-xs uppercase tracking-wider"
                    >
                      Tu nombre <span className="text-[var(--era-accent)]">*</span>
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
                      className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--era-bg)] border border-[var(--era-border)] text-[var(--era-ink)] placeholder:text-[var(--era-muted)]/60 focus:border-[var(--era-accent)]"
                    />
                    {nombreTouched && nombreError && (
                      <p
                        id="nombre-error"
                        role="alert"
                        className="font-typewriter text-xs text-[var(--era-accent)]"
                      >
                        {nombreError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="cancion-deseo"
                      className="font-typewriter text-xs uppercase tracking-wider"
                    >
                      Tema de Lana o deseo para Kittie (opcional)
                    </label>
                    <input
                      id="cancion-deseo"
                      name="cancion"
                      type="text"
                      enterKeyHint="next"
                      maxLength={140}
                      placeholder="Ej. Video Games, Cherry, un brindis..."
                      value={cancion}
                      onChange={(e) => setCancion(e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--era-bg)] border border-[var(--era-border)] text-[var(--era-ink)] placeholder:text-[var(--era-muted)]/60 focus:border-[var(--era-accent)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="bebida-traer"
                      className="font-typewriter text-xs uppercase tracking-wider"
                    >
                      ¿Qué vas a tomar o traer? (opcional)
                    </label>
                    <input
                      id="bebida-traer"
                      name="bebida"
                      type="text"
                      enterKeyHint="done"
                      maxLength={120}
                      placeholder="Ej. Vino tinto, gin tonic, cherry cola..."
                      value={bebida}
                      onChange={(e) => setBebida(e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 bg-[var(--era-bg)] border border-[var(--era-border)] text-[var(--era-ink)] placeholder:text-[var(--era-muted)]/60 focus:border-[var(--era-accent)]"
                    />
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      aria-live="polite"
                      className="p-3 border border-[var(--era-accent)] bg-[var(--era-pill-bg)] font-typewriter text-xs text-center"
                    >
                      {serverError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[52px] px-8 py-3.5 bg-[var(--era-accent)] text-[var(--era-accent-ink)] font-bold font-typewriter text-xs uppercase tracking-[0.25em] border border-[var(--era-ink)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity cursor-pointer"
                  >
                    {loading ? "Registrando en lista..." : "Confirmar Asistencia →"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* EDITORIAL FOOTER */}
      <footer className="border-t border-[var(--era-border)] py-8 px-6 text-center font-typewriter text-[11px] uppercase tracking-[0.28em] text-[var(--era-muted)]">
        <p>KITTIE DEL REY · CUMPLE 2026 · BUENOS AIRES · 5 MICHIS APPROVED</p>
      </footer>
    </div>
  );
}
