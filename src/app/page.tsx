"use client";

import { useState, useRef, useEffect } from "react";
import CoralPartyIsland from "@/components/CoralPartyIsland";
import { useMusicReactive } from "@/hooks/useMusicReactive";
import { useMobile } from "@/hooks/useMobile";
import {
  AVATAR_OPTIONS,
  AvatarStyle,
  IslandGuest,
  getAvatarLabel,
} from "@/lib/avatars";
import { submitRSVP } from "./actions";

const TOTAL_SLIDES = 3;

export default function CumpleAnabellaCoralIsland() {
  const [entered, setEntered] = useState(false);
  const [slide, setSlide] = useState(0); // 0: Invitación, 1: Qué hay, 2: Confirmar

  const audioRef = useRef<HTMLAudioElement>(null);
  const isMobile = useMobile();
  const {
    isPlaying,
    trackMode,
    startDefaultTrack,
    togglePlayback,
    switchTrack,
  } = useMusicReactive();

  // RSVP State
  const [nombre, setNombre] = useState("");
  const [avatar, setAvatar] = useState<AvatarStyle>("ears");
  const [nombreTouched, setNombreTouched] = useState(false);
  const [nombreError, setNombreError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [passCode, setPassCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [cardHidden, setCardHidden] = useState(false);
  const [islandGuests, setIslandGuests] = useState<IslandGuest[]>([
    { name: "Pablo", avatar: "bob" },
  ]);

  useEffect(() => {
    fetch("/api/guests")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.guests) && data.guests.length > 0) {
          setIslandGuests(data.guests);
        }
      })
      .catch(() => {});
  }, []);

  const nombreInputRef = useRef<HTMLInputElement>(null);

  const enterParty = (withMusic: boolean) => {
    setEntered(true);
    if (withMusic) {
      startDefaultTrack(audioRef.current);
    }
  };

  const prevSlide = () => {
    setCardHidden(false);
    setSlide((s) => (s - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  };
  const nextSlide = () => {
    setCardHidden(false);
    setSlide((s) => (s + 1) % TOTAL_SLIDES);
  };

  const validateNombre = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return "Ingresá tu nombre para quedar en la lista.";
    if (trimmed.length < 2) return "Mínimo 2 caracteres.";
    return null;
  };

  const handleNombreBlur = () => {
    setNombreTouched(true);
    setNombreError(validateNombre(nombre));
  };

  const handleNombreChange = (val: string) => {
    const normalized = val.replace(/\banabella\b/gi, "Anabella");
    setNombre(normalized);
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

    const formattedNombre = nombre.trim().replace(/\banabella\b/gi, "Anabella");
    setNombre(formattedNombre);
    setLoading(true);
    setServerError(null);

    try {
      const formData = new FormData();
      formData.append("nombre", formattedNombre);
      formData.append("avatar", avatar);

      const result = await submitRSVP(formData);
      if (result.success) {
        setPassCode(Math.random().toString(36).substring(2, 7).toUpperCase());
        setEnviado(true);
        setIslandGuests((prev) =>
          prev.some(
            (g) => g.name.toLowerCase() === formattedNombre.toLowerCase()
          )
            ? prev
            : [...prev, { name: formattedNombre, avatar }]
        );

        if (!result.emailSent) {
          fetch("https://formsubmit.co/ajax/pangarano@gmail.com", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              Nombre: formattedNombre,
              Avatar: getAvatarLabel(avatar),
              Evento: "Cumple de Anabella 2026",
              _subject: "Confirmación Cumple de Anabella 2026 ✨",
              _cc: "fanabellaf@gmail.com",
              _template: "table",
              _captcha: "false",
            }),
          }).catch((mailErr) => console.error("Backup email error", mailErr));
        }
      } else {
        setServerError(result.message);
      }
    } catch (error) {
      console.error("RSVP error", error);
      setServerError("Hubo un problema. ¡Avisale a Anabella por WhatsApp!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden fabulab-sky text-[#fff3eb] select-none">
      {/* Audio Element (/audio/Jeans.mp3 default) */}
      <audio
        ref={audioRef}
        src="/audio/Jeans.mp3"
        loop
        muted
        playsInline
        crossOrigin="anonymous"
      />

      {/* FULL-VIEWPORT 3D CORAL PARTY ISLAND */}
      <div className="fixed inset-0 z-0">
        <CoralPartyIsland
          isMobile={isMobile}
          guests={islandGuests}
          showLabels={entered}
        />
      </div>

      {/* ========================================================= */}
      {/* MINIMAL ENTRY GATE OVER THE LIVE 3D CORAL ISLAND          */}
      {/* ========================================================= */}
      {!entered && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#231526]/70 backdrop-blur-md px-6 text-center">
          <p className="text-xs sm:text-sm uppercase tracking-[0.32em] text-[#ff9fc9] mb-3">
            19 DE DICIEMBRE · 22HS
          </p>
          <h1 className="text-5xl sm:text-6xl font-light tracking-tight leading-[1.04] mb-2">
            cumple de{" "}
            <span className="block font-semibold text-[#ff9fc9]">
              Anabella 2026
            </span>
          </h1>
          <p className="text-base text-[#e7d3dc]/90 max-w-sm mt-3 mb-8 font-light">
            Menos palabras, más fiesta.
          </p>

          <button
            type="button"
            onClick={() => enterParty(true)}
            className="px-9 py-4 rounded-full bg-[#ff7aa8] text-[#231526] text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(255,122,168,0.45)] hover:bg-[#ff9fc9] transition-colors cursor-pointer"
          >
            ▶ Entrar con música
          </button>

          <button
            type="button"
            onClick={() => enterParty(false)}
            className="mt-4 text-xs uppercase tracking-[0.2em] text-[#e7d3dc]/75 hover:text-white transition-colors py-1 cursor-pointer"
          >
            entrar en silencio
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* FABULAB-STYLE MINIMAL OVERLAY UI                          */}
      {/* ========================================================= */}
      {entered && (
        <>
          {/* TOP-RIGHT STATUS & MAP LINK */}
          <header className="fixed top-5 right-6 z-20 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-[#fff3eb]/85 drop-shadow">
            <span>{`0${slide + 1}/0${TOTAL_SLIDES} · 19 DIC 22HS`}</span>
            <a
              href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ff9fc9] hover:underline underline-offset-4"
            >
              Mapa ↗
            </a>
          </header>

          {/* SUBTLE BOTTOM GRADIENT FOR MOBILE READABILITY */}
          {!cardHidden && (
            <div
              aria-hidden="true"
              className="sm:hidden fixed inset-x-0 bottom-0 h-[56vh] bg-gradient-to-t from-[#231526]/85 via-[#231526]/45 to-transparent z-10 pointer-events-none"
            />
          )}

          {cardHidden ? (
            <div className="fixed bottom-20 left-5 sm:bottom-auto sm:top-10 sm:left-12 z-20 pointer-events-auto">
              <button
                type="button"
                onClick={() => setCardHidden(false)}
                className="px-4 py-2 rounded-full bg-[#231526]/80 border border-[#ff9fc9]/50 text-xs uppercase tracking-wider text-[#ff9fc9] hover:bg-[#231526] transition-colors cursor-pointer"
              >
                ← Mostrar confirmación
              </button>
            </div>
          ) : (
            <main className="fixed bottom-20 left-5 right-5 sm:bottom-auto sm:right-auto sm:top-10 sm:left-12 z-20 sm:max-w-[27rem] pointer-events-auto">
            {slide === 0 && (
              <section aria-labelledby="slide1-title" className="space-y-4">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#fff3eb]/80 drop-shadow">
                  01 / CUMPLE DE ANABELLA
                </p>
                <h1
                  id="slide1-title"
                  className="text-4xl sm:text-[3.35rem] font-light tracking-tight leading-[1.03] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                >
                  menos palabras,
                  <span className="block font-semibold text-[#ff9fc9]">
                    más fiesta
                  </span>
                </h1>
                <div className="space-y-3 text-base sm:text-[1.1rem] text-[#fff3eb]/95 font-light leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                  <p>
                    El 19 de diciembre a las 22hs festejamos el cumple de{" "}
                    <strong className="font-medium text-white">Anabella</strong>{" "}
                    en Av. Santa Fe 2982 (Piso 5, Depto I).
                  </p>
                  <p>
                    Música para bailar, visuales, buena vibra y 5 michis
                    dando vueltas por la isla.
                  </p>
                </div>

                <div className="pt-1 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSlide(2)}
                    className="px-6 py-2.5 rounded-full bg-[#ff7aa8] text-[#231526] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#ff9fc9] transition-colors cursor-pointer"
                  >
                    Confirmar lugar →
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    className="text-xs uppercase tracking-[0.18em] text-[#ff9fc9] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Qué hay?
                  </button>
                </div>
              </section>
            )}

            {slide === 1 && (
              <section aria-labelledby="slide2-title" className="space-y-4">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#fff3eb]/80 drop-shadow">
                  02 / LA FIESTA
                </p>
                <h2
                  id="slide2-title"
                  className="text-4xl sm:text-[3.35rem] font-light tracking-tight leading-[1.03] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                >
                  la noche de
                  <span className="block font-semibold text-[#ff9fc9]">
                    Anabella
                  </span>
                </h2>
                <ul className="space-y-2.5 text-base sm:text-[1.08rem] text-[#fff3eb]/95 font-light leading-relaxed bg-[#231526]/45 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
                  <li>✨ Comida vegana &amp; traé lo que quieras tomar</li>
                  <li>💿 Boy Harsher, Depeche Mode, And One &amp; 70s/80s/90s</li>
                  <li>🎥 Proyector con visuales &amp; caño habilitado</li>
                  <li>🐾 5 michis anfitriones (🐈 🐈‍⬛ 🐱 🐈‍⬛ 😺)</li>
                </ul>
                <button
                  type="button"
                  onClick={() => setSlide(2)}
                  className="px-6 py-2.5 rounded-full bg-[#ff7aa8] text-[#231526] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#ff9fc9] transition-colors cursor-pointer"
                >
                  Confirmar asistencia →
                </button>
              </section>
            )}

            {slide === 2 && (
              <section aria-labelledby="rsvp-heading" className="space-y-4">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#fff3eb]/80 drop-shadow">
                  03 / ASISTENCIA
                </p>
                <h2
                  id="rsvp-heading"
                  className="text-4xl sm:text-[3.35rem] font-light tracking-tight leading-[1.03] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                >
                  vení a
                  <span className="block font-semibold text-[#ff9fc9]">
                    brindar juntxs
                  </span>
                </h2>
                <p className="text-base text-[#e7d3dc]/95 drop-shadow">
                  19 de Diciembre · 22hs ·{" "}
                  <a
                    href="https://maps.app.goo.gl/oVCjMs8xKNxmVFd58"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#ff9fc9] underline underline-offset-2"
                  >
                    Av. Santa Fe 2982, 5° I ↗
                  </a>
                </p>

                {enviado ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-2xl bg-[#231526]/75 backdrop-blur-md border border-[#ff9fc9]/50 p-5 space-y-2.5"
                  >
                    <p className="text-xs uppercase tracking-[0.22em] text-[#ff9fc9] font-semibold">
                      Asistencia confirmada
                    </p>
                    <p className="text-base font-medium">
                      ¡Nos vemos, {nombre.trim()}! Tu personaje ya está bailando
                      alrededor del caño en la pista 🐾
                    </p>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-[11px] text-[#e7d3dc]/70">
                        ID: KITTIE-{passCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCardHidden(true)}
                        className="px-3.5 py-1.5 rounded-full bg-[#ff7aa8]/25 border border-[#ff9fc9]/60 text-[11px] uppercase tracking-wider text-[#ff9fc9] hover:bg-[#ff7aa8]/40 transition-colors cursor-pointer"
                      >
                        Ver la isla ✨
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    aria-labelledby="rsvp-heading"
                    noValidate
                    className="space-y-3 bg-[#231526]/55 backdrop-blur-md rounded-2xl p-4 border border-white/15"
                  >
                    <p className="text-xs text-[#fff3eb]/90 leading-snug">
                      Completá estos 2 pasos para sumarte a la lista y subir tu
                      personaje a bailar en la pista ✨
                    </p>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="nombre-invitado"
                        className="text-xs uppercase tracking-wider text-[#e7d3dc]"
                      >
                        1. Tu nombre <span className="text-[#ff9fc9]">*</span>
                      </label>
                      <input
                        ref={nombreInputRef}
                        id="nombre-invitado"
                        name="nombre"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="done"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Ingresá tu nombre..."
                        value={nombre}
                        onChange={(e) => handleNombreChange(e.target.value)}
                        onBlur={handleNombreBlur}
                        aria-invalid={Boolean(nombreTouched && nombreError)}
                        aria-describedby={nombreError ? "nombre-error" : undefined}
                        className="w-full min-h-[44px] text-base px-4 py-2 rounded-full bg-[#1a0f1d]/80 border border-white/25 text-white placeholder:text-white/40 focus:border-[#ff9fc9]"
                      />
                      {nombreTouched && nombreError && (
                        <p
                          id="nombre-error"
                          role="alert"
                          className="text-xs text-[#ffb4b4] mt-0.5"
                        >
                          {nombreError}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs uppercase tracking-wider text-[#e7d3dc]">
                        2. Elegí tu personaje en la pista
                      </span>
                      <div
                        role="group"
                        aria-label="Elegir avatar en la isla"
                        className="grid grid-cols-2 gap-1.5"
                      >
                        {AVATAR_OPTIONS.map((opt) => {
                          const selected = avatar === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAvatar(opt.id)}
                              aria-pressed={selected}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] sm:text-xs transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#ff7aa8]/25 border-[#ff9fc9] text-white font-semibold"
                                  : "bg-[#1a0f1d]/70 border-white/15 text-[#e7d3dc]/85 hover:border-white/35"
                              }`}
                            >
                              <span
                                className="w-3 h-3 rounded-full shrink-0 border border-white/40"
                                style={{
                                  background: `linear-gradient(135deg, ${opt.hairColor} 50%, ${opt.accent} 50%)`,
                                }}
                              />
                              <span className="truncate">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {serverError && (
                      <p role="alert" className="text-xs text-[#ffb4b4]">
                        {serverError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[44px] rounded-full bg-[#ff7aa8] text-[#231526] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#ff9fc9] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {loading ? "Confirmando..." : "Confirmar asistencia →"}
                    </button>
                  </form>
                )}
              </section>
            )}
            </main>
          )}

          {/* LEFT / RIGHT CIRCULAR ARROWS (Just like Fabulab) */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Sección anterior"
            className="fixed bottom-5 right-16 sm:bottom-auto sm:right-auto sm:left-6 sm:top-1/2 sm:-translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/55 border border-white/20 flex items-center justify-center text-white/85 transition-colors cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Siguiente sección"
            className="fixed bottom-5 right-5 sm:bottom-auto sm:right-6 sm:top-1/2 sm:-translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/55 border border-white/20 flex items-center justify-center text-white/85 transition-colors cursor-pointer"
          >
            ›
          </button>

          {/* BOTTOM-LEFT CORAL MUSIC CIRCLE BUTTON (Just like Fabulab) */}
          <div className="fixed bottom-5 left-5 sm:left-6 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => togglePlayback(audioRef.current)}
              aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
              className="w-10 h-10 rounded-full bg-[#f8d3c0] text-[#2b1b2e] shadow-lg flex items-center justify-center text-sm font-semibold hover:bg-[#ff9fc9] transition-colors cursor-pointer"
              title={isPlaying ? "Pausar" : "Reproducir"}
            >
              {isPlaying ? "❚❚" : "♪"}
            </button>
            <button
              type="button"
              onClick={() =>
                switchTrack(
                  trackMode === "jeans" ? "classic" : "jeans",
                  audioRef.current
                )
              }
              className="px-3.5 py-1.5 rounded-full bg-black/30 hover:bg-black/50 border border-white/15 text-[11px] uppercase tracking-widest text-[#fff3eb]/90 transition-colors cursor-pointer"
              title="Cambiar tema"
            >
              {trackMode === "jeans" ? "♪ Jeans" : "♪ But Not Tonight"}
            </button>
          </div>

          {/* BOTTOM-CENTER MINIMAL EXPLORE HINT */}
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-[#fff3eb]/70 pointer-events-none">
            <span>Arrastrá la isla para explorar</span>
          </div>
        </>
      )}
    </div>
  );
}
