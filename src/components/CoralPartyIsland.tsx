"use client";

import { useRef, useMemo, useEffect, useState, useCallback, MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { IslandGuest } from "@/lib/avatars";
import { useLowEndDevice } from "@/hooks/useMobile";

interface DancerSpec {
  id: number;
  outX: number;
  outZ: number;
  outRotY: number;
  inX: number;
  inZ: number;
  inRotY: number;
  phase: number;
  outfit: "latex" | "denim";
  accent: string;
  skin: string;
  hairColor: string;
  hairStyle: "buns" | "ponytail" | "ears" | "bob" | "ears_buns";
  role: "dj" | "pole" | "crowd";
}

function createSeededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface OverlayLabelSpec {
  key: string;
  text: string;
  variant: "dj" | "cat" | "guest";
}

interface AssignedDancer {
  spec: DancerSpec;
  label?: string;
  labelKey?: string;
  isInDanceFloor: boolean;
  isPoleDancer: boolean;
}

const CORAL_RAINBOW_COLORS = [
  "#e63973",
  "#ff7aa8",
  "#f5a3b8",
  "#fbc6ba",
  "#ffe2c6",
  "#fff4eb",
];

// 21 Party Dancers (Kittie DJ + 20 guest slots): unassigned dancers chill OUTSIDE the neon dance floor (r > 3.7);
// confirmed guests step INSIDE the bigger dance floor (r <= 3.05) and dance more enthusiastically!
const DANCERS: DancerSpec[] = [
  // 0. DJ behind booth (Kittie)
  { id: 0, outX: 0, outZ: -4.7, outRotY: 0, inX: 0, inZ: -4.7, inRotY: 0, phase: 0.0, outfit: "latex", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#ff9fc9", hairStyle: "buns", role: "dj" },
  // 1..20 Crowd dancers: outside positions (clear of trees/rocks/cats) -> inside dance floor positions
  { id: 1, outX: 3.9, outZ: 1.1, outRotY: -1.3, inX: 1.2, inZ: 0.4, inRotY: -0.6, phase: 0.5, outfit: "latex", accent: "#e63973", skin: "#f7d3c5", hairColor: "#ff9fc9", hairStyle: "ears_buns", role: "crowd" },
  { id: 2, outX: -3.9, outZ: 1.1, outRotY: 1.3, inX: -1.25, inZ: -0.6, inRotY: 0.5, phase: 0.8, outfit: "denim", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#2c1d24", hairStyle: "ears", role: "crowd" },
  { id: 3, outX: 3.4, outZ: -1.85, outRotY: -0.9, inX: 1.2, inZ: -0.8, inRotY: -0.4, phase: 1.3, outfit: "latex", accent: "#ff9fc9", skin: "#e9bfa9", hairColor: "#f7a3b8", hairStyle: "buns", role: "crowd" },
  { id: 4, outX: -3.4, outZ: -1.95, outRotY: 0.9, inX: -1.15, inZ: 0.95, inRotY: 0.4, phase: 1.7, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "bob", role: "crowd" },
  { id: 5, outX: 4.95, outZ: 0.75, outRotY: -1.4, inX: 0.1, inZ: 1.4, inRotY: -0.2, phase: 2.1, outfit: "denim", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#422733", hairStyle: "ponytail", role: "crowd" },
  { id: 6, outX: -1.45, outZ: 4.25, outRotY: 2.8, inX: -0.1, inZ: -1.25, inRotY: 0.2, phase: 2.5, outfit: "latex", accent: "#ff9fc9", skin: "#d9a78e", hairColor: "#141215", hairStyle: "buns", role: "crowd" },
  { id: 7, outX: 1.45, outZ: 4.25, outRotY: -2.8, inX: 2.35, inZ: 0.85, inRotY: -1.2, phase: 2.9, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#ffb8cf", hairStyle: "ears", role: "crowd" },
  { id: 8, outX: 0.0, outZ: 4.55, outRotY: 3.14, inX: -2.35, inZ: 0.85, inRotY: 1.2, phase: 3.4, outfit: "denim", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#23191e", hairStyle: "bob", role: "crowd" },
  { id: 9, outX: -3.85, outZ: 0.1, outRotY: 1.4, inX: 2.5, inZ: -0.4, inRotY: -1.6, phase: 3.9, outfit: "latex", accent: "#ff9fc9", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "ponytail", role: "crowd" },
  { id: 10, outX: 3.85, outZ: 0.05, outRotY: -1.4, inX: -2.5, inZ: -0.4, inRotY: 1.6, phase: 4.3, outfit: "denim", accent: "#e63973", skin: "#e9bfa9", hairColor: "#f7a3b8", hairStyle: "buns", role: "crowd" },
  { id: 11, outX: 2.1, outZ: 5.0, outRotY: -2.3, inX: 1.95, inZ: 1.95, inRotY: -2.3, phase: 4.8, outfit: "latex", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "ears", role: "crowd" },
  { id: 12, outX: -2.1, outZ: 5.0, outRotY: 2.3, inX: -1.95, inZ: 1.95, inRotY: 2.3, phase: 5.2, outfit: "denim", accent: "#ff9fc9", skin: "#d9a78e", hairColor: "#1d151b", hairStyle: "ponytail", role: "crowd" },
  { id: 13, outX: 2.75, outZ: -2.85, outRotY: -0.7, inX: 0.95, inZ: 2.65, inRotY: -2.7, phase: 5.7, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#ff9fc9", hairStyle: "bob", role: "crowd" },
  { id: 14, outX: -2.3, outZ: -3.05, outRotY: 0.7, inX: -0.95, inZ: 2.65, inRotY: 2.7, phase: 6.1, outfit: "latex", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#141215", hairStyle: "ears", role: "crowd" },
  { id: 15, outX: 0.75, outZ: 5.45, outRotY: -2.9, inX: 0.0, inZ: 2.85, inRotY: 3.1, phase: 0.3, outfit: "denim", accent: "#ff9fc9", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "ears_buns", role: "crowd" },
  { id: 16, outX: -0.75, outZ: 5.45, outRotY: 2.9, inX: 2.1, inZ: -1.7, inRotY: -0.8, phase: 1.1, outfit: "latex", accent: "#e63973", skin: "#f7d3c5", hairColor: "#f7a3b8", hairStyle: "buns", role: "crowd" },
  { id: 17, outX: 3.25, outZ: 4.85, outRotY: -2.4, inX: -2.1, inZ: -1.7, inRotY: 0.8, phase: 2.0, outfit: "latex", accent: "#ff7aa8", skin: "#e9bfa9", hairColor: "#23191e", hairStyle: "bob", role: "crowd" },
  { id: 18, outX: -3.25, outZ: 4.85, outRotY: 2.4, inX: 1.1, inZ: -2.4, inRotY: -0.4, phase: 3.1, outfit: "denim", accent: "#ff9fc9", skin: "#ffe3d8", hairColor: "#ff9fc9", hairStyle: "ears", role: "crowd" },
  { id: 19, outX: 5.75, outZ: 0.25, outRotY: -1.55, inX: -1.1, inZ: -2.4, inRotY: 0.4, phase: 4.2, outfit: "latex", accent: "#e63973", skin: "#d9a78e", hairColor: "#141215", hairStyle: "ears_buns", role: "crowd" },
  { id: 20, outX: -5.7, outZ: 0.25, outRotY: 1.55, inX: 0.0, inZ: -2.65, inRotY: 0.0, phase: 5.4, outfit: "denim", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#2c1d24", hairStyle: "bob", role: "crowd" },
];

const MICHIS = [
  { x: -4.75, y: 0.16, z: -0.35, rotY: 0.7, color: "#141215", phase: 0.4, name: "Deimos" },
  { x: 4.75, y: 0.16, z: -0.4, rotY: -0.8, color: "#141215", phase: 1.5, name: "Pastelito" },
  { x: 3.2, y: 0.16, z: 3.5, rotY: -2.4, color: "#3b2216", phase: 2.6, name: "Luisa Alberta" },
  { x: -3.0, y: 0.16, z: 3.6, rotY: 2.3, color: "#e89254", phase: 3.8, name: "Skinny" },
  { x: 2.0, y: 0.16, z: -3.9, rotY: -0.2, color: "#9c8d99", phase: 5.0, name: "Leia" },
];

function CoralRainbow({ lowQuality }: { lowQuality: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const tubularSegs = lowQuality ? 28 : 56;
  const radialSegs = lowQuality ? 5 : 8;

  useFrame(({ clock }) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    if (groupRef.current) {
      const pulse = 1 + (music.total / 255) * 0.02;
      groupRef.current.scale.setScalar(pulse);
      groupRef.current.position.y = -0.4 + Math.sin(clock.getElapsedTime() * 0.6) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.4, -14]}>
      {CORAL_RAINBOW_COLORS.map((color, idx) => {
        const radius = 14.5 - idx * 0.82;
        return (
          <mesh key={color} position={[0, 0, -idx * 0.04]}>
            <torusGeometry args={[radius, 0.44, radialSegs, tubularSegs, Math.PI]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
}

function LowPolyClouds({ lowQuality }: { lowQuality: boolean }) {
  const cloudsRef = useRef<THREE.Group>(null);

  const clouds = useMemo(() => {
    const all = [
      { pos: [-8.5, 8.8, -11] as [number, number, number], scale: 1.2 },
      { pos: [1.5, 11.4, -13] as [number, number, number], scale: 1.45 },
      { pos: [10.5, 8.4, -10] as [number, number, number], scale: 1.15 },
      { pos: [-4.2, 6.2, -9.5] as [number, number, number], scale: 0.72 },
      { pos: [4.8, 6.4, -9.5] as [number, number, number], scale: 0.78 },
    ];
    return lowQuality ? all.slice(0, 3) : all;
  }, [lowQuality]);

  useFrame(({ clock }) => {
    if (!cloudsRef.current) return;
    const t = clock.getElapsedTime();
    cloudsRef.current.children.forEach((child, i) => {
      if (!clouds[i]) return;
      child.position.x = clouds[i].pos[0] + Math.sin(t * 0.25 + i * 1.4) * 0.55;
      child.position.y = clouds[i].pos[1] + Math.cos(t * 0.35 + i) * 0.16;
    });
  });

  const detail = lowQuality ? 0 : 1;

  return (
    <group ref={cloudsRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.scale}>
          <mesh position={[0, 0.2, 0]}>
            <icosahedronGeometry args={[1.05, detail]} />
            <meshStandardMaterial color="#fff3eb" flatShading roughness={0.95} />
          </mesh>
          <mesh position={[-0.9, -0.08, 0.1]}>
            <icosahedronGeometry args={[0.75, detail]} />
            <meshStandardMaterial color="#ffe9e4" flatShading roughness={0.95} />
          </mesh>
          <mesh position={[0.95, -0.06, -0.05]}>
            <icosahedronGeometry args={[0.8, detail]} />
            <meshStandardMaterial color="#fff3eb" flatShading roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DistantMountains({ lowQuality }: { lowQuality: boolean }) {
  const peaks = useMemo(() => {
    const rand = createSeededRandom(2026);
    const arr = [];
    const count = lowQuality ? 8 : 12;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dist = 24 + rand() * 8;
      const h = 11 + rand() * 10;
      const r = 6 + rand() * 4;
      arr.push({
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist - 6,
        h,
        r,
        color: i % 2 === 0 ? "#68475d" : "#875c72",
      });
    }
    return arr;
  }, [lowQuality]);

  return (
    <group position={[0, -9.5, 0]}>
      {peaks.map((p, idx) => (
        <mesh key={idx} position={[p.x, p.h * 0.35, p.z]}>
          <coneGeometry args={[p.r, p.h, 5]} />
          <meshStandardMaterial color={p.color} flatShading roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function SakuraTree({
  position,
  scale = 1,
  lowQuality = false,
}: {
  position: [number, number, number];
  scale?: number;
  lowQuality?: boolean;
}) {
  const detail = lowQuality ? 0 : 1;
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.09, 0.16, 1.5, 6]} />
        <meshStandardMaterial color="#4e3244" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.65, 0]}>
        <icosahedronGeometry args={[0.75, detail]} />
        <meshStandardMaterial color="#f5b8c4" flatShading roughness={0.85} />
      </mesh>
      <mesh position={[-0.45, 1.4, 0.25]}>
        <icosahedronGeometry args={[0.52, detail]} />
        <meshStandardMaterial color="#ffe4ea" flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0.45, 1.45, -0.2]}>
        <icosahedronGeometry args={[0.56, detail]} />
        <meshStandardMaterial color="#f29cb0" flatShading roughness={0.85} />
      </mesh>
    </group>
  );
}

function CuteMichi({
  x,
  y,
  z,
  rotY,
  color,
  phase,
  labelKey,
  registerAnchor,
  lowQuality,
}: {
  x: number;
  y: number;
  z: number;
  rotY: number;
  color: string;
  phase: number;
  labelKey: string;
  registerAnchor: (key: string, node: THREE.Object3D | null) => void;
  lowQuality: boolean;
}) {
  const headRef = useRef<THREE.Group>(null);
  const anchorRef = useRef<THREE.Group>(null);

  useEffect(() => {
    registerAnchor(labelKey, anchorRef.current);
    return () => registerAnchor(labelKey, null);
  }, [labelKey, registerAnchor]);

  useFrame(({ clock }) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();
    if (headRef.current) {
      const beat = music.low > 10 ? (music.low / 255) * 0.28 : 0.07;
      headRef.current.rotation.z = Math.sin(t * 4.5 + phase) * beat;
      headRef.current.position.y =
        0.28 + Math.abs(Math.sin(t * 4.5 + phase)) * (beat * 0.14);
    }
  });

  const headDetail = lowQuality ? 0 : 1;

  return (
    <group position={[x, y, z]} rotation={[0, rotY, 0]}>
      {/* Body */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.24, 6]} />
        <meshStandardMaterial color={color} flatShading roughness={0.6} />
      </mesh>
      {/* Cute Coral Collar */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.02, 5, 10]} />
        <meshStandardMaterial color="#ff7aa8" emissive="#ff7aa8" emissiveIntensity={0.25} />
      </mesh>
      {/* Head + Ears */}
      <group ref={headRef} position={[0, 0.28, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.13, headDetail]} />
          <meshStandardMaterial color={color} flatShading roughness={0.6} />
        </mesh>
        <mesh position={[-0.08, 0.12, 0]} rotation={[0, 0, 0.3]}>
          <coneGeometry args={[0.045, 0.1, 4]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
        <mesh position={[0.08, 0.12, 0]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.045, 0.1, 4]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      </group>
      {/* Tail */}
      <mesh position={[0, 0.14, -0.14]} rotation={[0.7, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.24, 5]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <group ref={anchorRef} position={[0, 0.62, 0]} />
    </group>
  );
}

function PartyDancer({
  spec,
  labelKey,
  registerAnchor,
  isInDanceFloor,
  isPoleDancer,
  guestCount,
  lowQuality,
}: {
  spec: DancerSpec;
  labelKey?: string;
  registerAnchor: (key: string, node: THREE.Object3D | null) => void;
  isInDanceFloor: boolean;
  isPoleDancer: boolean;
  guestCount: number;
  lowQuality: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const anchorRef = useRef<THREE.Group>(null);
  const djStateRef = useRef({
    lastGuestCount: guestCount,
    bootedAt: -1,
    welcomeUntil: -1,
  });

  useEffect(() => {
    if (!labelKey) return;
    registerAnchor(labelKey, anchorRef.current);
    return () => registerAnchor(labelKey, null);
  }, [labelKey, registerAnchor]);

  const isLatex = spec.outfit === "latex";
  const bodyColor = isLatex ? "#0a0a0d" : "#274473";
  const roughness = isLatex ? 0.12 : 0.65;
  const metalness = isLatex ? 0.42 : 0.05;

  const initialX = isInDanceFloor || spec.role === "dj" ? spec.inX : spec.outX;
  const initialZ = isInDanceFloor || spec.role === "dj" ? spec.inZ : spec.outZ;
  const initialRotY =
    isInDanceFloor || spec.role === "dj" ? spec.inRotY : spec.outRotY;

  useFrame(({ clock }, delta) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();
    const hasAudio = music.total > 4;

    const kickEnergy = hasAudio ? music.low / 255 : 0.2;
    const midEnergy = hasAudio ? music.mid / 255 : 0.22;
    const highEnergy = hasAudio ? music.high / 255 : 0.2;

    const isDj = spec.role === "dj";

    // Kittie (DJ) choreography: greet newly added guests + periodic party hype on the dance floor
    let djGoalX = spec.inX;
    let djGoalZ = spec.inZ;
    let djGoalRotY = spec.inRotY;
    let djOnFloor = false;

    if (isDj) {
      const dj = djStateRef.current;
      if (dj.bootedAt < 0) {
        dj.bootedAt = t;
        dj.lastGuestCount = guestCount;
      } else if (guestCount !== dj.lastGuestCount) {
        if (guestCount > dj.lastGuestCount && t - dj.bootedAt > 1.8) {
          dj.welcomeUntil = t + 7.5;
        }
        dj.lastGuestCount = guestCount;
      }

      const isWelcoming = dj.welcomeUntil > t;
      const hypeCycle = t >= 14 ? (t - 14) % 24 : -1;
      const isHyping = !isWelcoming && hypeCycle >= 0 && hypeCycle < 6.5;

      if (isWelcoming) {
        djOnFloor = true;
        djGoalX = 0.95;
        djGoalZ = 0.65;
        djGoalRotY = -0.75;
      } else if (isHyping) {
        djOnFloor = true;
        const spotIdx = Math.floor((t - 14) / 24) % 3;
        if (spotIdx === 0) {
          djGoalX = 0.0;
          djGoalZ = 1.55;
          djGoalRotY = 0.0;
        } else if (spotIdx === 1) {
          djGoalX = -1.05;
          djGoalZ = 0.95;
          djGoalRotY = 0.6;
        } else {
          djGoalX = 1.05;
          djGoalZ = 0.95;
          djGoalRotY = -0.6;
        }
      }
    }

    const enthusiastic = (isInDanceFloor && !isDj) || djOnFloor;
    const speedMult = enthusiastic ? 1.25 : isDj ? 1.05 : 0.72;
    const beatPhase = t * 6.6 * speedMult + spec.phase;

    const bounce = enthusiastic
      ? Math.abs(Math.sin(beatPhase)) * (0.08 + kickEnergy * 0.34)
      : isDj
      ? Math.abs(Math.sin(beatPhase)) * (0.04 + kickEnergy * 0.2)
      : Math.abs(Math.sin(beatPhase)) * (0.015 + kickEnergy * 0.08);

    if (rootRef.current) {
      rootRef.current.position.y = 0.16 + bounce;

      if (isPoleDancer) {
        const angle = t * 1.15;
        const targetX = Math.cos(angle) * 0.55;
        const targetZ = 0.1 + Math.sin(angle) * 0.55;
        const step = Math.min(1, delta * 3.5);
        rootRef.current.position.x = THREE.MathUtils.lerp(
          rootRef.current.position.x,
          targetX,
          step
        );
        rootRef.current.position.z = THREE.MathUtils.lerp(
          rootRef.current.position.z,
          targetZ,
          step
        );
        rootRef.current.rotation.y = -angle + Math.PI * 0.5;
      } else if (isDj) {
        const curX = rootRef.current.position.x;
        const curZ = rootRef.current.position.z;
        let steerX = djGoalX;
        let steerZ = djGoalZ;

        // Route around the right side of the DJ booth so Kittie doesn't clip through it
        if (djGoalZ > -3.6 && curZ < -3.65 && Math.abs(curX) < 1.15) {
          steerX = 1.28;
          steerZ = -3.95;
        } else if (djGoalZ < -4.2 && curZ > -4.25 && Math.abs(curX) < 1.15) {
          steerX = 1.28;
          steerZ = -3.95;
        }

        const step = Math.min(1, delta * 2.4);
        rootRef.current.position.x = THREE.MathUtils.lerp(curX, steerX, step);
        rootRef.current.position.z = THREE.MathUtils.lerp(curZ, steerZ, step);
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          djGoalRotY,
          step
        );
      } else {
        const targetX = isInDanceFloor ? spec.inX : spec.outX;
        const targetZ = isInDanceFloor ? spec.inZ : spec.outZ;
        const targetRotY = isInDanceFloor ? spec.inRotY : spec.outRotY;
        const step = Math.min(1, delta * 2.8);
        rootRef.current.position.x = THREE.MathUtils.lerp(
          rootRef.current.position.x,
          targetX,
          step
        );
        rootRef.current.position.z = THREE.MathUtils.lerp(
          rootRef.current.position.z,
          targetZ,
          step
        );
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          targetRotY,
          step
        );
      }
    }

    if (torsoRef.current) {
      const torsoScale = enthusiastic ? 1.55 : isDj ? 1.0 : 0.42;
      torsoRef.current.rotation.z =
        Math.sin(beatPhase * 0.5) * (0.08 + midEnergy * 0.26) * torsoScale;
      torsoRef.current.rotation.y =
        Math.cos(beatPhase * 0.5) * (0.12 + midEnergy * 0.36) * torsoScale;
    }

    if (headRef.current) {
      const headScale = enthusiastic ? 1.45 : isDj ? 1.15 : 0.5;
      headRef.current.rotation.x =
        Math.sin(beatPhase) * (0.08 + kickEnergy * 0.22) * headScale;
      headRef.current.rotation.z =
        Math.cos(beatPhase * 0.5) * (0.06 + highEnergy * 0.18) * headScale;
    }

    if (leftArmRef.current) {
      if (isPoleDancer) {
        leftArmRef.current.rotation.z = 2.2;
        leftArmRef.current.rotation.x =
          Math.cos(beatPhase) * (0.2 + midEnergy * 0.55);
      } else if (enthusiastic) {
        // Enthusiastic raised hands / pumping overhead in the dance floor
        leftArmRef.current.rotation.z =
          1.75 + Math.sin(beatPhase + 0.5) * (0.45 + highEnergy * 0.85);
        leftArmRef.current.rotation.x =
          Math.cos(beatPhase) * (0.32 + midEnergy * 0.85);
      } else if (isDj) {
        leftArmRef.current.rotation.z =
          0.45 + Math.sin(beatPhase + 0.5) * (0.3 + highEnergy * 0.9);
        leftArmRef.current.rotation.x =
          0.35 + Math.cos(beatPhase) * (0.2 + midEnergy * 0.5);
      } else {
        // Calm groove outside the dance floor
        leftArmRef.current.rotation.z =
          0.22 + Math.sin(beatPhase + 0.5) * (0.12 + highEnergy * 0.3);
        leftArmRef.current.rotation.x =
          Math.cos(beatPhase) * (0.08 + midEnergy * 0.2);
      }
    }

    if (rightArmRef.current) {
      if (enthusiastic) {
        rightArmRef.current.rotation.z =
          -1.75 - Math.cos(beatPhase) * (0.45 + highEnergy * 0.85);
        rightArmRef.current.rotation.x =
          Math.sin(beatPhase) * (0.32 + midEnergy * 0.85);
      } else if (isDj) {
        rightArmRef.current.rotation.z =
          -0.45 - Math.cos(beatPhase) * (0.3 + highEnergy * 0.9);
        rightArmRef.current.rotation.x =
          0.35 + Math.sin(beatPhase) * (0.2 + midEnergy * 0.5);
      } else {
        rightArmRef.current.rotation.z =
          -0.22 - Math.cos(beatPhase) * (0.12 + highEnergy * 0.3);
        rightArmRef.current.rotation.x =
          Math.sin(beatPhase) * (0.08 + midEnergy * 0.2);
      }
    }
  });

  const headDetail = lowQuality ? 0 : 1;

  return (
    <group
      ref={rootRef}
      position={[initialX, 0.16, initialZ]}
      rotation={[0, initialRotY, 0]}
    >
      {/* Boots / Legs */}
      <mesh position={[-0.08, 0.22, 0]}>
        <cylinderGeometry args={[0.048, 0.042, 0.44, 6]} />
        <meshStandardMaterial color="#09090c" roughness={0.14} metalness={0.35} />
      </mesh>
      <mesh position={[0.08, 0.22, 0]}>
        <cylinderGeometry args={[0.048, 0.042, 0.44, 6]} />
        <meshStandardMaterial color="#09090c" roughness={0.14} metalness={0.35} />
      </mesh>

      {/* Articulated Upper Body */}
      <group ref={torsoRef} position={[0, 0.46, 0]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.4, 7]} />
          <meshStandardMaterial
            color={bodyColor}
            roughness={roughness}
            metalness={metalness}
            flatShading
          />
        </mesh>

        {/* Subtle Coral Harness Belt / Cross Strap */}
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.125, 0.018, 5, 10]} />
          <meshStandardMaterial
            color={spec.accent}
            emissive={spec.accent}
            emissiveIntensity={0.22}
          />
        </mesh>
        {!lowQuality && (
          <mesh position={[0, 0.25, 0]} rotation={[0.45, 0, 0.35]}>
            <torusGeometry args={[0.132, 0.014, 5, 10]} />
            <meshStandardMaterial color={spec.accent} roughness={0.3} />
          </mesh>
        )}

        {/* Choker Collar */}
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.018, 5, 10]} />
          <meshStandardMaterial color="#0a0a0d" roughness={0.15} metalness={0.4} />
        </mesh>

        {/* Left & Right Arms */}
        <mesh ref={leftArmRef} position={[-0.18, 0.33, 0]}>
          <cylinderGeometry args={[0.036, 0.032, 0.34, 6]} />
          <meshStandardMaterial color="#0b0b0e" roughness={0.14} metalness={0.35} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.18, 0.33, 0]}>
          <cylinderGeometry args={[0.036, 0.032, 0.34, 6]} />
          <meshStandardMaterial color="#0b0b0e" roughness={0.14} metalness={0.35} />
        </mesh>

        {/* Head + Cute Hair / Ears */}
        <group ref={headRef} position={[0, 0.56, 0]}>
          <mesh>
            <icosahedronGeometry args={[0.15, headDetail]} />
            <meshStandardMaterial color={spec.skin} flatShading roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.05, -0.02]}>
            <icosahedronGeometry args={[0.155, headDetail]} />
            <meshStandardMaterial color={spec.hairColor} flatShading roughness={0.7} />
          </mesh>

          {spec.hairStyle === "buns" && (
            <>
              <mesh position={[-0.12, 0.17, -0.02]}>
                <icosahedronGeometry args={[0.075, headDetail]} />
                <meshStandardMaterial color={spec.hairColor} flatShading />
              </mesh>
              <mesh position={[0.12, 0.17, -0.02]}>
                <icosahedronGeometry args={[0.075, headDetail]} />
                <meshStandardMaterial color={spec.hairColor} flatShading />
              </mesh>
            </>
          )}

          {spec.hairStyle === "ears" && (
            <>
              <mesh position={[-0.09, 0.19, 0.02]} rotation={[0, 0, 0.25]}>
                <coneGeometry args={[0.05, 0.12, 4]} />
                <meshStandardMaterial color={spec.accent} roughness={0.2} />
              </mesh>
              <mesh position={[0.09, 0.19, 0.02]} rotation={[0, 0, -0.25]}>
                <coneGeometry args={[0.05, 0.12, 4]} />
                <meshStandardMaterial color={spec.accent} roughness={0.2} />
              </mesh>
            </>
          )}

          {spec.hairStyle === "ponytail" && (
            <mesh position={[0, 0.08, -0.16]} rotation={[-0.6, 0, 0]}>
              <coneGeometry args={[0.06, 0.24, 5]} />
              <meshStandardMaterial color={spec.hairColor} flatShading />
            </mesh>
          )}

          {spec.hairStyle === "ears_buns" && (
            <>
              <mesh position={[0, 0.16, -0.13]}>
                <icosahedronGeometry args={[0.085, headDetail]} />
                <meshStandardMaterial color={spec.hairColor} flatShading />
              </mesh>
              <mesh position={[-0.09, 0.19, 0.04]} rotation={[0, 0, 0.25]}>
                <coneGeometry args={[0.05, 0.12, 4]} />
                <meshStandardMaterial color={spec.accent} roughness={0.2} />
              </mesh>
              <mesh position={[0.09, 0.19, 0.04]} rotation={[0, 0, -0.25]}>
                <coneGeometry args={[0.05, 0.12, 4]} />
                <meshStandardMaterial color={spec.accent} roughness={0.2} />
              </mesh>
            </>
          )}
        </group>
      </group>
      {labelKey && <group ref={anchorRef} position={[0, 1.46, 0]} />}
    </group>
  );
}

function FloatingIslandScene({
  isMobile,
  lowQuality,
  onDropQuality,
  assignedDancers,
  guestCount,
  showLabels,
  registerAnchor,
  anchorsRef,
  domLabelsRef,
}: {
  isMobile: boolean;
  lowQuality: boolean;
  onDropQuality: () => void;
  assignedDancers: AssignedDancer[];
  guestCount: number;
  showLabels: boolean;
  registerAnchor: (key: string, node: THREE.Object3D | null) => void;
  anchorsRef: MutableRefObject<Map<string, THREE.Object3D>>;
  domLabelsRef: MutableRefObject<Map<string, HTMLDivElement>>;
}) {
  const islandGroupRef = useRef<THREE.Group>(null);
  const stageLightRef = useRef<THREE.PointLight>(null);
  const { gl, camera, size } = useThree();
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const labelTickRef = useRef(0);

  const perfRef = useRef({
    frames: 0,
    accumDelta: 0,
    downgraded: lowQuality,
  });

  useFrame(({ clock }, delta) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();

    if (islandGroupRef.current) {
      islandGroupRef.current.position.y = Math.sin(t * 0.75) * 0.18;
    }

    if (stageLightRef.current) {
      stageLightRef.current.intensity = 2.5 + (music.low / 255) * 6.5;
    }

    // Lightweight 2D projection for crisp native HTML labels (zero React re-renders)
    if (showLabels) {
      const shouldUpdate = !lowQuality || labelTickRef.current % 2 === 0;
      labelTickRef.current += 1;
      if (shouldUpdate) {
        anchorsRef.current.forEach((anchor, key) => {
          const el = domLabelsRef.current.get(key);
          if (!el) return;
          anchor.getWorldPosition(projVec);
          projVec.project(camera);
          if (
            projVec.z > 1 ||
            projVec.x < -1.15 ||
            projVec.x > 1.15 ||
            projVec.y < -1.15 ||
            projVec.y > 1.15
          ) {
            el.style.opacity = "0";
            return;
          }
          const x = (projVec.x * 0.5 + 0.5) * size.width;
          const y = (-projVec.y * 0.5 + 0.5) * size.height;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          el.style.zIndex = String(
            Math.max(1, Math.round((1 - projVec.z) * 100))
          );
          el.style.opacity = "1";
        });
      }
    }

    // Adaptive low-end FPS watchdog on mobile
    if (isMobile && !perfRef.current.downgraded && delta < 0.25) {
      perfRef.current.frames += 1;
      perfRef.current.accumDelta += delta;
      if (perfRef.current.frames >= 50) {
        const avgDelta = perfRef.current.accumDelta / perfRef.current.frames;
        if (avgDelta > 0.025) {
          // Below ~40 FPS: step down pixel ratio & geometry detail for fluidity
          perfRef.current.downgraded = true;
          gl.setPixelRatio(0.75);
          onDropQuality();
        }
        perfRef.current.frames = 0;
        perfRef.current.accumDelta = 0;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} color="#f5d5e0" />
      <directionalLight position={[10, 14, 8]} intensity={1.7} color="#ffe0d2" />
      {!lowQuality && (
        <directionalLight position={[-10, 6, -8]} intensity={0.8} color="#9d7ca5" />
      )}
      <pointLight
        ref={stageLightRef}
        position={[0, 3.2, 0]}
        intensity={3.5}
        distance={14}
        color="#ff68a2"
      />

      <DistantMountains lowQuality={lowQuality} />
      <CoralRainbow lowQuality={lowQuality} />
      <LowPolyClouds lowQuality={lowQuality} />

      {/* FLOATING CORAL PARTY ISLAND */}
      <group ref={islandGroupRef} position={[isMobile ? 0 : 0.9, -1.0, 0]}>
        {/* Rocky Low-Poly Island Underside */}
        <mesh position={[0, -2.0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[7.2, 4.0, 9]} />
          <meshStandardMaterial color="#9c707e" flatShading roughness={0.92} />
        </mesh>

        {/* Top Coral Meadow Platform */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[7.3, 6.8, 0.34, 11]} />
          <meshStandardMaterial color="#e8bcc5" flatShading roughness={0.85} />
        </mesh>

        {/* Glossy Dark Plum/Black Center Dance Floor */}
        <mesh position={[0, 0.18, 0.1]}>
          <cylinderGeometry args={[3.45, 3.5, 0.06, lowQuality ? 18 : 28]} />
          <meshStandardMaterial color="#241322" roughness={0.18} metalness={0.3} />
        </mesh>

        {/* Coral Neon Dance Floor Rim */}
        <mesh position={[0, 0.19, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.45, 0.055, 6, lowQuality ? 26 : 42]} />
          <meshStandardMaterial
            color="#ff7aa8"
            emissive="#ff7aa8"
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* Sleek Chrome Center Pole (Caño) */}
        <mesh position={[0, 1.55, 0.1]}>
          <cylinderGeometry args={[0.045, 0.045, 2.8, lowQuality ? 8 : 12]} />
          <meshStandardMaterial color="#f5f5f7" metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh position={[0, 2.95, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.025, 6, lowQuality ? 14 : 24]} />
          <meshStandardMaterial
            color="#ff9fc9"
            emissive="#ff9fc9"
            emissiveIntensity={0.9}
          />
        </mesh>

        {/* DJ Booth (Glossy Black + Coral LED Bar) */}
        <group position={[0, 0.52, -4.15]}>
          <mesh>
            <boxGeometry args={[1.7, 0.72, 0.65]} />
            <meshStandardMaterial color="#0b0b0e" roughness={0.15} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.06, 0.34]}>
            <boxGeometry args={[1.45, 0.1, 0.04]} />
            <meshStandardMaterial
              color="#ff7aa8"
              emissive="#ff5c99"
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>

        {/* Coral Sakura Low-Poly Trees & Rocks */}
        <SakuraTree position={[-5.2, 0.15, -2.1]} scale={1.15} lowQuality={lowQuality} />
        <SakuraTree position={[5.3, 0.15, -1.6]} scale={1.2} lowQuality={lowQuality} />
        <SakuraTree position={[4.7, 0.15, 2.9]} scale={0.95} lowQuality={lowQuality} />
        <SakuraTree position={[-4.8, 0.15, 2.5]} scale={1.0} lowQuality={lowQuality} />
        <SakuraTree position={[2.3, 0.15, -5.2]} scale={1.05} lowQuality={lowQuality} />

        {/* Low-Poly Pastel Rocks */}
        <mesh position={[-3.7, 0.65, -4.6]}>
          <coneGeometry args={[0.9, 1.5, 5]} />
          <meshStandardMaterial color="#d49aa8" flatShading />
        </mesh>
        <mesh position={[3.8, 0.55, -4.3]}>
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial color="#c98099" flatShading />
        </mesh>

        {/* Audio-Reactive Dancers */}
        {assignedDancers.map(
          ({ spec, labelKey, isInDanceFloor, isPoleDancer }) => (
            <PartyDancer
              key={spec.id}
              spec={spec}
              labelKey={labelKey}
              registerAnchor={registerAnchor}
              isInDanceFloor={isInDanceFloor}
              isPoleDancer={isPoleDancer}
              guestCount={guestCount}
              lowQuality={lowQuality}
            />
          )
        )}

        {/* 5 Cute Michis */}
        {MICHIS.map((m, idx) => (
          <CuteMichi
            key={idx}
            x={m.x}
            y={m.y}
            z={m.z}
            rotY={m.rotY}
            color={m.color}
            phase={m.phase}
            labelKey={`cat-${idx}`}
            registerAnchor={registerAnchor}
            lowQuality={lowQuality}
          />
        ))}
      </group>

      <OrbitControls
        target={[isMobile ? 0 : 0.8, isMobile ? -1.9 : -0.4, 0]}
        enablePan={false}
        minDistance={9}
        maxDistance={28}
        maxPolarAngle={Math.PI * 0.54}
        minPolarAngle={Math.PI * 0.22}
        autoRotate
        autoRotateSpeed={0.35}
      />

      {!isMobile && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.42} mipmapBlur intensity={0.65} radius={0.55} />
        </EffectComposer>
      )}
    </>
  );
}

