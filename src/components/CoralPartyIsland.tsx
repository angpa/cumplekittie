"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { IslandGuest } from "@/lib/avatars";

interface DancerSpec {
  id: number;
  x: number;
  z: number;
  rotY: number;
  phase: number;
  outfit: "latex" | "denim";
  accent: string;
  skin: string;
  hairColor: string;
  hairStyle: "buns" | "ponytail" | "ears" | "bob";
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

const CORAL_RAINBOW_COLORS = [
  "#e63973",
  "#ff7aa8",
  "#f5a3b8",
  "#fbc6ba",
  "#ffe2c6",
  "#fff4eb",
];

// 15 Party Dancers combining Cute + Glossy Dark/Denim + Coral Choker/Accents
const DANCERS: DancerSpec[] = [
  // 1. DJ behind booth
  { id: 0, x: 0, z: -3.45, rotY: 0, phase: 0.0, outfit: "latex", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#ff9fc9", hairStyle: "buns", role: "dj" },
  // 2. Center pole dancer
  { id: 1, x: 0.42, z: 0.1, rotY: -0.6, phase: 0.5, outfit: "latex", accent: "#e63973", skin: "#f7d3c5", hairColor: "#1a1418", hairStyle: "ponytail", role: "pole" },
  // 3..15 Crowd dancers around the island
  { id: 2, x: -1.5, z: -0.9, rotY: 0.5, phase: 0.8, outfit: "denim", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#2c1d24", hairStyle: "ears", role: "crowd" },
  { id: 3, x: 1.6, z: -0.8, rotY: -0.4, phase: 1.3, outfit: "latex", accent: "#ff9fc9", skin: "#e9bfa9", hairColor: "#f7a3b8", hairStyle: "buns", role: "crowd" },
  { id: 4, x: -2.3, z: 0.4, rotY: 0.9, phase: 1.7, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "bob", role: "crowd" },
  { id: 5, x: 2.2, z: 0.6, rotY: -0.8, phase: 2.1, outfit: "denim", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#422733", hairStyle: "ponytail", role: "crowd" },
  { id: 6, x: -1.3, z: 1.5, rotY: 2.6, phase: 2.5, outfit: "latex", accent: "#ff9fc9", skin: "#d9a78e", hairColor: "#141215", hairStyle: "buns", role: "crowd" },
  { id: 7, x: 1.3, z: 1.6, rotY: -2.5, phase: 2.9, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#ffb8cf", hairStyle: "ears", role: "crowd" },
  { id: 8, x: -0.4, z: 2.2, rotY: 3.0, phase: 3.4, outfit: "denim", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#23191e", hairStyle: "bob", role: "crowd" },
  { id: 9, x: -2.8, z: -1.2, rotY: 0.7, phase: 3.9, outfit: "latex", accent: "#ff9fc9", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "ponytail", role: "crowd" },
  { id: 10, x: 2.7, z: -1.1, rotY: -0.7, phase: 4.3, outfit: "denim", accent: "#e63973", skin: "#e9bfa9", hairColor: "#f7a3b8", hairStyle: "buns", role: "crowd" },
  { id: 11, x: 3.1, z: 1.4, rotY: -1.4, phase: 4.8, outfit: "latex", accent: "#ff7aa8", skin: "#ffe3d8", hairColor: "#141215", hairStyle: "ears", role: "crowd" },
  { id: 12, x: -3.1, z: 1.6, rotY: 1.4, phase: 5.2, outfit: "denim", accent: "#ff9fc9", skin: "#d9a78e", hairColor: "#1d151b", hairStyle: "ponytail", role: "crowd" },
  { id: 13, x: 0.7, z: -1.6, rotY: -0.2, phase: 5.7, outfit: "latex", accent: "#e63973", skin: "#ffe3d8", hairColor: "#ff9fc9", hairStyle: "bob", role: "crowd" },
  { id: 14, x: -0.9, z: -1.7, rotY: 0.3, phase: 6.1, outfit: "latex", accent: "#ff7aa8", skin: "#f7d3c5", hairColor: "#141215", hairStyle: "ears", role: "crowd" },
];

const MICHIS = [
  { x: -3.6, y: 0.16, z: -0.2, rotY: 0.7, color: "#141215", phase: 0.4, name: "Deimos" },
  { x: 3.6, y: 0.16, z: -0.3, rotY: -0.8, color: "#141215", phase: 1.5, name: "Pastelio" },
  { x: 2.4, y: 0.16, z: 2.6, rotY: -2.4, color: "#3b2216", phase: 2.6, name: "Luisa Alberta" },
  { x: -2.2, y: 0.16, z: 2.7, rotY: 2.3, color: "#e89254", phase: 3.8, name: "Skinny" },
  { x: 1.5, y: 0.16, z: -2.9, rotY: -0.2, color: "#9c8d99", phase: 5.0, name: "Leia" },
];

function CoralRainbow() {
  const groupRef = useRef<THREE.Group>(null);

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
            <torusGeometry args={[radius, 0.44, 8, 64, Math.PI]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
}

function LowPolyClouds() {
  const cloudsRef = useRef<THREE.Group>(null);

  const clouds = useMemo(
    () => [
      { pos: [-8.5, 8.8, -11] as [number, number, number], scale: 1.2 },
      { pos: [1.5, 11.4, -13] as [number, number, number], scale: 1.45 },
      { pos: [10.5, 8.4, -10] as [number, number, number], scale: 1.15 },
      { pos: [-4.2, 6.2, -9.5] as [number, number, number], scale: 0.72 },
      { pos: [4.8, 6.4, -9.5] as [number, number, number], scale: 0.78 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!cloudsRef.current) return;
    const t = clock.getElapsedTime();
    cloudsRef.current.children.forEach((child, i) => {
      child.position.x = clouds[i].pos[0] + Math.sin(t * 0.25 + i * 1.4) * 0.55;
      child.position.y = clouds[i].pos[1] + Math.cos(t * 0.35 + i) * 0.16;
    });
  });

  return (
    <group ref={cloudsRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.scale}>
          <mesh position={[0, 0.2, 0]}>
            <icosahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color="#fff3eb" flatShading roughness={0.95} />
          </mesh>
          <mesh position={[-0.9, -0.08, 0.1]}>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color="#ffe9e4" flatShading roughness={0.95} />
          </mesh>
          <mesh position={[0.95, -0.06, -0.05]}>
            <icosahedronGeometry args={[0.8, 1]} />
            <meshStandardMaterial color="#fff3eb" flatShading roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DistantMountains() {
  const peaks = useMemo(() => {
    const rand = createSeededRandom(2026);
    const arr = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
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
  }, []);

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

function SakuraTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.09, 0.16, 1.5, 6]} />
        <meshStandardMaterial color="#4e3244" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.65, 0]}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial color="#f5b8c4" flatShading roughness={0.85} />
      </mesh>
      <mesh position={[-0.45, 1.4, 0.25]}>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#ffe4ea" flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0.45, 1.45, -0.2]}>
        <icosahedronGeometry args={[0.56, 1]} />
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
  name,
  showLabel,
}: {
  x: number;
  y: number;
  z: number;
  rotY: number;
  color: string;
  phase: number;
  name: string;
  showLabel: boolean;
}) {
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();
    if (headRef.current) {
      const beat = music.low > 10 ? (music.low / 255) * 0.28 : 0.07;
      headRef.current.rotation.z = Math.sin(t * 4.5 + phase) * beat;
      headRef.current.position.y = 0.28 + Math.abs(Math.sin(t * 4.5 + phase)) * (beat * 0.14);
    }
  });

  return (
    <group position={[x, y, z]} rotation={[0, rotY, 0]}>
      {/* Body */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.24, 7]} />
        <meshStandardMaterial color={color} flatShading roughness={0.6} />
      </mesh>
      {/* Cute Coral Collar */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.02, 6, 12]} />
        <meshStandardMaterial color="#ff7aa8" emissive="#ff7aa8" emissiveIntensity={0.25} />
      </mesh>
      {/* Head + Ears */}
      <group ref={headRef} position={[0, 0.28, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.13, 1]} />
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
      {showLabel && (
        <Html
          position={[0, 0.56, 0]}
          center
          distanceFactor={12}
          zIndexRange={[5, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span className="px-2 py-0.5 rounded-full bg-[#231526]/80 text-[#ff9fc9] text-[10px] font-medium whitespace-nowrap border border-[#ff9fc9]/35 shadow-sm select-none">
            {name}
          </span>
        </Html>
      )}
    </group>
  );
}

function PartyDancer({
  spec,
  label,
  showLabel,
}: {
  spec: DancerSpec;
  label?: string;
  showLabel?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const isLatex = spec.outfit === "latex";
  const bodyColor = isLatex ? "#0a0a0d" : "#274473";
  const roughness = isLatex ? 0.12 : 0.65;
  const metalness = isLatex ? 0.42 : 0.05;

  useFrame(({ clock }) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();
    const hasAudio = music.total > 4;

    const kickEnergy = hasAudio ? music.low / 255 : 0.18;
    const midEnergy = hasAudio ? music.mid / 255 : 0.22;
    const highEnergy = hasAudio ? music.high / 255 : 0.2;

    const beatPhase = t * 6.6 + spec.phase;
    const bounce = Math.abs(Math.sin(beatPhase)) * (0.04 + kickEnergy * 0.24);

    if (rootRef.current) {
      rootRef.current.position.y = 0.16 + bounce;
      if (spec.role === "pole") {
        // Pole dancer gracefully orbits the chrome pole
        const angle = t * 1.15;
        rootRef.current.position.x = Math.cos(angle) * 0.42;
        rootRef.current.position.z = 0.1 + Math.sin(angle) * 0.42;
        rootRef.current.rotation.y = -angle + Math.PI * 0.5;
      }
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.z = Math.sin(beatPhase * 0.5) * (0.08 + midEnergy * 0.26);
      torsoRef.current.rotation.y = Math.cos(beatPhase * 0.5) * (0.1 + midEnergy * 0.35);
    }

    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(beatPhase) * (0.08 + kickEnergy * 0.22);
      headRef.current.rotation.z = Math.cos(beatPhase * 0.5) * (0.06 + highEnergy * 0.18);
    }

    if (leftArmRef.current) {
      leftArmRef.current.rotation.z =
        spec.role === "pole"
          ? 2.2
          : 0.4 + Math.sin(beatPhase + 0.5) * (0.35 + highEnergy * 1.15);
      leftArmRef.current.rotation.x = Math.cos(beatPhase) * (0.2 + midEnergy * 0.6);
    }

    if (rightArmRef.current) {
      rightArmRef.current.rotation.z =
        -0.4 - Math.cos(beatPhase) * (0.35 + highEnergy * 1.15);
      rightArmRef.current.rotation.x = Math.sin(beatPhase) * (0.2 + midEnergy * 0.6);
    }
  });

  return (
    <group
      ref={rootRef}
      position={[spec.x, 0.16, spec.z]}
      rotation={[0, spec.rotY, 0]}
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
        {/* Torso (Glossy Black Latex or Indigo Denim) */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.4, 7]} />
          <meshStandardMaterial
            color={bodyColor}
            roughness={roughness}
            metalness={metalness}
            flatShading
          />
        </mesh>

        {/* Subtle Coral Harness Belt / Cross Strap (Cute + Edgy BDSM touch) */}
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.125, 0.018, 6, 12]} />
          <meshStandardMaterial
            color={spec.accent}
            emissive={spec.accent}
            emissiveIntensity={0.22}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[0.45, 0, 0.35]}>
          <torusGeometry args={[0.132, 0.014, 6, 12]} />
          <meshStandardMaterial color={spec.accent} roughness={0.3} />
        </mesh>

        {/* Choker Collar */}
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.018, 6, 12]} />
          <meshStandardMaterial color="#0a0a0d" roughness={0.15} metalness={0.4} />
        </mesh>

        {/* Left & Right Arms (Glossy Gloves) */}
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
            <icosahedronGeometry args={[0.15, 1]} />
            <meshStandardMaterial color={spec.skin} flatShading roughness={0.65} />
          </mesh>
          {/* Hair Cap */}
          <mesh position={[0, 0.05, -0.02]}>
            <icosahedronGeometry args={[0.155, 1]} />
            <meshStandardMaterial color={spec.hairColor} flatShading roughness={0.7} />
          </mesh>

          {spec.hairStyle === "buns" && (
            <>
              <mesh position={[-0.12, 0.17, -0.02]}>
                <icosahedronGeometry args={[0.075, 1]} />
                <meshStandardMaterial color={spec.hairColor} flatShading />
              </mesh>
              <mesh position={[0.12, 0.17, -0.02]}>
                <icosahedronGeometry args={[0.075, 1]} />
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
        </group>
      </group>
      {showLabel && label && (
        <Html
          position={[0, 1.42, 0]}
          center
          distanceFactor={12}
          zIndexRange={[5, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap shadow-sm select-none ${
              spec.role === "dj"
                ? "bg-[#ff7aa8] text-[#231526] font-semibold border border-white/50"
                : "bg-[#231526]/80 text-[#fff3eb] border border-white/25"
            }`}
          >
            {label}
          </span>
        </Html>
      )}
    </group>
  );
}

function FloatingIslandScene({
  isMobile,
  guests,
  showLabels,
}: {
  isMobile: boolean;
  guests: IslandGuest[];
  showLabels: boolean;
}) {
  const islandGroupRef = useRef<THREE.Group>(null);
  const stageLightRef = useRef<THREE.PointLight>(null);

  const assignedDancers = useMemo(() => {
    const usedIds = new Set<number>([0]);
    const assignments = new Map<
      number,
      { label: string; hairStyle?: DancerSpec["hairStyle"] }
    >();
    assignments.set(0, { label: "Kittie" });

    const pool = DANCERS.slice(1);
    for (const guest of guests) {
      const preferred =
        guest.avatar ||
        (guest.name.trim().toLowerCase() === "pablo" ? "bob" : null);

      let chosen = preferred
        ? pool.find((d) => !usedIds.has(d.id) && d.hairStyle === preferred)
        : undefined;

      if (!chosen) {
        chosen = pool.find((d) => !usedIds.has(d.id));
      }

      if (!chosen) break;
      usedIds.add(chosen.id);
      assignments.set(chosen.id, {
        label: guest.name,
        hairStyle: preferred ?? chosen.hairStyle,
      });
    }

    return DANCERS.map((d) => {
      const entry = assignments.get(d.id);
      return {
        spec: entry?.hairStyle ? { ...d, hairStyle: entry.hairStyle } : d,
        label: entry?.label,
      };
    });
  }, [guests]);

  useFrame(({ clock }) => {
    const music = window.__musicData || { low: 0, mid: 0, high: 0, total: 0 };
    const t = clock.getElapsedTime();

    if (islandGroupRef.current) {
      islandGroupRef.current.position.y = Math.sin(t * 0.75) * 0.18;
    }

    if (stageLightRef.current) {
      stageLightRef.current.intensity = 2.5 + (music.low / 255) * 6.5;
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} color="#f5d5e0" />
      <directionalLight position={[10, 14, 8]} intensity={1.7} color="#ffe0d2" />
      <directionalLight position={[-10, 6, -8]} intensity={0.8} color="#9d7ca5" />
      <pointLight
        ref={stageLightRef}
        position={[0, 3.2, 0]}
        intensity={3.5}
        distance={14}
        color="#ff68a2"
      />

      <DistantMountains />
      <CoralRainbow />
      <LowPolyClouds />

      {/* FLOATING CORAL PARTY ISLAND */}
      <group ref={islandGroupRef} position={[isMobile ? 0 : 0.9, -1.0, 0]}>
        {/* Rocky Low-Poly Island Underside */}
        <mesh position={[0, -1.6, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[5.5, 3.2, 9]} />
          <meshStandardMaterial color="#9c707e" flatShading roughness={0.92} />
        </mesh>

        {/* Top Coral Meadow Platform */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[5.6, 5.2, 0.34, 11]} />
          <meshStandardMaterial color="#e8bcc5" flatShading roughness={0.85} />
        </mesh>

        {/* Glossy Dark Plum/Black Center Dance Floor */}
        <mesh position={[0, 0.18, 0.1]}>
          <cylinderGeometry args={[2.55, 2.6, 0.06, 24]} />
          <meshStandardMaterial color="#241322" roughness={0.18} metalness={0.3} />
        </mesh>

        {/* Coral Neon Dance Floor Rim */}
        <mesh position={[0, 0.19, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.55, 0.045, 8, 36]} />
          <meshStandardMaterial
            color="#ff7aa8"
            emissive="#ff7aa8"
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* Sleek Chrome Center Pole (Caño) */}
        <mesh position={[0, 1.55, 0.1]}>
          <cylinderGeometry args={[0.045, 0.045, 2.8, 12]} />
          <meshStandardMaterial color="#f5f5f7" metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh position={[0, 2.95, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.025, 8, 24]} />
          <meshStandardMaterial
            color="#ff9fc9"
            emissive="#ff9fc9"
            emissiveIntensity={0.9}
          />
        </mesh>

        {/* DJ Booth (Glossy Black + Coral LED Bar) */}
        <group position={[0, 0.52, -2.95]}>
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
        <SakuraTree position={[-4.0, 0.15, -1.6]} scale={1.1} />
        <SakuraTree position={[4.1, 0.15, -1.2]} scale={1.15} />
        <SakuraTree position={[3.6, 0.15, 2.2]} scale={0.9} />
        <SakuraTree position={[-3.7, 0.15, 1.9]} scale={0.95} />
        <SakuraTree position={[1.8, 0.15, -4.0]} scale={1.0} />

        {/* Low-Poly Pastel Rocks */}
        <mesh position={[-2.8, 0.65, -3.5]}>
          <coneGeometry args={[0.9, 1.5, 5]} />
          <meshStandardMaterial color="#d49aa8" flatShading />
        </mesh>
        <mesh position={[2.9, 0.55, -3.3]}>
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial color="#c98099" flatShading />
        </mesh>

        {/* 15 Audio-Reactive Dancers */}
        {assignedDancers.map(({ spec, label }) => (
          <PartyDancer
            key={spec.id}
            spec={spec}
            label={label}
            showLabel={showLabels}
          />
        ))}

        {/* 5 Cute Michis */}
        {MICHIS.map((m, idx) => (
          <CuteMichi key={idx} {...m} showLabel={showLabels} />
        ))}
      </group>

      <OrbitControls
        target={[isMobile ? 0 : 0.8, isMobile ? -1.7 : -0.4, 0]}
        enablePan={false}
        minDistance={8}
        maxDistance={24}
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
  return (
    <div className="w-full h-full">
      <Canvas
        dpr={isMobile ? 1 : [1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 3.8, isMobile ? 17.5 : 13.8], fov: 46 }}
        style={{ width: "100%", height: "100%" }}
      >
        <FloatingIslandScene
          isMobile={isMobile}
          guests={guests}
          showLabels={showLabels}
        />
      </Canvas>
    </div>
  );
}
