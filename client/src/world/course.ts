import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import {
  COURSES,
  HOLES,
  courseInfo,
  type CourseId,
  type HoleFact,
} from "../../../shared/holes.ts";

export interface Obstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface PlacedHole {
  fact: HoleFact;
  tee: THREE.Vector3;
  green: THREE.Vector3;
  points: THREE.Vector3[];
}

export interface HoleLabel {
  object: CSS2DObject;
  x: number;
  z: number;
}

export interface CourseWorld {
  holes: PlacedHole[];
  obstacles: Obstacle[];
  bounds: Bounds;
  holeLabels: HoleLabel[];
}

const LAYOUT: Record<
  CourseId,
  { ox: number; oz: number; fx: number; fz: number; lx: number; lz: number }
> = {
  mountain: { ox: 0, oz: -64, fx: 0, fz: -1, lx: 1, lz: 0 },
  valley: { ox: 86, oz: 28, fx: 1, fz: 0, lx: 0, lz: 1 },
  lake: { ox: -86, oz: 28, fx: -1, fz: 0, lx: 0, lz: 1 },
};

export function createCourse(scene: THREE.Scene): CourseWorld {
  const world = new THREE.Group();
  world.name = "course";
  scene.add(world);

  const holes = layoutHoles();
  const bounds = boundsOf(holes);
  const obstacles: Obstacle[] = [
    { minX: -15, maxX: 15, minZ: -12, maxZ: 5.5 },
    { minX: -1.6, maxX: 1.6, minZ: 30, maxZ: 33.2 },
  ];

  addGround(world, bounds);
  addFence(world, bounds);
  for (const placed of holes) addHole(world, placed);
  addPaths(world, holes);
  addClubhouse(world);
  addTrees(world, holes, bounds);
  const holeLabels = addLabels(world, holes);

  return { holes, obstacles, bounds, holeLabels };
}

function layoutHoles(): PlacedHole[] {
  const placed: PlacedHole[] = [];
  for (const course of COURSES) {
    const spec = LAYOUT[course.id];
    const holes = HOLES.filter((item) => item.course === course.id);
    let along = 0;
    let side = 0;
    let dir = 1;
    for (const fact of holes) {
      const length = 22 + fact.black * 0.04;
      const tee = point(spec, along, side);
      const green = point(spec, along, side + dir * length);
      const points = holePoints(tee, green, fact.shape);
      placed.push({ fact, tee, green, points });
      side += dir * length;
      dir *= -1;
      along += 20;
    }
  }
  return placed;
}

function point(
  spec: (typeof LAYOUT)[CourseId],
  along: number,
  side: number,
): THREE.Vector3 {
  return new THREE.Vector3(
    spec.ox + spec.fx * along + spec.lx * side,
    0,
    spec.oz + spec.fz * along + spec.lz * side,
  );
}

function holePoints(
  tee: THREE.Vector3,
  green: THREE.Vector3,
  shape: HoleFact["shape"],
): THREE.Vector3[] {
  if (shape === "straight") return [tee, green];
  const mid = tee.clone().lerp(green, 0.48);
  const dx = green.x - tee.x;
  const dz = green.z - tee.z;
  const len = Math.hypot(dx, dz) || 1;
  const bend = shape === "dogleg-left" ? 1 : -1;
  mid.x += (-dz / len) * len * 0.1 * bend;
  mid.z += (dx / len) * len * 0.1 * bend;
  return [tee, mid, green];
}

function boundsOf(holes: PlacedHole[]): Bounds {
  let minX = -40;
  let maxX = 40;
  let minZ = -20;
  let maxZ = 48;
  for (const hole of holes) {
    for (const point of hole.points) {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minZ = Math.min(minZ, point.z);
      maxZ = Math.max(maxZ, point.z);
    }
  }
  return {
    minX: minX - 26,
    maxX: maxX + 26,
    minZ: minZ - 26,
    maxZ: maxZ + 18,
  };
}

