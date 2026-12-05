/** Latest local pose. Updated from the physics step, read by the HUD and camera. */
export const pose = {
  x: 0,
  z: 20,
  ry: 0,
  walking: false,
  /** Yaw of the follow camera around the player. 0 is the default diagonal. */
  camYaw: 0,
  /** Extra camera height from a vertical drag. 0 keeps the default angle. */
  camPitch: 0,
};
