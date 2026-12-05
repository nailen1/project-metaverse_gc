import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, CuboidCollider, Physics, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import type { PlayerMode, PlayerState } from "../../../shared/protocol.ts";
import { CART_PAD, pose } from "../pose.ts";
import { Actor, GolfCart } from "./actors.tsx";
import { createCourse, type Obstacle } from "./course.ts";

const CAM = new THREE.Vector3();
const LOOK = new THREE.Vector3();

function cameraOffset(distance: number) {
  const yaw = pose.camYaw;
  return {
    x: distance * Math.cos(yaw) + distance * Math.sin(yaw),
    z: -distance * Math.sin(yaw) + distance * Math.cos(yaw),
  };
}

function moveBasis() {
  const offset = cameraOffset(1);
  const len = Math.hypot(offset.x, offset.z) || 1;
  const fx = -offset.x / len;
  const fz = -offset.z / len;
  return { fx, fz, rx: fz, rz: -fx };
}

const PROPS: Array<{ id: string; kind: "bucket" | "cone" | "flag"; position: [number, number, number]; color: string }> = [
  { id: "bucket-a", kind: "bucket", position: [6.2, 0.45, 15.2], color: "#f4a261" },
  { id: "bucket-b", kind: "bucket", position: [10.2, 0.45, 16.4], color: "#e9c46a" },
  { id: "cone-a", kind: "cone", position: [5.2, 0.4, 20.2], color: "#f25c54" },
  { id: "cone-b", kind: "cone", position: [11.2, 0.4, 19.4], color: "#f25c54" },
  { id: "flag", kind: "flag", position: [8, 0.9, 21.5], color: "#1f6b45" },
];

export interface MoveKeys {
  x: number;
  z: number;
  run: boolean;
  jump: boolean;
  interact: boolean;
}

export function Scene({
  self,
  others,
  bubbles,
  keys,
  onMode,
}: {
  self: PlayerState;
  others: PlayerState[];
  bubbles: Record<string, string>;
  keys: MutableRefObject<MoveKeys>;
  onMode: (mode: PlayerMode) => void;
}) {
  const built = useMemo(() => {
    const holder = new THREE.Scene();
    const world = createCourse(holder);
    const group = holder.getObjectByName("course");
    if (!group) throw new Error("course missing");
    holder.remove(group);
    return { world, group };
  }, []);

  return (
    <>
      <color attach="background" args={["#b7d4ea"]} />
      <fog attach="fog" args={["#c5dfc8", 90, 280]} />
      <hemisphereLight args={["#d7ecff", "#3d6a3a", 0.9]} />
      <directionalLight position={[24, 36, 12]} intensity={1.35} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Labels />
      <FollowCamera />
      <primitive object={built.group} />
      <Physics gravity={[0, -12, 0]}>
        <RigidBody type="fixed" colliders={false} position={[0, -0.5, 0]} friction={1}>
          <CuboidCollider args={[450, 0.5, 450]} />
        </RigidBody>
        {built.world.obstacles.map((box) => (
          <Wall key={`${box.minX}:${box.minZ}`} box={box} />
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CART_PAD.x, 0.02, CART_PAD.z]} receiveShadow>
          <circleGeometry args={[2.4, 24]} />
          <meshLambertMaterial color="#d7e4c8" />
        </mesh>
        <Html position={[CART_PAD.x, 1.6, CART_PAD.z]} center sprite>
          <div className="nameplate">카트 · E</div>
        </Html>
        {self.mode === "walk" ? (
          <group position={[CART_PAD.x, 0, CART_PAD.z]}>
            <GolfCart color="#f6f3ea" speed={0} />
          </group>
        ) : null}
        {PROPS.map((item) => (
          <Knockable key={item.id} item={item} />
        ))}
        <LocalPlayer key={self.mode} self={self} keys={keys} bubble={bubbles[self.id] ?? ""} onMode={onMode} />
      </Physics>
      {others.map((player) => (
        <RemotePlayer key={player.id} player={player} bubble={bubbles[player.id] ?? ""} />
      ))}
    </>
  );
}

function Wall({ box }: { box: Obstacle }) {
  const width = box.maxX - box.minX;
  const depth = box.maxZ - box.minZ;
  return (
    <RigidBody type="fixed" colliders={false} position={[(box.minX + box.maxX) / 2, 1.2, (box.minZ + box.maxZ) / 2]}>
      <CuboidCollider args={[width / 2, 1.2, depth / 2]} />
    </RigidBody>
  );
}

function Knockable({ item }: { item: (typeof PROPS)[number] }) {
  return (
    <RigidBody position={item.position} colliders={false} restitution={0.45} friction={0.6} mass={0.6}>
      {item.kind === "cone" ? (
        <>
          <CuboidCollider args={[0.16, 0.28, 0.16]} />
          <mesh castShadow>
            <coneGeometry args={[0.2, 0.55, 10]} />
            <meshLambertMaterial color={item.color} />
          </mesh>
        </>
      ) : null}
      {item.kind === "bucket" ? (
        <>
          <CuboidCollider args={[0.28, 0.22, 0.28]} />
          <mesh castShadow>
            <cylinderGeometry args={[0.26, 0.2, 0.38, 12]} />
            <meshLambertMaterial color={item.color} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshLambertMaterial color="#f7f7f2" />
          </mesh>
        </>
      ) : null}
      {item.kind === "flag" ? (
        <>
          <CuboidCollider args={[0.08, 0.7, 0.08]} />
          <mesh castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 8]} />
            <meshLambertMaterial color="#f4f1ea" />
          </mesh>
          <mesh position={[0.22, 0.4, 0]}>
            <boxGeometry args={[0.36, 0.22, 0.03]} />
            <meshLambertMaterial color={item.color} />
          </mesh>
        </>
      ) : null}
    </RigidBody>
  );
}