function addGround(world: THREE.Group, bounds: Bounds): void {
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshLambertMaterial({ map: grassTexture(), color: 0x8fbf78 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2);
  mesh.receiveShadow = true;
  world.add(mesh);
}

function grassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#2f7d3e";
  ctx.fillRect(0, 0, 256, 256);
  const rand = mulberry32(11);
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? "#3c9350" : "#246833";
    ctx.fillRect(rand() * 256, rand() * 256, 2, 4);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(48, 48);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addFence(world: THREE.Group, bounds: Bounds): void {
  const post = new THREE.CylinderGeometry(0.18, 0.22, 1.5, 6);
  const mat = new THREE.MeshLambertMaterial({ color: 0xefe6d4 });
  const positions: THREE.Vector3[] = [];
  const step = 8;
  for (let x = bounds.minX; x <= bounds.maxX; x += step) {
    positions.push(new THREE.Vector3(x, 0.75, bounds.minZ), new THREE.Vector3(x, 0.75, bounds.maxZ));
  }
  for (let z = bounds.minZ; z <= bounds.maxZ; z += step) {
    positions.push(new THREE.Vector3(bounds.minX, 0.75, z), new THREE.Vector3(bounds.maxX, 0.75, z));
  }
  const mesh = new THREE.InstancedMesh(post, mat, positions.length);
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  positions.forEach((position, index) => {
    dummy.position.copy(position);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  world.add(mesh);
}

function addHole(world: THREE.Group, placed: PlacedHole): void {
  const width = placed.fact.par === 3 ? 7.5 : placed.fact.par === 5 ? 11 : 9.5;
  addRibbon(world, placed.points, width, 0.05, 0x3f9a45, 0x34883c);
  addRibbon(world, placed.points, width + 3.2, 0.02, 0x2c6b34, 0x2c6b34);

  const tee = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.16, 2.5),
    new THREE.MeshLambertMaterial({ color: 0xd7e0c8 }),
  );
  tee.position.set(placed.tee.x, 0.1, placed.tee.z);
  tee.rotation.y = Math.atan2(
    placed.green.x - placed.tee.x,
    placed.green.z - placed.tee.z,
  );
  tee.receiveShadow = true;
  world.add(tee);

  const green = new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 28),
    new THREE.MeshLambertMaterial({ color: 0x9adf78 }),
  );
  green.rotation.x = -Math.PI / 2;
  green.position.set(placed.green.x, 0.12, placed.green.z);
  green.receiveShadow = true;
  world.add(green);

  const info = courseInfo(placed.fact.course);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6),
    new THREE.MeshLambertMaterial({ color: 0xf7f4ee }),
  );
  pole.position.set(placed.green.x, 1.55, placed.green.z);
  pole.castShadow = true;
  world.add(pole);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.68),
    new THREE.MeshLambertMaterial({ color: info.color, side: THREE.DoubleSide }),
  );
  flag.position.set(placed.green.x + 0.58, 2.75, placed.green.z);
  world.add(flag);

  for (const side of placed.fact.water) addBlob(world, placed, side, "water");
  for (const bunker of placed.fact.bunkers) addBlob(world, placed, bunker, "bunker");
  for (const rock of placed.fact.rocks) addBlob(world, placed, rock, "rock");
}

function addBlob(
  world: THREE.Group,
  placed: PlacedHole,
  slot: string,
  kind: "water" | "bunker" | "rock",
): void {
  const t =
    slot.startsWith("landing") ? 0.42 : slot === "front" || slot === "green-front" ? 0.9 : slot.startsWith("green") ? 0.94 : 0.62;
  const sideName = slot.endsWith("left") ? "left" : slot.endsWith("right") ? "right" : slot;
  const side = sideName === "left" ? 1 : sideName === "right" ? -1 : 0;
  const dist = kind === "water" ? 7.2 : kind === "rock" ? 6.4 : 5.2;
  const at = offsetAlong(placed.points, t, side * dist);
  if (kind === "rock") {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.35, 0),
      new THREE.MeshLambertMaterial({ color: 0x8b8882 }),
    );
    rock.position.set(at.x, 0.7, at.z);
    rock.castShadow = true;
    rock.scale.set(1, 0.72, 1.15);
    world.add(rock);
    return;
  }
  const radius = kind === "water" ? (slot === "front" ? 3.2 : 4.6) : slot === "green-front" ? 2.1 : 2.4;
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 20),
    new THREE.MeshLambertMaterial({
      color: kind === "water" ? 0x2b86b0 : 0xe4c98a,
      transparent: kind === "water",
      opacity: kind === "water" ? 0.92 : 1,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(at.x, kind === "water" ? 0.03 : 0.08, at.z);
  mesh.scale.set(1, slot === "front" ? 0.55 : 1.25, 1);
  mesh.receiveShadow = true;
  world.add(mesh);
}

function offsetAlong(points: THREE.Vector3[], t: number, side: number): THREE.Vector3 {
  const a = points[0];
  const b = points[points.length - 1];
  const pos = a.clone().lerp(b, t);
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  pos.x += (-dz / len) * side;
  pos.z += (dx / len) * side;
  return pos;
}

function addRibbon(
  world: THREE.Group,
  points: THREE.Vector3[],
  width: number,
  y: number,
  colorA: number,
  colorB: number,
): void {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const ca = new THREE.Color(colorA);
  const cb = new THREE.Color(colorB);
  for (let i = 0; i < points.length; i += 1) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * (width / 2);
    const nz = (dx / len) * (width / 2);
    const p = points[i];
    positions.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz);
    const color = i % 2 === 0 ? ca : cb;
    colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
    if (i < points.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ vertexColors: true }),
  );
  mesh.receiveShadow = true;
  world.add(mesh);
}

