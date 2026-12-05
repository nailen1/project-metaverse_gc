/** Latest local pose. Updated from the physics step, read by the HUD. */
export const pose = {
  x: 0,
  z: 20,
  ry: 0,
  walking: false,
  running: false,
  mode: "walk" as "walk" | "cart",
  /** Yaw of the follow camera around the player. 0 is the default diagonal. */
  camYaw: 0,
  /** Extra camera height from a vertical drag. 0 keeps the default angle. */
  camPitch: 0,
};

/** Clubhouse cart stand. Players can mount or leave the cart here. */
export const CART_PAD = { x: 4, z: 20, radius: 12 };
