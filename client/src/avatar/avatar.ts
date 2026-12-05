import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

export class Avatar {
  readonly group = new THREE.Group();
  readonly label: CSS2DObject;
  readonly bubble: CSS2DObject;
  target = new THREE.Vector3();
  targetRy = 0;
  walking = false;
  private bubbleUntil = 0;
  private phase = Math.random() * Math.PI * 2;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;

  constructor(nickname: string, color: string) {
    const tint = new THREE.Color(color);
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.34, 0.72, 4, 8),
      new THREE.MeshLambertMaterial({ color: tint }),
    );
    body.position.y = 1.05;
    body.castShadow = true;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 12),
      new THREE.MeshLambertMaterial({ color: tint.clone().offsetHSL(0, -0.1, 0.18) }),
    );
    head.position.y = 1.72;
    head.castShadow = true;
    this.group.add(head);

    const legMat = new THREE.MeshLambertMaterial({ color: 0x243044 });
    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), legMat);
    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), legMat);
    this.leftLeg.position.set(-0.14, 0.38, 0);
    this.rightLeg.position.set(0.14, 0.38, 0);
    this.leftLeg.castShadow = true;
    this.rightLeg.castShadow = true;
    this.group.add(this.leftLeg, this.rightLeg);

    const name = document.createElement("div");
    name.className = "name-label";
    name.textContent = nickname;
    this.label = new CSS2DObject(name);
    this.label.position.set(0, 2.25, 0);
    this.group.add(this.label);

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.hidden = true;
    this.bubble = new CSS2DObject(bubble);
    this.bubble.position.set(0, 2.75, 0);
    this.group.add(this.bubble);
  }

  setChat(text: string, now: number): void {
    const el = this.bubble.element as HTMLDivElement;
    el.textContent = text;
    el.hidden = false;
    this.bubbleUntil = now + 5000;
  }

  /** Remote avatars ease toward the latest server pose. */
  glide(dt: number): void {
    const t = 1 - Math.pow(0.0008, dt);
    this.group.position.lerp(this.target, t);
    const delta = Math.atan2(
      Math.sin(this.targetRy - this.group.rotation.y),
      Math.cos(this.targetRy - this.group.rotation.y),
    );
    this.group.rotation.y += delta * Math.min(1, dt * 10);
  }

  animate(now: number, dt: number): void {
    if (this.bubbleUntil && now > this.bubbleUntil) {
      (this.bubble.element as HTMLDivElement).hidden = true;
      this.bubbleUntil = 0;
    }
    const swing = this.walking ? Math.sin(now * 0.01 + this.phase) * 0.6 : 0;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    void dt;
  }
}