function addPaths(world: THREE.Group, holes: PlacedHole[]): void {
  const first = (id: CourseId) => holes.find((item) => item.fact.course === id && item.fact.hole === 1);
  const mountain = first("mountain");
  const valley = first("valley");
  const lake = first("lake");
  if (!mountain || !valley || !lake) return;
  const paths = [
    [new THREE.Vector3(0, 0, 12), new THREE.Vector3(22, 0, 8), new THREE.Vector3(22, 0, -40), mountain.tee],
    [new THREE.Vector3(8, 0, 18), valley.tee],
    [new THREE.Vector3(-8, 0, 18), lake.tee],
  ];
  for (const path of paths) addRibbon(world, path, 2.4, 0.045, 0xc6b089, 0xb79a70);
  for (let i = 0; i < holes.length - 1; i += 1) {
    if (holes[i].fact.course !== holes[i + 1].fact.course) continue;
    addRibbon(world, [holes[i].green, holes[i + 1].tee], 2.1, 0.045, 0xc6b089, 0xb79a70);
  }
}

function addClubhouse(world: THREE.Group): void {
  const wall = new THREE.MeshLambertMaterial({ color: 0xf4f0e6 });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0x234233 });
  const glass = new THREE.MeshLambertMaterial({ color: 0x9ec4d2 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x6d4c34 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(26, 5.4, 12), wall);
  body.position.set(0, 2.7, -4);
  body.castShadow = true;
  body.receiveShadow = true;
  world.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(28, 0.7, 14), roofMat);
  roof.position.set(0, 5.7, -4);
  roof.castShadow = true;
  world.add(roof);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.28, 4), roofMat);
  canopy.position.set(0, 4.15, 3.6);
  world.add(canopy);

  const windows = new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 0.2), glass);
  windows.position.set(0, 2.6, 2.05);
  world.add(windows);

  const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 0.2), wood);
  door.position.set(0, 1.3, 2.08);
  world.add(door);

  const sign = textPlane("푸른솔 포천", 512, 160, "#143528", "#f4f7f2");
  sign.scale.set(8.2, 2.2, 1);
  sign.position.set(0, 4.55, 2.2);
  world.add(sign);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 8), wall);
  wing.position.set(-15, 2, -2);
  wing.castShadow = true;
  world.add(wing);
  const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 9), roofMat);
  wingRoof.position.set(-15, 4.2, -2);
  world.add(wingRoof);

  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(14, 40),
    new THREE.MeshLambertMaterial({ color: 0xd9d3c5 }),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.03, 20);
  plaza.receiveShadow = true;
  world.add(plaza);

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.7, 0.5, 20),
    new THREE.MeshLambertMaterial({ color: 0xc8c2b4 }),
  );
  basin.position.set(0, 0.3, 31.4);
  world.add(basin);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 20),
    new THREE.MeshLambertMaterial({ color: 0x3aa0c8 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.56, 31.4);
  world.add(water);

  for (const x of [-6, 6]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.7), wood);
    bench.position.set(x, 0.45, 16);
    bench.castShadow = true;
    world.add(bench);
  }
}

