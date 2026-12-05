import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { assertScorecard } from "../../shared/holes.ts";
import {
  ROOM,
  cleanChat,
  cleanMode,
  cleanNickname,
  type ChatPayload,
  type MovePayload,
  type PlayerState,
} from "../../shared/protocol.ts";

assertScorecard();

const PORT = Number(process.env.PORT ?? 3001);
const MAX_PLAYERS = 40;
const COLORS = [
  "#e85d4c",
  "#f4a261",
  "#2a9d8f",
  "#457b9d",
  "#b56576",
  "#52b788",
  "#f77f00",
  "#4cc9f0",
  "#c77dff",
  "#90be6d",
  "#e9c46a",
  "#6d597a",
];

const SPAWNS = [
  { x: -2.2, z: 20 },
  { x: 2.2, z: 20 },
  { x: -4.4, z: 22 },
  { x: 4.4, z: 22 },
  { x: 0, z: 23 },
  { x: -6.2, z: 24 },
];

const players = new Map<string, PlayerState>();
let colorCursor = 0;
let spawnCursor = 0;

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.CORS_ORIGIN ?? true },
});

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

app.get("/health", (_req, res) => {
  res.json({ ok: true, players: players.size, room: ROOM });
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

io.on("connection", (socket) => {
  socket.on("join", (payload: { nickname?: unknown; mode?: unknown }) => {
    if (players.has(socket.id)) return;
    if (players.size >= MAX_PLAYERS) {
      socket.emit("join:error", { message: "정원이 가득 찼습니다." });
      return;
    }
    const nickname = cleanNickname(payload?.nickname);
    if (!nickname) {
      socket.emit("join:error", { message: "닉네임은 1~16자로 입력해 주세요." });
      return;
    }
    const spawn = SPAWNS[spawnCursor % SPAWNS.length];
    spawnCursor += 1;
    const self: PlayerState = {
      id: socket.id,
      nickname,
      color: COLORS[colorCursor % COLORS.length],
      mode: cleanMode(payload?.mode),
      x: spawn.x,
      y: 0,
      z: spawn.z,
      ry: 0,
      walking: false,
    };
    colorCursor += 1;
    players.set(socket.id, self);
    socket.join(ROOM);
    socket.emit("welcome", { self, players: [...players.values()] });
    socket.to(ROOM).emit("player:join", self);
  });

  socket.on("move", (payload: MovePayload) => {
    const player = players.get(socket.id);
    if (!player || !isMove(payload)) return;
    player.x = clamp(payload.x, -400, 400);
    player.y = 0;
    player.z = clamp(payload.z, -400, 400);
    player.ry = clamp(payload.ry, -Math.PI * 4, Math.PI * 4);
    player.walking = Boolean(payload.walking);
    if (payload.mode === "walk" || payload.mode === "cart") player.mode = payload.mode;
    socket.to(ROOM).emit("player:move", {
      id: player.id,
      x: player.x,
      y: player.y,
      z: player.z,
      ry: player.ry,
      walking: player.walking,
      mode: player.mode,
    });
  });

  socket.on("chat", (payload: { text?: unknown }) => {
    const player = players.get(socket.id);
    if (!player) return;
    const text = cleanChat(payload?.text);
    if (!text) return;
    const now = Date.now();
    const last = lastChat.get(socket.id) ?? 0;
    if (now - last < 400) return;
    lastChat.set(socket.id, now);
    const message: ChatPayload = {
      id: `${socket.id}-${now}`,
      playerId: player.id,
      nickname: player.nickname,
      color: player.color,
      text,
      at: now,
    };
    io.to(ROOM).emit("chat", message);
  });

  socket.on("disconnect", () => {
    if (!players.delete(socket.id)) return;
    lastChat.delete(socket.id);
    socket.to(ROOM).emit("player:leave", { id: socket.id });
  });
});

const lastChat = new Map<string, number>();

setInterval(() => {
  if (players.size === 0) return;
  io.to(ROOM).emit("snapshot", [...players.values()]);
}, 3000);

httpServer.listen(PORT, () => {
  console.log(`purunsol server listening on :${PORT}`);
});

function isMove(value: MovePayload | undefined): value is MovePayload {
  if (!value) return false;
  return [value.x, value.y, value.z, value.ry].every(
    (item) => typeof item === "number" && Number.isFinite(item),
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
