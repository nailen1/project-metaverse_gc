/** Wire format shared by the browser client and the Socket.IO server. */

export const ROOM = "purunsol";

export const MAX_NICKNAME = 16;
export const MAX_CHAT = 120;

export type PlayerMode = "walk" | "cart";

export interface PlayerState {
  id: string;
  nickname: string;
  color: string;
  mode: PlayerMode;
  x: number;
  y: number;
  z: number;
  ry: number;
  walking: boolean;
}

export interface Welcome {
  self: PlayerState;
  players: PlayerState[];
}

export interface MovePayload {
  x: number;
  y: number;
  z: number;
  ry: number;
  walking: boolean;
  /** Present when the player changes between walking and driving. */
  mode?: PlayerMode;
}

export interface ChatPayload {
  id: string;
  playerId: string;
  nickname: string;
  color: string;
  text: string;
  at: number;
}

export interface JoinError {
  message: string;
}

export function cleanMode(raw: unknown): PlayerMode {
  return raw === "cart" ? "cart" : "walk";
}

export function cleanNickname(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/[\u0000-\u001F]/g, "").trim();
  if (text.length < 1 || text.length > MAX_NICKNAME) return null;
  return text;
}

export function cleanChat(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/[\u0000-\u001F]/g, "").trim();
  if (text.length < 1 || text.length > MAX_CHAT) return null;
  return text;
}