function addTrees(world: THREE.Group, holes: PlacedHole[], bounds: Bounds): void {
  const rand = mulberry32(27);
  const spots: THREE.Vector3[] = [];
  for (let x = bounds.minX + 8; x < bounds.maxX - 6; x += 16) {
    for (let z = bounds.minZ + 8; z < bounds.maxZ - 6; z += 16) {
      if (rand() > 0.72) continue;
      const jitterX = x + (rand() - 0.5) * 4;
      const jitterZ = z + (rand() - 0.5) * 4;
      if (nearPath(jitterX, jitterZ, holes, 8)) continue;
      if (Math.hypot(jitterX, jitterZ - 20) < 16) continue;
      if (Math.abs(jitterX) < 18 && jitterZ > -14 && jitterZ < 8) continue;
      spots.push(new THREE.Vector3(jitterX, 0, jitterZ));
    }
  }
  const foliage = new THREE.ConeGeometry(1.35, 3.6, 7);
  const trunk = new THREE.CylinderGeometry(0.18, 0.24, 1.1, 5);
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x1d5a30 });
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2d });
  const leaves = new THREE.InstancedMesh(foliage, leafMat, spots.length);
  const trunks = new THREE.InstancedMesh(trunk, trunkMat, spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach((spot, index) => {
    const scale = 0.75 + rand() * 0.7;
    dummy.position.set(spot.x, 2.2 * scale, spot.z);
    dummy.scale.setScalar(scale);
    dummy.rotation.y = rand() * Math.PI;
    dummy.updateMatrix();
    leaves.setMatrixAt(index, dummy.matrix);
    dummy.position.set(spot.x, 0.5, spot.z);
    dummy.scale.set(1, scale, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(index, dummy.matrix);
  });
  leaves.castShadow = true;
  world.add(leaves);
  world.add(trunks);
}

function nearPath(x: number, z: number, holes: PlacedHole[], radius: number): boolean {
  for (const hole of holes) {
    for (let i = 0; i < hole.points.length - 1; i += 1) {
      if (distanceToSegment(x, z, hole.points[i], hole.points[i + 1]) < radius) return true;
    }
    if (Math.hypot(x - hole.green.x, z - hole.green.z) < radius + 1) return true;
  }
  return false;
}

function distanceToSegment(x: number, z: number, a: THREE.Vector3, b: THREE.Vector3): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / len2));
  return Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
}

function addLabels(world: THREE.Group, holes: PlacedHole[]): HoleLabel[] {
  return holes.map((placed) => {
    const info = courseInfo(placed.fact.course);
    const div = document.createElement("div");
    div.className = "hole-tag";
    div.textContent = `${info.letter}${placed.fact.hole}  PAR ${placed.fact.par}  ${placed.fact.black}m`;
    const object = new CSS2DObject(div);
    object.position.set(placed.tee.x, 2.4, placed.tee.z);
    world.add(object);
    return { object, x: placed.tee.x, z: placed.tee.z };
  });
}

function textPlane(
  text: string,
  width: number,
  height: number,
  background: string,
  foreground: string,
): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = foreground;
  ctx.font = "700 78px 'Noto Sans KR', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
}

export function collide(
  x: number,
  z: number,
  radius: number,
  obstacles: Obstacle[],
  bounds: Bounds,
): { x: number; z: number } {
  let px = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, x));
  let pz = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, z));
  for (let pass = 0; pass < 2; pass += 1) {
    for (const box of obstacles) {
      const closestX = Math.max(box.minX, Math.min(px, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(pz, box.maxZ));
      let dx = px - closestX;
      let dz = pz - closestZ;
      const dist = Math.hypot(dx, dz);
      if (dist >= radius) continue;
      if (dist === 0) {
        const left = px - box.minX;
        const right = box.maxX - px;
        const down = pz - box.minZ;
        const up = box.maxZ - pz;
        const min = Math.min(left, right, down, up);
        if (min === left) px = box.minX - radius;
        else if (min === right) px = box.maxX + radius;
        else if (min === down) pz = box.minZ - radius;
        else pz = box.maxZ + radius;
      } else {
        const push = radius - dist;
        dx /= dist;
        dz /= dist;
        px += dx * push;
        pz += dz * push;
      }
    }
  }
  return { x: px, z: pz };
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
