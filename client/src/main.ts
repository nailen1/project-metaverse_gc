import * as THREE from "three";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { Avatar } from "./avatar/avatar.ts";
import { Controls } from "./input/controls.ts";
import { Connection } from "./net/connection.ts";
import { courseInfo, holesFor, type CourseId } from "../../shared/holes.ts";
import type { ChatPayload, PlayerState } from "../../shared/protocol.ts";
import { collide, createCourse, type CourseWorld, type PlacedHole } from "./world/course.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#view");
const lobby = document.querySelector<HTMLElement>("#lobby");
const joinForm = document.querySelector<HTMLFormElement>("#join-form");
const nickInput = document.querySelector<HTMLInputElement>("#nick");
const joinError = document.querySelector<HTMLElement>("#join-error");
const placeEl = document.querySelector<HTMLElement>("#place");
const countEl = document.querySelector<HTMLElement>("#count");
const rosterEl = document.querySelector<HTMLElement>("#roster");
const messagesEl = document.querySelector<HTMLOListElement>("#messages");
const chatForm = document.querySelector<HTMLFormElement>("#chat-form");
const chatInput = document.querySelector<HTMLInputElement>("#chat-input");
const cardButton = document.querySelector<HTMLButtonElement>("#card-button");
const card = document.querySelector<HTMLElement>("#scorecard");
const cardClose = document.querySelector<HTMLButtonElement>("#card-close");
const cardBody = document.querySelector<HTMLElement>("#card-body");
const minimap = document.querySelector<HTMLCanvasElement>("#minimap");

if (
  !canvas || !lobby || !joinForm || !nickInput || !joinError || !placeEl || !countEl ||
  !rosterEl || !messagesEl || !chatForm || !chatInput || !cardButton || !card ||
  !cardClose || !cardBody || !minimap
) {
  throw new Error("missing ui");
}

const view: HTMLCanvasElement = canvas;
const lobbyEl: HTMLElement = lobby;
const joinErrorEl: HTMLElement = joinError;
const placeName: HTMLElement = placeEl;
const countName: HTMLElement = countEl;
const rosterName: HTMLElement = rosterEl;
const messageList: HTMLOListElement = messagesEl;
const cardPanel: HTMLElement = card;
const cardRoot: HTMLElement = cardBody;
const mapCanvas: HTMLCanvasElement = minimap;

const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = "absolute";
labelRenderer.domElement.style.inset = "0";
labelRenderer.domElement.style.pointerEvents = "none";
document.querySelector("#app")?.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb7d4ea);
scene.fog = new THREE.Fog(0xc5dfc8, 90, 280);

const camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.1, 600);
const hemi = new THREE.HemisphereLight(0xd7ecff, 0x3d6a3a, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.35);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 80;
const shadowSize = 28;
sun.shadow.camera.left = -shadowSize;
sun.shadow.camera.right = shadowSize;
sun.shadow.camera.top = shadowSize;
sun.shadow.camera.bottom = -shadowSize;
scene.add(sun, sun.target);

const world: CourseWorld = createCourse(scene);
const controls = new Controls(view);
const net = new Connection();
const avatars = new Map<string, Avatar>();

let local: Avatar | null = null;
let x = 0;
let z = 16;
let face = Math.PI;
let lastSent = 0;
let lastFrame = performance.now();

buildScorecard();
nickInput.focus();

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  joinErrorEl.textContent = "";
  net.join(nickInput.value);
});

net.onError = (message) => {
  joinErrorEl.textContent = message;
};

net.onWelcome = (welcome) => {
  lobbyEl.hidden = true;
  nickInput.blur();
  x = welcome.self.x;
  z = welcome.self.z;
  ensureAvatar(welcome.self, true);
  for (const player of welcome.players) {
    if (player.id !== welcome.self.id) ensureAvatar(player, false);
  }
  renderRoster();
  pushSystem(`${welcome.self.nickname} 님, 광장에 입장했습니다.`);
};

net.onJoin = (player) => {
  if (player.id === net.selfId) return;
  ensureAvatar(player, false);
  renderRoster();
  pushSystem(`${player.nickname} 님이 들어왔습니다.`);
};

net.onLeave = (id) => {
  const avatar = avatars.get(id);
  if (avatar) {
    scene.remove(avatar.group);
    avatars.delete(id);
  }
  renderRoster();
  pushSystem("누군가 광장을 떠났습니다.");
};

net.onMove = (state) => {
  if (state.id === net.selfId) return;
  const avatar = ensureAvatar(state, false);
  avatar.target.set(state.x, 0, state.z);
  avatar.targetRy = state.ry;
  avatar.walking = state.walking;
};

net.onSnapshot = (list) => {
  const ids = new Set(list.map((player) => player.id));
  for (const id of avatars.keys()) {
    if (!ids.has(id) && id !== net.selfId) {
      const avatar = avatars.get(id);
      if (avatar) scene.remove(avatar.group);
      avatars.delete(id);
    }
  }
  for (const player of list) {
    if (player.id === net.selfId) continue;
    const avatar = ensureAvatar(player, false);
    avatar.target.set(player.x, 0, player.z);
    avatar.targetRy = player.ry;
    avatar.walking = player.walking;
  }
  renderRoster();
};

net.onChat = (message) => {
  pushChat(message);
  const avatar = avatars.get(message.playerId);
  avatar?.setChat(message.text, performance.now());
};

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatInput.value;
  if (!text.trim()) return;
  net.chat(text);
  chatInput.value = "";
});

