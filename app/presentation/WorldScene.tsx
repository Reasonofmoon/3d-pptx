"use client";

import { Environment, Float, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

const stations = [
  new THREE.Vector3(-5.2, 0, 6),
  new THREE.Vector3(-3.2, 0.2, 3.2),
  new THREE.Vector3(0.2, 0.1, 1),
  new THREE.Vector3(3.2, 0.3, -1.5),
  new THREE.Vector3(1.4, 0.2, -4.2),
  new THREE.Vector3(4.1, 0.8, -7.1),
];

function CameraRig({ active }: { active: number }) {
  const focus = stations[Math.max(0, Math.min(stations.length - 1, active - 1))] ?? stations[0];
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (active === 0) {
      targetPosition.set(0, 8.4, 15.5);
      lookAt.set(0, 0, -0.5);
    } else {
      targetPosition.copy(focus).add(new THREE.Vector3(4.7, 3.5, 6.4));
      lookAt.copy(focus).add(new THREE.Vector3(0, 0.7, 0));
    }
    const speed = 1 - Math.exp(-delta * 2.2);
    state.camera.position.lerp(targetPosition, speed);
    state.camera.lookAt(lookAt);
  });
  return null;
}

function Station({ index, active }: { index: number; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const color = ["#17d7e8", "#53f2bc", "#60a5fa", "#f6bd44", "#fb7185", "#c4b5fd"][index];

  useFrame(({ clock }) => {
    if (!group.current) return;
    const target = active ? 1.12 : 1;
    group.current.scale.lerp(new THREE.Vector3(target, target, target), 0.06);
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.18 + index) * 0.055;
  });

  return (
    <group ref={group} position={stations[index]}>
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.55, 1.8, 0.5, 8]} />
        <meshStandardMaterial color="#0b2637" metalness={0.42} roughness={0.68} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <torusGeometry args={[1.38, 0.045, 10, 72]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <Float speed={1.2 + index * 0.1} rotationIntensity={0.12} floatIntensity={0.22}>
        <mesh castShadow position={[0, 0.62, 0]}>
          <boxGeometry args={[1.8, 1.12, 1.1]} />
          <meshStandardMaterial color={active ? color : "#18394c"} metalness={0.35} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.66, 0.57]}>
          <planeGeometry args={[1.28, 0.58]} />
          <meshBasicMaterial color={active ? "#fff2c8" : "#24566a"} toneMapped={false} />
        </mesh>
      </Float>
      {active && <pointLight color={color} intensity={35} distance={6} position={[0, 1.6, 1]} />}
    </group>
  );
}

function World({ active }: { active: number }) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(-7, 0, 8), ...stations, new THREE.Vector3(5, 1, -9)]),
    [],
  );

  return (
    <>
      <ambientLight intensity={0.55} color="#87b7cc" />
      <directionalLight castShadow position={[6, 12, 8]} intensity={2.2} color="#ffe0a0" />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.62, -1]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#06131f" roughness={0.95} metalness={0.08} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 160, 0.075, 10, false]} />
        <meshBasicMaterial color="#19d9e8" toneMapped={false} />
      </mesh>
      {stations.map((_, index) => (
        <Station key={index} index={index} active={active === index + 1} />
      ))}
      <Sparkles count={90} scale={[22, 8, 24]} size={1.4} speed={0.24} color="#bcefff" opacity={0.48} />
      <Environment preset="night" />
      <CameraRig active={active} />
    </>
  );
}

export function WorldScene({ active }: { active: number }) {
  return (
    <div className="world-canvas" aria-hidden="true">
      <Canvas shadows dpr={[1, 1.6]} camera={{ position: [0, 8.4, 15.5], fov: 42 }} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <World active={active} />
        </Suspense>
      </Canvas>
    </div>
  );
}