function LocalPlayer({
  self,
  keys,
  bubble,
  onMode,
}: {
  self: PlayerState;
  keys: MutableRefObject<MoveKeys>;
  bubble: string;
  onMode: (mode: PlayerMode) => void;
}) {
  const body = useRef<RapierRigidBody>(null);
  const sent = useRef(0);
  const yaw = useRef(pose.ry);
  const speed = useRef(0);
  const usedInteract = useRef(false);
  const usedJump = useRef(false);

  useFrame((_, delta) => {
    const rigid = body.current;
    if (!rigid) return;
    const wish = keys.current;
    const dt = Math.min(delta, 0.05);
    const current = rigid.linvel();
    const hopNow = wish.jump && !usedJump.current;
    if (wish.jump) usedJump.current = true;
    else usedJump.current = false;
    let moving = false;
    if (self.mode === "cart") {
      yaw.current += -wish.x * dt * 1.8;
      const target = wish.z * (wish.run ? 11 : 7.5);
      speed.current = THREE.MathUtils.damp(speed.current, target, wish.z === 0 ? 3 : 2.2, dt);
      const vx = Math.sin(yaw.current) * speed.current;
      const vz = Math.cos(yaw.current) * speed.current;
      const hop = hopNow && current.y < 1.2 && rigid.translation().y < 1.15 ? 5.4 : current.y;
      rigid.setLinvel({ x: vx, y: hop, z: vz }, true);
      rigid.setRotation(quatY(yaw.current), true);
      moving = Math.abs(speed.current) > 0.4;
    } else {
      const basis = moveBasis();
      const pace = wish.run ? 7.2 : 4.4;
      const vx = (basis.fx * wish.z + basis.rx * wish.x) * pace;
      const vz = (basis.fz * wish.z + basis.rz * wish.x) * pace;
      moving = Math.hypot(wish.x, wish.z) > 0.05;
      const place = rigid.translation();
      const grounded = place.y < 1.35 && current.y < 2;
      const hop = hopNow && grounded ? 7.4 : current.y;
      rigid.setLinvel({ x: vx, y: hop, z: vz }, true);
      if (moving) yaw.current = Math.atan2(vx, vz);
      rigid.setRotation(quatY(yaw.current), true);
      speed.current = Math.hypot(vx, vz);
    }
    const nearPad = Math.hypot(rigid.translation().x - CART_PAD.x, rigid.translation().z - CART_PAD.z) < CART_PAD.radius;
    if (wish.interact && nearPad && !usedInteract.current) {
      usedInteract.current = true;
      onMode(self.mode === "cart" ? "walk" : "cart");
    }
    if (!wish.interact) usedInteract.current = false;
    const p = rigid.translation();
    if (p.y < -1) {
      rigid.setTranslation({ x: p.x, y: self.mode === "cart" ? 0.55 : 1.15, z: p.z }, true);
      rigid.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
    pose.x = p.x;
    pose.z = p.z;
    pose.ry = yaw.current;
    pose.walking = moving;
    pose.running = wish.run;
    const now = performance.now();
    if (now - sent.current > 100) {
      sent.current = now;
      selfMove?.({ x: p.x, y: 0, z: p.z, ry: yaw.current, walking: moving, mode: pose.mode });
    }
  });

  const start: [number, number, number] = self.mode === "cart"
    ? [pose.x || self.x, 0.55, pose.z || self.z]
    : [pose.x || self.x, 1.15, pose.z || self.z];

  return (
    <RigidBody
      ref={body}
      position={start}
      colliders={false}
      lockRotations
      friction={1}
      restitution={self.mode === "cart" ? 0.25 : 0.05}
      mass={self.mode === "cart" ? 2.4 : 1.1}
      linearDamping={0.4}
      ccd
    >
      {self.mode === "cart" ? <CuboidCollider args={[0.5, 0.32, 0.72]} /> : <CapsuleCollider args={[0.36, 0.28]} />}
      <Actor mode={self.mode} color={self.color} live running={keys.current.run} />
      <NameTag name={self.nickname} color={self.color} bubble={bubble} tall={self.mode === "walk"} />
    </RigidBody>
  );
}

let selfMove: ((state: { x: number; y: number; z: number; ry: number; walking: boolean; mode: PlayerMode }) => void) | null = null;

export function bindMove(send: typeof selfMove): void {
  selfMove = send;
}

function RemotePlayer({ player, bubble }: { player: PlayerState; bubble: string }) {
  const group = useRef<THREE.Group>(null);
  const spot = useRef(new THREE.Vector3(player.x, player.mode === "cart" ? 0.4 : 0, player.z));
  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const height = player.mode === "cart" ? 0.4 : 0;
    spot.current.lerp(new THREE.Vector3(player.x, height, player.z), Math.min(1, delta * 8));
    node.position.copy(spot.current);
    node.rotation.y = player.ry;
  });
  return (
    <group ref={group}>
      <Actor mode={player.mode} color={player.color} moving={player.walking} running={false} speed={player.walking ? 4 : 0} />
      <NameTag name={player.nickname} color={player.color} bubble={bubble} tall={player.mode === "walk"} />
    </group>
  );
}

