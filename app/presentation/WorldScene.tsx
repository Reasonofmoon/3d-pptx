"use client";

import { Environment, Float, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

const stationColors = ["#17d7e8", "#53f2bc", "#60a5fa", "#f6bd44", "#fb7185", "#c4b5fd"];
const stations = [
  new THREE.Vector3(-5.2, 0, 6),
  new THREE.Vector3(-3.2, 0.2, 3.2),
  new THREE.Vector3(0.2, 0.1, 1),
  new THREE.Vector3(3.2, 0.3, -1.5),
  new THREE.Vector3(1.4, 0.2, -4.2),
  new THREE.Vector3(4.1, 0.8, -7.1),
];

const routePoints = [new THREE.Vector3(-7, 0, 8), ...stations, new THREE.Vector3(5, 1, -9)];

function CameraRig({ active, total, curve }: { active: number; total: number; curve: THREE.CatmullRomCurve3 }) {
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const routePoint = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const progress = total <= 1 ? 0 : active / (total - 1);
    const eased = THREE.MathUtils.smoothstep(progress, 0, 1);
    curve.getPointAt(eased, routePoint);
    curve.getTangentAt(eased, tangent);

    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const orbit = Math.sin(progress * Math.PI * 5) * 1.2;
    targetPosition.copy(routePoint)
      .addScaledVector(lateral, 5.2 + orbit)
      .add(new THREE.Vector3(0, 3.7 + Math.sin(progress * Math.PI * 3) * 0.6, 3.8));
    targetLookAt.copy(routePoint).add(new THREE.Vector3(0, 0.65, 0));

    const speed = 1 - Math.exp(-delta * 1.8);
    state.camera.position.lerp(targetPosition, speed);
    const currentTarget = state.camera.userData.lookAtTarget ?? targetLookAt.clone();
    currentTarget.lerp(targetLookAt, speed);
    state.camera.userData.lookAtTarget = currentTarget;
    state.camera.lookAt(currentTarget);
  });
  return null;
}

function Station({ index, active, visited }: { index: number; active: boolean; visited: boolean }) {
  const group = useRef<THREE.Group>(null);
  const color = stationColors[index];
  const scaleTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const target = active ? 1.17 : visited ? 1.04 : 1;
    scaleTarget.setScalar(target);
    group.current.scale.lerp(scaleTarget, 1 - Math.exp(-delta * 4));
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.18 + index) * 0.055;
  });

  return (
    <group ref={group} position={stations[index]}>
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.55, 1.8, 0.5, 8]} />
        <meshStandardMaterial color={visited ? "#12384a" : "#0b2637"} metalness={0.42} roughness={0.68} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <torusGeometry args={[1.38, 0.045, 10, 72]} />
        <meshBasicMaterial color={visited ? color : "#24566a"} toneMapped={false} />
      </mesh>
      <Float speed={1.2 + index * 0.1} rotationIntensity={0.12} floatIntensity={0.22}>
        <mesh castShadow position={[0, 0.62, 0]}>
          <boxGeometry args={[1.8, 1.12 + index * 0.07, 1.1]} />
          <meshStandardMaterial color={active ? color : visited ? "#1b4b5e" : "#183243"} metalness={0.35} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.66, 0.57]}>
          <planeGeometry args={[1.28, 0.58]} />
          <meshBasicMaterial color={active ? "#fff2c8" : visited ? color : "#24566a"} toneMapped={false} />
        </mesh>
      </Float>
      {active && <pointLight color={color} intensity={42} distance={7} position={[0, 1.8, 1]} />}
    </group>
  );
}

function MovingBeacon({ active, total, curve }: { active: number; total: number; curve: THREE.CatmullRomCurve3 }) {
  const ref = useRef<THREE.Mesh>(null);
  const position = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    curve.getPointAt(total <= 1 ? 0 : active / (total - 1), position);
    ref.current.position.lerp(position.add(new THREE.Vector3(0, 0.15, 0)), 1 - Math.exp(-delta * 3));
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.14, 18, 18]} />
      <meshBasicMaterial color="#fff1bd" toneMapped={false} />
      <pointLight color="#17d7e8" intensity={20} distance={3.5} />
    </mesh>
  );
}

function World({ active, total, chapterIndex }: { active: number; total: number; chapterIndex: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(routePoints), []);

  return (
    <>
      <ambientLight intensity={0.55} color="#87b7cc" />
      <directionalLight castShadow position={[6, 12, 8]} intensity={2.2} color="#ffe0a0" />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.62, -1]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#06131f" roughness={0.95} metalness={0.08} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 220, 0.075, 10, false]} />
        <meshBasicMaterial color="#19d9e8" toneMapped={false} />
      </mesh>
      {stations.map((_, index) => (
        <Station key={index} index={index} active={chapterIndex === index} visited={chapterIndex >= index} />
      ))}
      <MovingBeacon active={active} total={total} curve={curve} />
      <Sparkles count={110} scale={[24, 9, 26]} size={1.4} speed={0.24} color="#bcefff" opacity={0.48} />
      <Environment preset="night" />
      <CameraRig active={active} total={total} curve={curve} />
    </>
  );
}

export function WorldScene({ active, total, chapterIndex }: { active: number; total: number; chapterIndex: number }) {
  return (
    <div className="world-canvas" aria-hidden="true">
      <Canvas shadows dpr={[1, 1.55]} camera={{ position: [0, 8.4, 15.5], fov: 42 }} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <World active={active} total={total} chapterIndex={chapterIndex} />
        </Suspense>
      </Canvas>
    </div>
  );
}
