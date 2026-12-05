import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import { pose } from "../pose.ts";
import type { MoveKeys } from "../world/Scene.tsx";

const STICK_MAX = 46;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Keyboard plus an on-screen stick and a drag-to-orbit layer.
 * The stick is shown on touch devices and narrow viewports.
 */
export function PlayerInput({
  keys,
  active,
}: {
  keys: MutableRefObject<MoveKeys>;
  active: boolean;
}) {
  const pad = useRef({ x: 0, z: 0, run: false, jump: false, interact: false });
  const stick = useRef({ x: 0, z: 0, run: false });
  const knob = useRef<HTMLDivElement>(null);
  const stickId = useRef<number | null>(null);
  const look = useRef<{ id: number; x: number; y: number } | null>(null);

  const publish = () => {
    const next = {
      ...keys.current,
      x: clamp(pad.current.x + stick.current.x, -1, 1),
      z: clamp(pad.current.z + stick.current.z, -1, 1),
      run: pad.current.run || stick.current.run,
    };
    if ("jump" in keys.current || pad.current.jump) {
      Object.assign(next, { jump: pad.current.jump, interact: pad.current.interact });
    }
    keys.current = next;
  };

  useEffect(() => {
    const down = new Set<string>();
    const typing = (event: KeyboardEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.closest("[hidden]")) return false;
      return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    };
    const apply = () => {
      pad.current = {
        x: (down.has("KeyD") || down.has("ArrowRight") ? 1 : 0) - (down.has("KeyA") || down.has("ArrowLeft") ? 1 : 0),
        z: (down.has("KeyW") || down.has("ArrowUp") ? 1 : 0) - (down.has("KeyS") || down.has("ArrowDown") ? 1 : 0),
        run: down.has("ShiftLeft") || down.has("ShiftRight"),
        jump: down.has("Space"),
        interact: down.has("KeyE"),
      };
      publish();
    };
    const onDown = (event: KeyboardEvent) => {
      if (typing(event)) return;
      if (event.code === "Space" || event.code.startsWith("Arrow")) event.preventDefault();
      down.add(event.code);
      apply();
    };
    const onUp = (event: KeyboardEvent) => {
      down.delete(event.code);
      apply();
    };
    const blockScroll = (event: TouchEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, #messages, #scorecard, #card-body")) return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    document.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      document.removeEventListener("touchmove", blockScroll);
    };
  }, [keys]);

  const moveStick = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (stickId.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy) || 1;
    const scale = Math.min(STICK_MAX, len) / len;
    const x = dx * scale;
    const y = dy * scale;
    if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`;
    const nx = x / STICK_MAX;
    const nz = -y / STICK_MAX;
    stick.current = { x: nx, z: nz, run: Math.hypot(nx, nz) > 0.82 };
    publish();
  };

  const resetStick = () => {
    stickId.current = null;
    if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
    stick.current = { x: 0, z: 0, run: false };
    publish();
  };

  const onStickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    stickId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveStick(event);
  };

  const onStickUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (stickId.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    resetStick();
  };

  const onLookDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    look.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  const onLookMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = look.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    pose.camYaw -= dx * 0.005;
    pose.camPitch = clamp(pose.camPitch + dy * 0.003, -0.35, 0.45);
  };

  const onLookUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (look.current?.id === event.pointerId) look.current = null;
  };

  if (!active) return null;

  return (
    <div id="touch-ui">
      <div
        id="look"
        onPointerDown={onLookDown}
        onPointerMove={onLookMove}
        onPointerUp={onLookUp}
        onPointerCancel={onLookUp}
      />
      <div
        id="stick"
        onPointerDown={onStickDown}
        onPointerMove={moveStick}
        onPointerUp={onStickUp}
        onPointerCancel={onStickUp}
      >
        <div id="stick-knob" ref={knob} />
      </div>
    </div>
  );
}

const COARSE_QUERY = "(pointer: coarse), (max-width: 900px)";

export function useCoarsePointer() {
  const [coarse, setCoarse] = useState(() => typeof window !== "undefined" && window.matchMedia(COARSE_QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(COARSE_QUERY);
    const apply = () => setCoarse(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return coarse;
}
