import { useEffect, useRef, useState, useCallback } from "react";

export type TrackMode = "jeans" | "classic" | "industrial";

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

// Boy Harsher "Jeans" / Coldwave 126 BPM 16-step minor analog patterns (F#m)
const BASS_STEPS_JEANS = [
  92.5, 92.5, 185.0, 92.5, 110.0, 110.0, 123.47, 110.0,
  73.42, 73.42, 146.83, 73.42, 82.41, 82.41, 164.81, 82.41,
];

const ARP_STEPS_JEANS = [
  369.99, 440.0, 554.37, 440.0, 369.99, 493.88, 554.37, 493.88,
  293.66, 369.99, 440.0, 369.99, 329.63, 440.0, 493.88, 440.0,
];

const BASS_STEPS_IND = [
  65.41, 65.41, 0, 65.41, 77.78, 0, 65.41, 98.0,
  65.41, 65.41, 0, 65.41, 73.42, 0, 87.31, 77.78,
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

      // Pre-build short noise buffer for gated coldwave snare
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

  const startColdwaveSeq = useCallback(
    (variant: "jeans" | "industrial") => {
      const { ctx, analyser } = ensureContext();
      stopSynth();

      const master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(analyser);
      masterGainRef.current = master;

      let step = 0;
      const stepMs = variant === "jeans" ? 119 : 128; // ~126 BPM 16th/8th feel

      const triggerStep = () => {
        if (!masterGainRef.current || !audioContextRef.current) return;
        const now = ctx.currentTime;
        const idx = step % 16;

        // 1. Punchy EBM Kick on 0, 4, 8, 12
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

        // 2. Gated coldwave snare on 4 & 12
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

        // 3. Driving analog bassline
        const bassFreq =
          variant === "jeans" ? BASS_STEPS_JEANS[idx] : BASS_STEPS_IND[idx];
        if (bassFreq > 0) {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(bassFreq, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(variant === "jeans" ? 720 : 480, now);
          filter.frequency.exponentialRampToValueAtTime(220, now + 0.1);
          gain.gain.setValueAtTime(0.24, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + 0.115);
        }

        // 4. Glassy New-Wave / Coldwave chorus arp (every 2nd step or Jeans bright synth)
        if (arpRef.current && (variant === "jeans" || idx % 2 === 0)) {
          const freq = ARP_STEPS_JEANS[idx];
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc2.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          osc2.frequency.setValueAtTime(freq * 1.004, now);
          gain.gain.setValueAtTime(variant === "jeans" ? 0.1 : 0.05, now);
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
          startColdwaveSeq(trackMode === "industrial" ? "industrial" : "jeans");
        }
      }
    },
    [isPlaying, trackMode, startColdwaveSeq, startClassicAudio, stopSynth]
  );

  const switchTrack = useCallback(
    (nextMode: TrackMode, audioElement: HTMLAudioElement | null) => {
      if (nextMode === "classic") {
        stopSynth();
        if (audioElement) startClassicAudio(audioElement);
      } else {
        if (audioElement) audioElement.pause();
        startColdwaveSeq(nextMode);
      }
    },
    [startColdwaveSeq, startClassicAudio, stopSynth]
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
    startDefaultTrack: () => startColdwaveSeq("jeans"),
    togglePlayback,
    switchTrack,
  };
}
