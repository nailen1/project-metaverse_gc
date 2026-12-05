const LOOK_SPEED = 0.0024;

export class Controls {
  yaw = 0;
  pitch = 0.42;
  private keys = new Set<string>();
  private lookDrag = false;
  private lastX = 0;
  private lastY = 0;
  private moveTouch: { id: number; originX: number; originY: number; dx: number; dy: number } | null =
    null;
  private lookTouch: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (event) => {
      if (isTyping(event.target)) return;
      this.keys.add(event.code);
      if (event.code.startsWith("Arrow") || event.code === "Space") event.preventDefault();
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener("blur", () => this.keys.clear());

    canvas.addEventListener("click", () => {
      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
      }
    });
    document.addEventListener("mousemove", (event) => {
      if (document.pointerLockElement === canvas) {
        this.yaw -= event.movementX * LOOK_SPEED;
        this.pitch = clamp(this.pitch + event.movementY * LOOK_SPEED, 0.18, 1.2);
        return;
      }
      if (!this.lookDrag) return;
      this.yaw -= (event.clientX - this.lastX) * LOOK_SPEED;
      this.pitch = clamp(this.pitch + (event.clientY - this.lastY) * LOOK_SPEED, 0.18, 1.2);
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    });
    canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") return;
      this.lookDrag = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    });
    window.addEventListener("pointerup", () => {
      this.lookDrag = false;
    });

    canvas.addEventListener("touchstart", (event) => {
      for (const touch of event.changedTouches) {
        if (touch.clientX < window.innerWidth * 0.45 && !this.moveTouch) {
          this.moveTouch = {
            id: touch.identifier,
            originX: touch.clientX,
            originY: touch.clientY,
            dx: 0,
            dy: 0,
          };
        } else if (this.lookTouch === null) {
          this.lookTouch = touch.identifier;
          this.lastX = touch.clientX;
          this.lastY = touch.clientY;
        }
      }
    }, { passive: true });
    canvas.addEventListener("touchmove", (event) => {
      for (const touch of event.changedTouches) {
        if (this.moveTouch && touch.identifier === this.moveTouch.id) {
          this.moveTouch.dx = touch.clientX - this.moveTouch.originX;
          this.moveTouch.dy = touch.clientY - this.moveTouch.originY;
        }
        if (touch.identifier === this.lookTouch) {
          this.yaw -= (touch.clientX - this.lastX) * LOOK_SPEED * 1.4;
          this.pitch = clamp(this.pitch + (touch.clientY - this.lastY) * LOOK_SPEED * 1.4, 0.18, 1.2);
          this.lastX = touch.clientX;
          this.lastY = touch.clientY;
        }
      }
    }, { passive: true });
    canvas.addEventListener("touchend", (event) => {
      for (const touch of event.changedTouches) {
        if (this.moveTouch?.id === touch.identifier) this.moveTouch = null;
        if (this.lookTouch === touch.identifier) this.lookTouch = null;
      }
    });
  }

  /** Camera-relative wish direction. Length is at most 1. */
  wish(): { x: number; z: number; running: boolean } {
    let x = 0;
    let z = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) z -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) z += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.moveTouch) {
      x += clamp(this.moveTouch.dx / 48, -1, 1);
      z += clamp(this.moveTouch.dy / 48, -1, 1);
    }
    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const forwardX = -sin;
    const forwardZ = -cos;
    const rightX = cos;
    const rightZ = -sin;
    return {
      x: rightX * x + forwardX * -z,
      z: rightZ * x + forwardZ * -z,
      running: this.keys.has("ShiftLeft") || this.keys.has("ShiftRight"),
    };
  }
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