export default function CoralPartyIsland({
  isMobile = false,
  guests = [{ name: "Pablo", avatar: "bob" }],
  showLabels = false,
}: {
  isMobile?: boolean;
  guests?: IslandGuest[];
  showLabels?: boolean;
}) {
  const hardwareLowEnd = useLowEndDevice();
  const [adaptiveLow, setAdaptiveLow] = useState(false);
  const lowQuality = hardwareLowEnd || adaptiveLow;

  const anchorsRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const domLabelsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  const registerAnchor = useCallback(
    (key: string, node: THREE.Object3D | null) => {
      if (node) {
        anchorsRef.current.set(key, node);
      } else {
        anchorsRef.current.delete(key);
      }
    },
    []
  );

  const assignedDancers = useMemo<AssignedDancer[]>(() => {
    const usedIds = new Set<number>([0]);
    const assignments = new Map<
      number,
      {
        label: string;
        hairStyle?: DancerSpec["hairStyle"];
        isPoleDancer: boolean;
      }
    >();
    assignments.set(0, { label: "Kittie", isPoleDancer: false });

    const pool = DANCERS.slice(1);
    guests.forEach((guest, idx) => {
      const preferred =
        guest.avatar ||
        (guest.name.trim().toLowerCase() === "pablo" ? "bob" : null);

      let chosen = preferred
        ? pool.find((d) => !usedIds.has(d.id) && d.hairStyle === preferred)
        : undefined;

      if (!chosen) {
        chosen = pool.find((d) => !usedIds.has(d.id));
      }

      if (!chosen) return;
      usedIds.add(chosen.id);
      assignments.set(chosen.id, {
        label: guest.name,
        hairStyle: preferred ?? chosen.hairStyle,
        isPoleDancer: guests.length > 1 && idx === guests.length - 1,
      });
    });

    return DANCERS.map((d) => {
      const entry = assignments.get(d.id);
      const labelKey = entry
        ? d.id === 0
          ? "dj-0"
          : `guest-${d.id}`
        : undefined;
      return {
        spec: entry?.hairStyle ? { ...d, hairStyle: entry.hairStyle } : d,
        label: entry?.label,
        labelKey,
        isInDanceFloor: Boolean(entry && d.id !== 0),
        isPoleDancer: Boolean(entry?.isPoleDancer),
      };
    });
  }, [guests]);

  const overlayLabels = useMemo<OverlayLabelSpec[]>(() => {
    const list: OverlayLabelSpec[] = [];
    for (const item of assignedDancers) {
      if (item.label && item.labelKey) {
        list.push({
          key: item.labelKey,
          text: item.label,
          variant: item.spec.role === "dj" ? "dj" : "guest",
        });
      }
    }
    MICHIS.forEach((m, idx) => {
      list.push({
        key: `cat-${idx}`,
        text: m.name,
        variant: "cat",
      });
    });
    return list;
  }, [assignedDancers]);

  return (
    <div className="relative w-full h-full">
      <Canvas
        dpr={lowQuality ? 0.75 : isMobile ? 0.9 : [1, 1.5]}
        gl={{
          antialias: !lowQuality,
          alpha: true,
          powerPreference: lowQuality ? "default" : "high-performance",
        }}
        camera={{ position: [0, 4.8, isMobile ? 21.5 : 17.2], fov: 46 }}
        style={{ width: "100%", height: "100%" }}
      >
        <FloatingIslandScene
          isMobile={isMobile}
          lowQuality={lowQuality}
          onDropQuality={() => setAdaptiveLow(true)}
          assignedDancers={assignedDancers}
          guestCount={guests.length}
          showLabels={showLabels}
          registerAnchor={registerAnchor}
          anchorsRef={anchorsRef}
          domLabelsRef={domLabelsRef}
        />
      </Canvas>

      {showLabels && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          {overlayLabels.map((item) => (
            <div
              key={item.key}
              ref={(el) => {
                if (el) domLabelsRef.current.set(item.key, el);
                else domLabelsRef.current.delete(item.key);
              }}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                opacity: 0,
                willChange: "transform",
              }}
            >
              <span
                className={`block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full shadow-sm select-none ${
                  item.variant === "dj"
                    ? "px-2.5 py-0.5 bg-[#ff7aa8] text-[#231526] text-[11px] font-semibold border border-white/75"
                    : item.variant === "cat"
                    ? "px-2 py-0.5 bg-[#231526]/85 text-[#ff9fc9] text-[10px] font-medium border border-[#ff9fc9]/45"
                    : "px-2.5 py-0.5 bg-[#231526]/85 text-[#fff3eb] text-[11px] font-medium border border-white/35"
                }`}
              >
                {item.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