function NameTag({ name, color, bubble, tall }: { name: string; color: string; bubble: string; tall: boolean }) {
  return (
    <Html position={[0, tall ? 1.9 : 1.35, 0]} center sprite>
      <div className="nameplate" style={{ color }}>{name}</div>
      {bubble ? <div className="chat-bubble">{bubble}</div> : null}
    </Html>
  );
}

function FollowCamera() {
  const { size } = useThree();
  useFrame(({ camera }) => {
    const portrait = size.width < size.height;
    const back = (pose.mode === "cart" ? 9 : 7) * (portrait ? 0.85 : 1);
    const offset = cameraOffset(back);
    const height = (pose.mode === "cart" ? 6.2 : 5) + pose.camPitch * 6;
    CAM.set(pose.x + offset.x, height, pose.z + offset.z);
    camera.position.lerp(CAM, 0.08);
    const lift = portrait ? 0.22 : 0;
    LOOK.set(pose.x + offset.x * lift, portrait ? 0.6 : 1.1, pose.z + offset.z * lift);
    camera.lookAt(LOOK);
  });
  return null;
}

function Labels() {
  const { gl, scene, camera, size } = useThree();
  const renderer = useMemo(() => new CSS2DRenderer(), []);
  useEffect(() => {
    const el = renderer.domElement;
    el.style.position = "absolute";
    el.style.inset = "0";
    el.style.pointerEvents = "none";
    gl.domElement.parentElement?.appendChild(el);
    return () => el.remove();
  }, [gl, renderer]);
  useFrame(() => {
    renderer.setSize(size.width, size.height);
    renderer.render(scene, camera);
  });
  return null;
}

function quatY(ry: number) {
  return { x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) };
}
