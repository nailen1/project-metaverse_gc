import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Physics, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import type { PlayerMode, PlayerState } from "../../../shared/protocol.ts";
import { pose } from "../pose.ts";
import { createCourse, type Obstacle } from "./course.ts";

const CAM = new THREE.Vector3();
const LOOK = new THREE.Vector3();

/** Camera offset on the ground plane. Yaw 0 keeps the original diagonal. */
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

const PROPS: Array<{ id: string; position: [number, number, number]; color: string; args: [number, number, number] }> = [
  { id: "bucket", position: [7, 0.8, 16], color: "#f4a261", args: [0.8, 0.7, 0.8] },
  { id: "board", position: [-7, 1, 17], color: "#e9c46a", args: [0.35, 1.3, 0.9] },
  { id: "crate", position: [4.5, 0.7, 14], color: "#c47a4a", args: [0.7, 0.7, 0.7] },
];

export function Scene({
  self,
  others,
  bubbles,
  keys,
}: {
  self: PlayerState;
  others: PlayerState[];
  bubbles: Record<string, string>;
  keys: MutableRefObject<MoveKeys>;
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
      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" colliders="cuboid" position={[0, -0.5, 0]}>
          <mesh visible={false}>
            <boxGeometry args={[900, 1, 900]} />
          </mesh>
        </RigidBody>
        {built.world.obstacles.map((box) => (
          <Wall key={`${box.minX}:${box.minZ}`} box={box} />
        ))}
        {PROPS.map((item) => (
          <RigidBody key={item.id} position={item.position} colliders="cuboid" restitution={0.35} friction={0.8}>
            <mesh castShadow>
              <boxGeometry args={item.args} />
              <meshLambertMaterial color={item.color} />
            </mesh>
          </RigidBody>
        ))}
        <LocalPlayer self={self} keys={keys} bubble={bubbles[self.id] ?? ""} />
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
    <RigidBody type="fixed" colliders="cuboid" position={[(box.minX + box.maxX) / 2, 1.2, (box.minZ + box.maxZ) / 2]}>
      <mesh visible={false}>
        <boxGeometry args={[width, 2.4, depth]} />
      </mesh>
    </RigidBody>
  );
}

export interface MoveKeys {
  x: number;
  z: number;
  run: boolean;
}

function LocalPlayer({
  self,
  keys,
  bubble,
}: {
  self: PlayerState;
  keys: MutableRefObject<MoveKeys>;
  bubble: string;
}) {
  const body = useRef<RapierRigidBody>(null);
  const sent = useRef(0);
  const bob = useRef<THREE.Group>(null);

  useFrame(() => {
    const rigid = body.current;
    if (!rigid) return;
    const wish = keys.current;
    const speed = self.mode === "cart" ? (wish.run ? 12 : 8) : (wish.run ? 9 : 5.5);
    const basis = moveBasis();
    const vx = (basis.fx * wish.z + basis.rx * wish.x) * speed;
    const vz = (basis.fz * wish.z + basis.rz * wish.x) * speed;
    const moving = Math.hypot(wish.x, wish.z) > 0.05;
    const current = rigid.linvel();
    rigid.setLinvel({ x: vx, y: current.y, z: vz }, true);
    const ry = moving ? Math.atan2(vx, vz) : pose.ry;
    rigid.setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }, true);
    const p = rigid.translation();
    pose.x = p.x;
    pose.z = p.z;
    pose.ry = ry;
    pose.walking = moving;
    if (bob.current) bob.current.rotation.x = moving ? Math.sin(performance.now() / 160) * 0.08 : 0;
    const now = performance.now();
    if (now - sent.current > 100) {
      sent.current = now;
      selfMove?.({ x: p.x, y: 0, z: p.z, ry, walking: moving });
    }
  });

  return (
    <RigidBody
      ref={body}
      position={[self.x, 0.7, self.z]}
      colliders={self.mode === "cart" ? "cuboid" : "ball"}
      lockRotations
      linearDamping={1.2}
      friction={1}
      restitution={0.15}
      mass={1.4}
    >
      <Rider mode={self.mode} color={self.color} bob={bob} />
      <Html position={[0, 1.35, 0]} center sprite>
        <div className="nameplate" style={{ color: self.color }}>{self.nickname}</div>
        {bubble ? <div className="chat-bubble">{bubble}</div> : null}
      </Html>
    </RigidBody>
  );
}

let selfMove: ((state: { x: number; y: number; z: number; ry: number; walking: boolean }) => void) | null = null;

export function bindMove(send: typeof selfMove): void {
  selfMove = send;
}

function RemotePlayer({ player, bubble }: { player: PlayerState; bubble: string }) {
  const group = useRef<THREE.Group>(null);
  const spot = useRef(new THREE.Vector3(player.x, 0.7, player.z));
  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    spot.current.lerp(new THREE.Vector3(player.x, 0.7, player.z), Math.min(1, delta * 8));
    node.position.copy(spot.current);
    node.rotation.y = player.ry;
  });
  return (
    <group ref={group}>
      <Rider mode={player.mode} color={player.color} />
      <Html position={[0, 1.35, 0]} center sprite>
        <div className="nameplate" style={{ color: player.color }}>{player.nickname}</div>
        {bubble ? <div className="chat-bubble">{bubble}</div> : null}
      </Html>
    </group>
  );
}

function Rider({
  mode,
  color,
  bob,
}: {
  mode: PlayerMode;
  color: string;
  bob?: RefObject<THREE.Group | null>;
}) {
  const wheels: Array<[number, number, number]> = [
    [-0.38, -0.15, 0.42],
    [0.38, -0.15, 0.42],
    [-0.38, -0.15, -0.42],
    [0.38, -0.15, -0.42],
  ];
  return (
    <group ref={bob}>
      {mode === "cart" ? (
        <>
          <mesh castShadow position={[0, 0.05, 0]}>
            <boxGeometry args={[0.95, 0.32, 1.35]} />
            <meshLambertMaterial color={color} />
          </mesh>
          <mesh castShadow position={[0, 0.32, -0.12]}>
            <boxGeometry args={[0.72, 0.28, 0.5]} />
            <meshLambertMaterial color="#f7f1e6" />
          </mesh>
          {wheels.map((position) => (
            <mesh key={position.join(",")} castShadow position={position} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.16, 0.1, 12]} />
              <meshLambertMaterial color="#243028" />
            </mesh>
          ))}
        </>
      ) : (
        <>
          <mesh castShadow>
            <sphereGeometry args={[0.42, 24, 16]} />
            <meshLambertMaterial color={color} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow>
            <sphereGeometry args={[0.28, 20, 12]} />
            <meshLambertMaterial color="#f6efe4" />
          </mesh>
        </>
      )}
    </group>
  );
}

function FollowCamera() {
  const { size } = useThree();
  useFrame(({ camera }) => {
    const portrait = size.width < size.height;
    const offset = cameraOffset(portrait ? 10 : 16);
    const height = (portrait ? 8 : 12) + pose.camPitch * (portrait ? 6 : 10);
    CAM.set(pose.x + offset.x, height, pose.z + offset.z);
    camera.position.lerp(CAM, 0.08);
    const lift = portrait ? 0.22 : 0;
    LOOK.set(pose.x + offset.x * lift, portrait ? 0.4 : 1.1, pose.z + offset.z * lift);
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
