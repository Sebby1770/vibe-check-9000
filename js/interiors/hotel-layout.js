// Furniture footprints keep a continuous route from the street to the east stairs and rear lounge.
export const HOTEL_CHANDELIERS = [
  [26, 0.2],
  [20.1, -6.2],
  [26, 7.65],
  [32.15, -6.2],
  [26, -12.6],
];
export const HOTEL_TROLLEY = { x: 33.08, z: 5.55, w: 2.21, d: 1.13 };
export const HOTEL_LAMPS = [
  { x: 20.21, z: -9.06, w: 1.04, d: 1.04 },
  { x: 33.99, z: -5.73, w: 0.99, d: 1.09 },
];
export const HOTEL_COLUMNS = [21.45, 31.42].map((x) => ({ x, z: 1.62, w: 0.68, d: 0.68, maxY: 4.1, sightMaxY: 4.1 }));

export const HOTEL_FURNITURE = [
  HOTEL_TROLLEY,
  ...HOTEL_LAMPS,
  ...HOTEL_COLUMNS,
  { x: 20.3, z: -5.9, w: 1.1, d: 3.2 },
  { x: 23.2, z: -9.1, w: 3.2, d: 1.1 },
  { x: 22.6, z: -5.9, w: 1.5, d: 1.0 },
  // A solid sofa needs to stop walkers at eye height while allowing the
  // aim ray to reach its own seat. A 2 m collider is treated as a wall.
  { x: 31.8, z: -5.7, w: 3.2, d: 1.1, maxY: 1.9 },
  { x: 31.8, z: -3.4, w: 1.5, d: 1.0 },
  { x: 20, z: -13.8, w: 3.4, d: 0.9 },
];
export const hotelFurnitureColliders = () =>
  HOTEL_FURNITURE.map(({ x, z, w, d, maxY = 2, sightMaxY = 1.35 }) => ({
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
    minY: 0,
    maxY,
    sightMaxY,
  }));

export function hotelLobbyColliders() {
  return [
    { minX: 21.4, maxX: 28.9, minZ: 4.6, maxZ: 7.4, minY: 0, maxY: 2, sightMaxY: 1.28 },
    ...hotelFurnitureColliders(),
  ];
}
