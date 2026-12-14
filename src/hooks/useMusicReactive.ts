import { useEffect, useRef, useState, useCallback } from "react";

export type TrackMode = "jeans" | "classic" | "synth";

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

const TRACK_SRCS: Record<"jeans" | "classic", string> = {
  jeans: "/audio/Jeans.mp3",
  classic: "/audio/ButNotTonight.mp3",
};

// Optional live 126 BPM Coldwave Synth pattern
const BASS_STEPS_JEANS = [
  92.5, 92.5, 185.0, 92.5, 110.0, 110.0, 123.47, 110.0,
  73.42, 73.42, 146.83, 73.42, 82.41, 82.41, 164.81, 82.41,
];

const ARP_STEPS_JEANS = [
  369.99, 440.0, 554.37, 440.0, 369.99, 493.88, 554.37, 493.88,
  293.66, 369.99, 440.0, 369.99, 329.63, 440.0, 493.88, 440.0,
];

export function useMusicReactive() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>(0);

  const stepIntervalRef = useRef<number | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [trackMode, setTrackMode] = useState<TrackMode>("jeans");
  const [kickEnabled, setKickEnabled] = useState(true);
  const [arpEnabled, setArpEnabled] = useState(true);

  const kickRef = useRef(kickEnabled);
  const arpRef = useRef(arpEnabled);
  useEffect(() => {
    kickRef.current = kickEnabled;
  }, [kickEnabled]);
  useEffect(() => {
    arpRef.current = arpEnabled;
  }, [arpEnabled]);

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

      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buf;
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
    if (stepIntervalRef.current !== null) {
      window.clearInterval(stepIntervalRef.current);
      stepIntervalRef.current = null;
    }
    if (masterGainRef.current) {
      masterGainRef.current.disconnect();
      masterGainRef.current = null;
    }
  }, []);

  const playAudioFile = useCallback(
    (mode: "jeans" | "classic", audioElement: HTMLAudioElement | null) => {
      if (!audioElement) return;
      stopSynth();

      const targetSrc = TRACK_SRCS[mode];
      const currentPath = audioElement.getAttribute("src") || "";

      if (currentPath !== targetSrc) {
        audioElement.pause();
        audioElement.setAttribute("src", targetSrc);
        audioElement.load();
      }

      audioElement.muted = false;

      // Connect Web Audio analyser safely if not connected yet
      try {
        const { ctx, analyser } = ensureContext();
        if (!sourceRef.current) {
          const source = ctx.createMediaElementSource(audioElement);
          source.connect(analyser);
          sourceRef.current = source;
        }
      } catch (e) {
        console.warn("Web Audio connect note:", e);
      }

      audioElement
        .play()
        .then(() => {
          startAnalyzerLoop();
          setIsPlaying(true);
          setTrackMode(mode);
        })
        .catch((e) => console.error("Audio play failed:", e));
    },
    [ensureContext, startAnalyzerLoop, stopSynth]
  );

  const startColdwaveSynth = useCallback(() => {
    const { ctx, analyser } = ensureContext();
    stopSynth();

    const master = ctx.createGain();
    master.gain.value = 0.42;
    master.connect(analyser);
    masterGainRef.current = master;

    let step = 0;
    const stepMs = 119;

    const triggerStep = () => {
      if (!masterGainRef.current || !audioContextRef.current) return;
      const now = ctx.currentTime;
      const idx = step % 16;

      if (kickRef.current && idx % 4 === 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.11);
        gain.gain.setValueAtTime(0.65, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.15);
      }

      if (kickRef.current && (idx === 4 || idx === 12) && noiseBufferRef.current) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBufferRef.current;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1850, now);
        bp.Q.setValueAtTime(0.9, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        src.connect(bp);
        bp.connect(gain);
        gain.connect(master);
        src.start(now);
        src.stop(now + 0.15);
      }

      const bassFreq = BASS_STEPS_JEANS[idx];
      if (bassFreq > 0) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(bassFreq, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(720, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.1);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.115);
      }

      if (arpRef.current) {
        const freq = ARP_STEPS_JEANS[idx];
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc2.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 1.004, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc2.start(now);
        osc.stop(now + 0.19);
        osc2.stop(now + 0.19);
      }

      step++;
    };

    triggerStep();
    stepIntervalRef.current = window.setInterval(triggerStep, stepMs);
    startAnalyzerLoop();
    setIsPlaying(true);
    setTrackMode("synth");
  }, [ensureContext, startAnalyzerLoop, stopSynth]);

  const togglePlayback = useCallback(
    (audioElement: HTMLAudioElement | null) => {
      if (isPlaying) {
        if (trackMode === "synth") {
          stopSynth();
        } else if (audioElement) {
          audioElement.pause();
        }
        setIsPlaying(false);
        if (window.__onMusicFrame) {
          window.__onMusicFrame({ low: 0, mid: 0, high: 0, total: 0 });
        }
      } else {
        if (trackMode === "synth") {
          startColdwaveSynth();
        } else {
          playAudioFile(trackMode, audioElement);
        }
      }
    },
    [isPlaying, trackMode, playAudioFile, startColdwaveSynth, stopSynth]
  );

  const switchTrack = useCallback(
    (nextMode: TrackMode, audioElement: HTMLAudioElement | null) => {
      if (nextMode === "synth") {
        if (audioElement) audioElement.pause();
        startColdwaveSynth();
      } else {
        playAudioFile(nextMode, audioElement);
      }
    },
    [playAudioFile, startColdwaveSynth]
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
    kickEnabled,
    arpEnabled,
    setKickEnabled,
    setArpEnabled,
    startDefaultTrack: (audioElement: HTMLAudioElement | null) =>
      playAudioFile("jeans", audioElement),
    togglePlayback,
    switchTrack,
  };
}
