// Shared by diner geometry, patron placement, collision and reflected ceiling lights.
export const JUKEBOX = { x: -20, z: -15.07 };
export const BOOTHS = [
  // The booth by the western wall is the one in Dottie's midnight story.
  ...[-8, -4, 0, 7].map((z) => ({ x: -35.15, z, yaw: Math.PI / 2, spacing: 1.45 })),
  ...[-3.13, -8.08].map((z) => ({ x: -19.84, z, yaw: Math.PI / 2, spacing: 1.32 })),
  ...[-34.95, -30.6, -24.57].map((x) => ({ x, z: -13.29, yaw: 0, spacing: 1.15 })),
  ...[-30.6, -24.57].map((x) => ({ x, z: -7.19, yaw: 0, spacing: 1.15 })),
];

function footprint(x, z, w, d, sightMaxY) {
  return { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, minY: -0.1, maxY: 1.94, sightMaxY };
}

export function boothColliders() {
  const fixtures = [footprint(JUKEBOX.x, JUKEBOX.z - 0.32, 1.94, 1.22, 2.5)];
  for (const { x, z, spacing, yaw } of BOOTHS) {
    fixtures.push(footprint(x, z, yaw ? 1.12 : 1.89, yaw ? 1.89 : 1.12, 0.89));
    for (const side of [-1, 1]) {
      const b = side * (spacing + 0.07);
      fixtures.push(footprint(x + (yaw ? b : 0), z + (yaw ? 0 : b), yaw ? 0.94 : 2.06, yaw ? 2.06 : 0.94, 1.35));
    }
  }
  return fixtures;
}

export function dinerColliders() {
  return [
    ...boothColliders(),
    { minX: -32.6, maxX: -18.4, minZ: 2.4, maxZ: 5.1, minY: -1, maxY: 1.8 },
    { minX: -27.1, maxX: -18.6, minZ: 5.55, maxZ: 7.25, minY: -1, maxY: 1.85 },
  ];
}
