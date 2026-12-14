"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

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

function StarlightDust({ isMobile }: { isMobile: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const starCount = isMobile ? 350 : 3500;

  const geometry = useMemo(() => {
    const rand = createSeededRandom(202601);
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      pos[i] = (rand() - 0.5) * 120;
      pos[i + 1] = (rand() - 0.5) * 120;
      pos[i + 2] = rand() * -140;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [starCount]);

  useFrame(() => {
    if (!ref.current || !ref.current.geometry) return;
    ref.current.rotation.z += 0.00008;

    const posArray = ref.current.geometry.attributes.position.array as Float32Array;
    const speed = isMobile ? 0.14 : 0.08;

    for (let i = 0; i < starCount * 3; i += 3) {
      posArray[i + 2] += speed;
      if (posArray[i + 2] > 5) {
        posArray[i + 2] = -140;
      }
    }

    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#f5e2b8"
        size={isMobile ? 0.22 : 0.075}
        transparent
        opacity={0.75}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function VelvetBokeh({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 160 : 650;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const rand = createSeededRandom(202602);
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = rand() * 100;
      const factor = 18 + rand() * 75;
      const speed = 0.004 + rand() / 400;
      const xFactor = -45 + rand() * 90;
      const yFactor = -45 + rand() * 90;
      const zFactor = -45 + rand() * 90;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor });
    }
    return temp;
  }, [count]);

  const lastUpdate = useRef(0);

  useFrame((state, delta) => {
    if (!mesh.current) return;

    lastUpdate.current += delta;
    if (isMobile && lastUpdate.current < 0.033) return;
    lastUpdate.current = 0;

    const music = (
      window as unknown as {
        __musicData?: { low: number; mid: number; high: number; total: number };
      }
    ).__musicData || { low: 0, mid: 0, high: 0, total: 0 };

    const t = state.clock.getElapsedTime();

    particles.forEach((particle, i) => {
      const { factor, speed, xFactor, yFactor, zFactor } = particle;
      particle.t += speed + music.low * 0.00004;
      const pt = particle.t;

      dummy.position.set(
        xFactor + Math.cos((t / 14) * factor) + (Math.sin(t * 0.6) * factor) / 14,
        yFactor + Math.sin((t / 14) * factor) + (Math.cos(t * 0.8) * factor) / 14 + Math.sin(pt) * 0.5,
        zFactor + Math.cos((t / 14) * factor) + (Math.sin(t * 1.1) * factor) / 14
      );

      dummy.position.z -= music.low * 0.04;
      if (dummy.position.z < -90) dummy.position.z = 45;

      dummy.rotation.z += music.mid * 0.00003;
      dummy.rotation.x += music.mid * 0.0001;

      const scale = 0.85 + music.high * 0.0035;
      dummy.scale.setScalar(scale);

      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });

    mesh.current.instanceMatrix.needsUpdate = true;

    const material = mesh.current.material as THREE.MeshBasicMaterial;
    const hueShift = (Math.sin(t * 0.25) * 0.5 + 0.5) * 0.14;
    const hue = (0.96 + hueShift + music.high * 0.0001) % 1;
    const light = 0.42 + Math.min(0.28, music.total * 0.0012);
    material.color.setHSL(hue, 0.72, light);
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.24, 12, 12]} />
      <meshBasicMaterial
        color="#c92a42"
        transparent
        opacity={0.42}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

export default function WarpBackground({ isMobile }: { isMobile?: boolean }) {
  const mobile = isMobile ?? false;

  return (
    <>
      <color attach="background" args={["#080306"]} />
      <StarlightDust isMobile={mobile} />
      <VelvetBokeh isMobile={mobile} />

      {!mobile && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.25} mipmapBlur intensity={1.05} radius={0.65} />
          <Vignette eskil={false} offset={0.18} darkness={0.75} />
        </EffectComposer>
      )}
    </>
  );
}
