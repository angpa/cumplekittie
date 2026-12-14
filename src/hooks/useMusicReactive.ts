import { useEffect, useRef, useState, useCallback } from "react";

export type TrackMode = "lana" | "classic" | "ocean";

export interface AudioLevels {
  low: number;
  mid: number;
  high: number;
  total: number;
}

declare global {
  interface Window {
    __onMusicFrame?: (data: AudioLevels) => void;
  }
}

// Track 1: Born to Dream (Am9 -> Fmaj7 -> Cmaj7 -> E7)
const CHORDS_BTD = [
  [220.0, 261.63, 329.63, 493.88],
  [174.61, 220.0, 261.63, 329.63],
  [130.81, 196.0, 246.94, 329.63],
  [164.81, 207.65, 246.94, 293.66],
];

// Track 3: Ocean Blvd Nocturne (Dm9 -> Bbmaj7 -> Gm7 -> A7)
const CHORDS_OCEAN = [
  [146.83, 220.0, 261.63, 329.63],
  [116.54, 174.61, 220.0, 293.66],
  [196.0, 233.08, 293.66, 349.23],
  [110.0, 164.81, 220.0, 277.18],
];

export function useMusicReactive() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>(0);

  const synthGainRef = useRef<GainNode | null>(null);
  const synthIntervalRef = useRef<number | null>(null);
  const synthOscsRef = useRef<OscillatorNode[]>([]);
  const crackleNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [trackMode, setTrackMode] = useState<TrackMode>("lana");

  const startAnalyzerLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    cancelAnimationFrame(animationFrameRef.current);
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const analyze = () => {
      analyser.getByteFrequencyData(dataArray);
      const low = dataArray.slice(0, 8).reduce((a, b) => a + b, 0) / 8;
      const mid = dataArray.slice(8, 40).reduce((a, b) => a + b, 0) / 32;
      const high = dataArray.slice(40, 80).reduce((a, b) => a + b, 0) / 40;
      const total = dataArray.reduce((a, b) => a + b, 0) / bufferLength;

      if (window.__onMusicFrame) {
        window.__onMusicFrame({ low, mid, high, total });
      }
      animationFrameRef.current = requestAnimationFrame(analyze);
    };

    analyze();
  }, []);

  const ensureContext = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
    }

    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }

    return {
      ctx: audioContextRef.current,
      analyser: analyserRef.current!,
    };
  }, []);

  const stopSynth = useCallback(() => {
    if (synthIntervalRef.current !== null) {
      window.clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    synthOscsRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    synthOscsRef.current = [];
    if (crackleNodeRef.current) {
      try {
        crackleNodeRef.current.stop();
        crackleNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      crackleNodeRef.current = null;
    }
    if (synthGainRef.current) {
      synthGainRef.current.disconnect();
      synthGainRef.current = null;
    }
  }, []);

  const startSynth = useCallback(
    (variant: "lana" | "ocean") => {
      const { ctx, analyser } = ensureContext();
      stopSynth();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 1.4);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(variant === "ocean" ? 640 : 880, ctx.currentTime);
      filter.Q.setValueAtTime(1.2, ctx.currentTime);

      masterGain.connect(filter);
      filter.connect(analyser);
      synthGainRef.current = masterGain;

      // Subtle analog vinyl crackle
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] =
          Math.random() > 0.996
            ? (Math.random() * 2 - 1) * 0.22
            : (Math.random() * 2 - 1) * 0.009;
      }
      const crackle = ctx.createBufferSource();
      crackle.buffer = noiseBuffer;
      crackle.loop = true;
      const crackleGain = ctx.createGain();
      crackleGain.gain.value = variant === "ocean" ? 0.35 : 0.24;
      crackle.connect(crackleGain);
      crackleGain.connect(analyser);
      crackle.start();
      crackleNodeRef.current = crackle;

      const chords = variant === "ocean" ? CHORDS_OCEAN : CHORDS_BTD;
      let chordIndex = 0;

      const playChord = () => {
        if (!synthGainRef.current || !audioContextRef.current) return;
        const now = ctx.currentTime;
        const notes = chords[chordIndex % chords.length];
        chordIndex++;

        synthOscsRef.current.forEach((osc) => {
          try {
            osc.stop(now + 1.0);
          } catch {
            // ignore
          }
        });
        synthOscsRef.current = [];

        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          osc.type =
            variant === "ocean"
              ? idx === 0
                ? "sine"
                : "triangle"
              : idx === 0
              ? "triangle"
              : "sawtooth";

          osc.frequency.setValueAtTime(freq * (1 + (idx - 1.5) * 0.0022), now);

          noteGain.gain.setValueAtTime(0.001, now);
          noteGain.gain.linearRampToValueAtTime(idx === 0 ? 0.3 : 0.14, now + 0.9);
          noteGain.gain.linearRampToValueAtTime(0.08, now + 3.6);
          noteGain.gain.linearRampToValueAtTime(0.001, now + 4.7);

          osc.connect(noteGain);
          noteGain.connect(masterGain);
          osc.start(now);
          synthOscsRef.current.push(osc);
        });
      };

      playChord();
      synthIntervalRef.current = window.setInterval(playChord, 4100);
      startAnalyzerLoop();
      setIsPlaying(true);
      setTrackMode(variant);
    },
    [ensureContext, startAnalyzerLoop, stopSynth]
  );

  const startClassicAudio = useCallback(
    (audioElement: HTMLAudioElement) => {
      const { ctx, analyser } = ensureContext();
      stopSynth();

      if (!sourceRef.current) {
        const source = ctx.createMediaElementSource(audioElement);
        source.connect(analyser);
        sourceRef.current = source;
      }

      audioElement.muted = false;
      audioElement
        .play()
        .then(() => {
          startAnalyzerLoop();
          setIsPlaying(true);
          setTrackMode("classic");
        })
        .catch((e) => console.log("Audio play failed:", e));
    },
    [ensureContext, startAnalyzerLoop, stopSynth]
  );

  const togglePlayback = useCallback(
    (audioElement: HTMLAudioElement | null) => {
      if (isPlaying) {
        if (trackMode === "classic" && audioElement) {
          audioElement.pause();
        } else {
          stopSynth();
        }
        setIsPlaying(false);
        if (window.__onMusicFrame) {
          window.__onMusicFrame({ low: 0, mid: 0, high: 0, total: 0 });
        }
      } else {
        if (trackMode === "classic" && audioElement) {
          startClassicAudio(audioElement);
        } else {
          startSynth(trackMode === "ocean" ? "ocean" : "lana");
        }
      }
    },
    [isPlaying, trackMode, startSynth, startClassicAudio, stopSynth]
  );

  const switchTrack = useCallback(
    (nextMode: TrackMode, audioElement: HTMLAudioElement | null) => {
      if (nextMode === "classic") {
        stopSynth();
        if (audioElement) startClassicAudio(audioElement);
      } else {
        if (audioElement) audioElement.pause();
        startSynth(nextMode);
      }
    },
    [startSynth, startClassicAudio, stopSynth]
  );

  useEffect(() => {
    return () => {
      stopSynth();
      cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopSynth]);

  return {
    isPlaying,
    trackMode,
    startLanaSynth: () => startSynth("lana"),
    togglePlayback,
    switchTrack,
  };
}
