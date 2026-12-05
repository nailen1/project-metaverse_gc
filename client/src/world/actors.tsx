import { useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlayerMode } from "../../../shared/protocol.ts";
import { pose } from "../pose.ts";

export function Golfer({
  color,
  moving = false,
  running = false,
  live = false,
}: {
  color: string;
  moving?: boolean;
  running?: boolean;
  live?: boolean;
}) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const club = useRef<THREE.Group>(null);
  useFrame(() => {
    const stepping = live ? pose.walking : moving;
    const fast = live ? pose.running : running;
    const swing = stepping ? Math.sin(performance.now() / (fast ? 90 : 140)) : 0;
    if (left.current) left.current.rotation.x = swing * 0.7;
    if (right.current) right.current.rotation.x = -swing * 0.7;
    if (club.current) club.current.rotation.z = -0.4 + swing * 0.15;
  });
  return (
    <group position={[0, -0.85, 0]}>
      <mesh castShadow position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.28, 0.55, 6, 12]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh castShadow position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.24, 16, 12]} />
        <meshLambertMaterial color="#f3d2b3" />
      </mesh>
      <mesh castShadow position={[0, 1.72, 0.02]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.12, 16]} />
        <meshLambertMaterial color="#1f6b45" />
      </mesh>
      <mesh position={[0, 1.78, 0.16]}>
        <boxGeometry args={[0.34, 0.05, 0.22]} />
        <meshLambertMaterial color="#1f6b45" />
      </mesh>
      <group ref={left} position={[-0.16, 0.62, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.09, 0.32, 4, 8]} />
          <meshLambertMaterial color="#243028" />
        </mesh>
      </group>
      <group ref={right} position={[0.16, 0.62, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.09, 0.32, 4, 8]} />
          <meshLambertMaterial color="#243028" />
        </mesh>
      </group>
      <group ref={club} position={[0.32, 1.05, 0.05]}>
        <mesh castShadow position={[0.05, -0.35, 0]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
          <meshLambertMaterial color="#d8d2c8" />
        </mesh>
        <mesh castShadow position={[0.12, -0.78, 0]}>
          <boxGeometry args={[0.18, 0.06, 0.08]} />
          <meshLambertMaterial color="#c0c6cc" />
        </mesh>
      </group>
    </group>
  );
}

export function GolfCart({
  color,
  speed,
  live = false,
  chassis,
}: {
  color: string;
  speed: number;
  live?: boolean;
  chassis?: RefObject<THREE.Group | null>;
}) {
  const wheels = useRef<THREE.Group>(null);
  useFrame(() => {
    const rate = live ? (pose.walking ? 6 : 0) : speed;
    const bounce = Math.sin(performance.now() / 70) * Math.min(0.07, Math.abs(rate) * 0.012);
    if (wheels.current) wheels.current.position.y = bounce;
    if (chassis?.current) {
      chassis.current.rotation.x = Math.sin(performance.now() / 90) * Math.min(0.06, Math.abs(rate) * 0.008);
    }
  });
  const spots: Array<[number, number, number]> = [
    [-0.42, 0.18, 0.48],
    [0.42, 0.18, 0.48],
    [-0.42, 0.18, -0.48],
    [0.42, 0.18, -0.48],
  ];
  return (
    <group ref={chassis}>
      <mesh castShadow position={[0, 0.42, 0]}>
        <boxGeometry args={[0.95, 0.28, 1.45]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh castShadow position={[0, 0.62, -0.18]}>
        <boxGeometry args={[0.84, 0.22, 0.7]} />
        <meshLambertMaterial color="#f7f1e6" />
      </mesh>
      <mesh position={[0, 0.78, 0.28]}>
        <boxGeometry args={[0.7, 0.28, 0.04]} />
        <meshLambertMaterial color="#d9e7f2" transparent opacity={0.85} />
      </mesh>
      <mesh castShadow position={[0, 0.72, -0.62]}>
        <boxGeometry args={[0.9, 0.08, 0.16]} />
        <meshLambertMaterial color="#243028" />
      </mesh>
      <group ref={wheels}>
        {spots.map((position) => (
          <mesh key={position.join(",")} castShadow position={position} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 14]} />
            <meshLambertMaterial color="#243028" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Actor({
  mode,
  color,
  moving = false,
  running = false,
  speed = 0,
  live = false,
}: {
  mode: PlayerMode;
  color: string;
  moving?: boolean;
  running?: boolean;
  speed?: number;
  live?: boolean;
}) {
  if (mode === "cart") return <GolfCart color={color} speed={speed} live={live} />;
  return <Golfer color={color} moving={moving} running={running} live={live} />;
}
