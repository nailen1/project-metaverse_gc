import { io, type Socket } from "socket.io-client";
import type { ChatPayload, PlayerState, Welcome } from "../../../shared/protocol.ts";

export class Connection {
  readonly socket: Socket;
  selfId = "";
  players: PlayerState[] = [];
  onWelcome: ((welcome: Welcome) => void) | null = null;
  onJoin: ((player: PlayerState) => void) | null = null;
  onLeave: ((id: string) => void) | null = null;
  onMove: ((state: PlayerState) => void) | null = null;
  onChat: ((message: ChatPayload) => void) | null = null;
  onSnapshot: ((players: PlayerState[]) => void) | null = null;
  onError: ((message: string) => void) | null = null;

  constructor() {
    const url = import.meta.env.VITE_SERVER_URL || undefined;
    this.socket = io(url, { autoConnect: false });
    this.socket.on("welcome", (welcome: Welcome) => {
      this.selfId = welcome.self.id;
      this.players = welcome.players;
      this.onWelcome?.(welcome);
    });
    this.socket.on("player:join", (player: PlayerState) => {
      this.players.push(player);
      this.onJoin?.(player);
    });
    this.socket.on("player:leave", ({ id }: { id: string }) => {
      this.players = this.players.filter((player) => player.id !== id);
      this.onLeave?.(id);
    });
    this.socket.on("player:move", (state: PlayerState) => {
      const found = this.players.find((player) => player.id === state.id);
      if (found) Object.assign(found, state);
      this.onMove?.(state);
    });
    this.socket.on("snapshot", (list: PlayerState[]) => {
      this.players = list;
      this.onSnapshot?.(list);
    });
    this.socket.on("chat", (message: ChatPayload) => this.onChat?.(message));
    this.socket.on("join:error", (payload: { message: string }) => this.onError?.(payload.message));
    this.socket.on("connect_error", () => {
      this.onError?.("서버에 연결하지 못했습니다. 서버가 켜져 있는지 확인해 주세요.");
    });
  }

  join(nickname: string, mode: "walk" | "cart" = "walk"): void {
    if (!this.socket.connected) this.socket.connect();
    const send = () => this.socket.emit("join", { nickname, mode });
    if (this.socket.connected) send();
    else this.socket.once("connect", send);
  }

  move(state: Pick<PlayerState, "x" | "y" | "z" | "ry" | "walking">): void {
    this.socket.emit("move", state);
  }

  chat(text: string): void {
    this.socket.emit("chat", { text });
  }
}
