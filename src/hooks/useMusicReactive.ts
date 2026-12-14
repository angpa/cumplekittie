import { useEffect, useRef, useState, useCallback } from "react";

export type TrackMode = "jeans" | "classic";

export interface AudioLevels {
  low: number;
  mid: number;
  high: number;
  total: number;
}

declare global {
  interface Window {
    __onMusicFrame?: (data: AudioLevels) => void;
    __musicData?: AudioLevels;
  }
}

const TRACK_SRCS: Record<TrackMode, string> = {
  jeans: "/audio/Jeans.mp3",
  classic: "/audio/ButNotTonight.mp3",
};

export function useMusicReactive() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [trackMode, setTrackMode] = useState<TrackMode>("jeans");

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

      const payload = { low, mid, high, total };
      window.__musicData = payload;
      if (window.__onMusicFrame) {
        window.__onMusicFrame(payload);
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

  const playAudioFile = useCallback(
    (mode: TrackMode, audioElement: HTMLAudioElement | null) => {
      if (!audioElement) return;

      const targetSrc = TRACK_SRCS[mode];
      const currentPath = audioElement.getAttribute("src") || "";

      if (currentPath !== targetSrc) {
        audioElement.pause();
        audioElement.setAttribute("src", targetSrc);
        audioElement.load();
      }

      audioElement.muted = false;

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
    [ensureContext, startAnalyzerLoop]
  );

  const togglePlayback = useCallback(
    (audioElement: HTMLAudioElement | null) => {
      if (isPlaying) {
        if (audioElement) audioElement.pause();
        setIsPlaying(false);
        const zero = { low: 0, mid: 0, high: 0, total: 0 };
        window.__musicData = zero;
        if (window.__onMusicFrame) window.__onMusicFrame(zero);
      } else {
        playAudioFile(trackMode, audioElement);
      }
    },
    [isPlaying, trackMode, playAudioFile]
  );

  const switchTrack = useCallback(
    (nextMode: TrackMode, audioElement: HTMLAudioElement | null) => {
      playAudioFile(nextMode, audioElement);
    },
    [playAudioFile]
  );

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return {
    isPlaying,
    trackMode,
    startDefaultTrack: (audioElement: HTMLAudioElement | null) =>
      playAudioFile("jeans", audioElement),
    togglePlayback,
    switchTrack,
  };
}