cardButton.addEventListener("click", () => {
  cardPanel.hidden = !cardPanel.hidden;
});
cardClose.addEventListener("click", () => {
  cardPanel.hidden = true;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(frame);

function frame(now: number): void {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (local) stepLocal(dt, now);
  for (const [id, avatar] of avatars) {
    if (id !== net.selfId) avatar.glide(dt);
    avatar.animate(now, dt);
  }
  followCamera();
  for (const label of world.holeLabels) {
    label.object.visible = Math.hypot(camera.position.x - label.x, camera.position.z - label.z) < 48;
  }
  updatePlace();
  drawMinimap();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function stepLocal(dt: number, now: number): void {
  const wish = controls.wish();
  const speed = wish.running ? 22 : 13;
  const moving = Math.hypot(wish.x, wish.z) > 0.05;
  if (moving) {
    x += wish.x * speed * dt;
    z += wish.z * speed * dt;
    face = Math.atan2(wish.x, wish.z);
  }
  const next = collide(x, z, 0.6, world.obstacles, world.bounds);
  x = next.x;
  z = next.z;
  local?.group.position.set(x, 0, z);
  if (local) {
    local.group.rotation.y = face;
    local.walking = moving;
  }
  if (now - lastSent > 100) {
    lastSent = now;
    net.move({ x, y: 0, z, ry: face, walking: moving });
  }
}

function followCamera(): void {
  const target = local?.group.position ?? new THREE.Vector3(0, 0, 16);
  const lookX = -Math.sin(controls.yaw);
  const lookZ = -Math.cos(controls.yaw);
  const dist = 11.5;
  const horiz = Math.cos(controls.pitch) * dist;
  const height = Math.sin(controls.pitch) * dist;
  camera.position.set(target.x - lookX * horiz, target.y + 1.3 + height, target.z - lookZ * horiz);
  camera.lookAt(target.x, target.y + 1.35, target.z);
  sun.position.set(target.x + 24, 36, target.z + 12);
  sun.target.position.set(target.x, 0, target.z);
  sun.target.updateMatrixWorld();
}

function ensureAvatar(player: PlayerState, isLocal: boolean): Avatar {
  let avatar = avatars.get(player.id);
  if (!avatar) {
    avatar = new Avatar(player.nickname, player.color);
    avatar.group.position.set(player.x, 0, player.z);
    avatar.target.set(player.x, 0, player.z);
    avatar.targetRy = player.ry;
    scene.add(avatar.group);
    avatars.set(player.id, avatar);
  }
  if (isLocal) local = avatar;
  return avatar;
}

function renderRoster(): void {
  const list = net.players.length ? net.players : [];
  countName.textContent = `접속 ${list.length}`;
  rosterName.replaceChildren();
  for (const player of list) {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.background = player.color;
    item.append(swatch, document.createTextNode(player.nickname));
    rosterName.append(item);
  }
}

function pushSystem(text: string): void {
  const item = document.createElement("li");
  item.className = "sys";
  item.textContent = text;
  messageList.append(item);
  messageList.scrollTop = messageList.scrollHeight;
}

function pushChat(message: ChatPayload): void {
  const item = document.createElement("li");
  const name = document.createElement("b");
  name.textContent = message.nickname;
  name.style.color = message.color;
  item.append(name, document.createTextNode(` ${message.text}`));
  messageList.append(item);
  messageList.scrollTop = messageList.scrollHeight;
}

function updatePlace(): void {
  let best: { hole: PlacedHole; distance: number } | null = null;
  for (const hole of world.holes) {
    const distance = Math.hypot(x - hole.tee.x, z - hole.tee.z);
    if (distance < 12 && (!best || distance < best.distance)) best = { hole, distance };
  }
  if (!best) {
    placeName.textContent = "클럽하우스 광장";
    return;
  }
  const info = courseInfo(best.hole.fact.course);
  placeName.textContent = `${info.name} ${best.hole.fact.hole}번 · 파 ${best.hole.fact.par} · 블랙 ${best.hole.fact.black}m · ${best.hole.fact.tip}`;
}

function buildScorecard(): void {
  for (const course of ["mountain", "valley", "lake"] as CourseId[]) {
    const info = courseInfo(course);
    const title = document.createElement("h3");
    title.textContent = `${info.name} · ${info.blurb}`;
    const table = document.createElement("table");
    const head = document.createElement("tr");
    for (const label of ["홀", "파", "블랙", "블루", "화이트", "레이디"]) {
      const cell = document.createElement("th");
      cell.textContent = label;
      head.append(cell);
    }
    table.append(head);
    for (const fact of holesFor(course)) {
      const row = document.createElement("tr");
      for (const value of [fact.hole, fact.par, fact.black, fact.blue, fact.white, fact.lady]) {
        const cell = document.createElement("td");
        cell.textContent = String(value);
        row.append(cell);
      }
      table.append(row);
    }
    cardRoot.append(title, table);
  }
}

function drawMinimap(): void {
  const ctx = mapCanvas.getContext("2d");
  if (!ctx) return;
  const { bounds } = world;
  const pad = 8;
  const width = mapCanvas.width;
  const height = mapCanvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(16, 42, 32, 0.92)";
  ctx.fillRect(0, 0, width, height);
  const project = (px: number, pz: number) => {
    const u = (px - bounds.minX) / (bounds.maxX - bounds.minX);
    const v = (pz - bounds.minZ) / (bounds.maxZ - bounds.minZ);
    return { x: pad + u * (width - pad * 2), y: height - pad - v * (height - pad * 2) };
  };
  ctx.lineWidth = 2;
  for (const hole of world.holes) {
    ctx.strokeStyle = `#${courseInfo(hole.fact.course).color.toString(16).padStart(6, "0")}`;
    ctx.beginPath();
    hole.points.forEach((point, index) => {
      const p = project(point.x, point.z);
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }
  for (const player of net.players) {
    const p = project(player.id === net.selfId ? x : player.x, player.id === net.selfId ? z : player.z);
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, player.id === net.selfId ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
