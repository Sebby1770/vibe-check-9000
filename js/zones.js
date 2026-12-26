import { towerFloor } from "./tower/layout.js";
import { DISTRICT_BOUNDS, districtColliders, districtZone } from './district-layout.js';
import { WORLD_BOUNDS, openWorldZone, openWorldIndoor, openWorldColliders } from './openworld/layout.js';
import { lifeColliders, HOME_BOUNDS, HOMES } from './life.js';
import { streetColliders } from "./expansion.js";
import { posterCollider } from "./ads.js";
/* 1954 Midtown layout. Meters. Club at origin, street +Z, alley -Z. */

export const SECOND_Y = 4.4;
const PARK_HOMES=HOMES.filter(h=>h.floorY===0);
const inParkResidence=(x,z)=>z>=31.8&&z<=44.5&&PARK_HOMES.some(h=>x>=h.doorX-14&&x<=h.doorX+4);

export const CLUB = { minX: -16.5, maxX: 16.5, minZ: -16.5, maxZ: 12.5 };
export const DINER = { minX: -38.8, maxX: -16.5, minZ: -16.5, maxZ: 12.5 };
export const HOTEL = { minX: 16.5, maxX: 38.8, minZ: -16.5, maxZ: 12.5 };
export const ATRIUM = { minX: -7.3, maxX: 7.3, minZ: -7.6, maxZ: 5.4 };
export const STAIRS = {
    minX: 13.2, maxX: 16.35, minZ: 2.15, maxZ: 10.15,
    zBottom: 10.15, zTop: 2.15,
};
export const FIRE_ESC = {
    minX: 13.2, maxX: 15.85, minZ: -24.05, maxZ: -16.28,
    zBottom: -24.05, zTop: -16.32,
};

export const SUBWAY_Y = -5.2;
export const SUB_STAIRS = {
    minX: -23.55, maxX: -21.25, minZ: 26.85, maxZ: 29.55,
    zStreet: 26.85, zPlat: 29.10,
};
// The pavement, block foundation and station ceiling share one stairwell.
export function aroundStairwell(x0,x1,z0,z1) {
    const { minX:a, maxX:b, minZ:c, maxZ:d } = SUB_STAIRS;
    return [[x0,a,z0,z1],[b,x1,z0,z1],[a,b,z0,c],[a,b,d,z1]]
        .filter(([l,r,n,s]) => r>l && s>n)
        .map(([l,r,n,s]) => [(l+r)/2,(n+s)/2,r-l,s-n]);
}
export const PLATFORM = { minX: -36.5, maxX: 6.5, minZ: 27.15, maxZ: 31.05 };

export const HOTEL_STAIRS = {
    minX: 35.65, maxX: 38.3, minZ: 1.35, maxZ: 9.55,
    zBottom: 9.55, zTop: 1.35,
};

// The open city reaches well past the original loop (DISTRICT_BOUNDS), in every direction.
export const BOUNDS = { ...WORLD_BOUNDS };
void DISTRICT_BOUNDS;

export const SHOPS = [
    { id: "records", label: "REX'S RECORDS", minX: -38.2, maxX: -28.2, minZ: 32.05, maxZ: 40.0, doorX: -33.2 },
    { id: "pharmacy", label: "47TH PHARMACY", minX: -26.8, maxX: -16.8, minZ: 32.05, maxZ: 40.0, doorX: -21.8 },
    { id: "florist", label: "LILY'S", minX: -15.4, maxX: -9.0, minZ: 32.05, maxZ: 40.0, doorX: -12.2 },
    { id: "rivoli", label: "RIVOLI", minX: -8.0, maxX: 18.2, minZ: 32.05, maxZ: 40.0, doorX: 6.0 },
    { id: "liquor", label: "MIDTOWN GIN", minX: 19.6, maxX: 29.6, minZ: 32.05, maxZ: 40.0, doorX: 24.6 },
    { id: "barber", label: "TONY'S", minX: 31.2, maxX: 40.6, minZ: 32.05, maxZ: 40.0, doorX: 35.8 },
];

function inRect(x, z, r) {
    return x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ;
}

export function inClubStairs(x, z) {
    return x >= STAIRS.minX && x <= STAIRS.maxX && z >= STAIRS.minZ && z <= STAIRS.maxZ;
}

export function inFireEscape(x, z) {
    return x >= FIRE_ESC.minX && x <= FIRE_ESC.maxX && z >= FIRE_ESC.minZ && z <= FIRE_ESC.maxZ;
}

export function inSubStairs(x, z) {
    return x >= SUB_STAIRS.minX && x <= SUB_STAIRS.maxX && z >= SUB_STAIRS.minZ && z <= SUB_STAIRS.maxZ;
}

export function inPlatform(x, z) {
    return inRect(x, z, PLATFORM);
}

export function inHotelStairs(x, z) {
    return x >= HOTEL_STAIRS.minX && x <= HOTEL_STAIRS.maxX && z >= HOTEL_STAIRS.minZ && z <= HOTEL_STAIRS.maxZ;
}

export function inAtrium(x, z) {
    return inRect(x, z, ATRIUM);
}

export function inClubFootprint(x, z) {
    return inRect(x, z, CLUB);
}

export function inDiner(x, z) {
    return inRect(x, z, DINER);
}

export function inHotel(x, z) {
    return inRect(x, z, HOTEL);
}

export function shopAt(x, z) {
    for (const s of SHOPS) {
        if (inRect(x, z, s)) return s;
    }
    return null;
}

export function isOutside(x, z, y = 0) {
    if (y < -1.2) return false;
    if (towerFloor(x,z,y)?.id === "roof") return true;
    if(inParkResidence(x,z))return false;
    if (openWorldIndoor(x, z)) return false;
    if (["books","bakery","arcade"].includes(districtZone(x,z))) return false;
    if (inSubStairs(x, z) && y < 0.5) return false;
    return !inClubFootprint(x, z) && !inDiner(x, z) && !inHotel(x, z) && !shopAt(x, z);
}

export function getFloorY(x, z, yHint = 0) {
    const floor = towerFloor(x,z,yHint);
    if (floor) return floor.y;
    if (inClubStairs(x, z)) {
        const t = (STAIRS.zBottom - z) / (STAIRS.zBottom - STAIRS.zTop);
        return Math.max(0, Math.min(1, t)) * SECOND_Y;
    }
    if (inFireEscape(x, z)) {
        const t = (z - FIRE_ESC.zBottom) / (FIRE_ESC.zTop - FIRE_ESC.zBottom);
        return Math.max(0, Math.min(1, t)) * SECOND_Y;
    }
    if (inHotelStairs(x, z)) {
        const t = (HOTEL_STAIRS.zBottom - z) / (HOTEL_STAIRS.zBottom - HOTEL_STAIRS.zTop);
        return Math.max(0, Math.min(1, t)) * SECOND_Y;
    }
    if (inSubStairs(x, z)) {
        const t = (z - SUB_STAIRS.zStreet) / (SUB_STAIRS.zPlat - SUB_STAIRS.zStreet);
        return Math.max(0, Math.min(1, t)) * SUBWAY_Y;
    }
    if (inPlatform(x, z) && yHint < -1.8) return SUBWAY_Y;
    if (inHotel(x, z) && !inHotelStairs(x, z) && yHint > SECOND_Y * 0.42) return SECOND_Y;
    if (inClubFootprint(x, z) && !inAtrium(x, z) && !inClubStairs(x, z)) {
        if (yHint > SECOND_Y * 0.42) return SECOND_Y;
    }
    return 0;
}

export function getZone(x, z, y = 0) {
    const floor = towerFloor(x,z,y);
    if (floor) return floor.id;
    if (inFireEscape(x, z)) return y > 2.2 ? "lounge" : "alley";
    if (inClubStairs(x, z)) return y > 2.2 ? "lounge" : "club";
    if (inSubStairs(x, z) || (inPlatform(x, z) && y < -1.8)) return "subway";
    if (inHotelStairs(x, z)) return y > 2.2 ? "suite" : "hotel";
    if (inDiner(x, z)) return "diner";
    if (inHotel(x, z)) return y > 2.2 ? "suite" : "hotel";
    const shop = shopAt(x, z);
    if (shop) return shop.id;
    if (inClubFootprint(x, z)) {
        if (y > SECOND_Y * 0.42 && !inAtrium(x, z)) return "lounge";
        return "club";
    }
    if(inParkResidence(x,z))return 'mercerrow';
    const open = openWorldZone(x, z);
    if (open) return open;
    const eastZone = districtZone(x,z);
    if (eastZone) return eastZone;
    if (z < CLUB.minZ) return "alley";
    return "street";
}

export function onDanceFloor(x, z, y = 0) {
    return Math.abs(x) < 7.6 && Math.abs(z) < 7.6 && y < 2.2 && inClubFootprint(x, z);
}

export function zoneLabel(zone) {
    switch (zone) {
        case "club": return "THE FLOOR";
        case "lounge": return "THE LOUNGE";
        case "alley": return "THE ALLEY";
        case "books": return "BLUE NOTE BOOKS";
        case "bakery": return "SUNRISE BAKERY";
        case "arcade": return "EASTERN ARCADE";
        case "mercerrow": return "MERCER ROW RESIDENCES";
        case "mercer": return "MERCER GARDEN";
        case "hawthorne": return "HAWTHORNE PARK";
        case "eastavenue": return "EAST AVENUE";
        case "northloop": return "49TH STREET";
        case "southloop": return "46TH STREET";
        case "westavenue": return "WEST AVENUE";
        case "riverside": return "RIVERSIDE AVENUE";
        case "48th": return "48TH STREET";
        case "street": return "47TH STREET";
        case "diner": return "DOTTIE'S DINER";
        case "hotel": return "HOTEL ASTORIA";
        case "records": return "REX'S RECORDS";
        case "pharmacy": return "47TH PHARMACY";
        case "florist": return "LILY'S";
        case "rivoli": return "THE RIVOLI";
        case "liquor": return "MIDTOWN GIN";
        case "barber": return "TONY'S BARBER";
        case "subway": return "THE 12:04";
        case "suite": return "ASTORIA 2F";
        case "broadway": return "BROADWAY";
        case "timessquare": return "TIMES SQUARE";
        case "belmont": return "BELMONT PARK";
        case "plaza": return "THE BELMONT PLAZA";
        case "lanes": return "LUCKY LANES · 5F";
        case "studio": return "WBLM 900 · 9F";
        case "roof": return "STARLIGHT GARDENS";
        case "waterfront": return "THE WATERFRONT";
        case "comet": return "COMET PIER";
        case "boatclub": return "NORTH RIVER BOAT CLUB";
        case "palace": return "PALACE ARCADE";
        case "pier": return "PIER 47";
        case "meridian": return "MERIDIAN RADIO";
        case "garment": return "GARMENT DISTRICT";
        case "el": return "UNDER THE EL";
        default: return "MIDTOWN";
    }
}

export function zoneTint(zone) {
    switch (zone) {
        case "club": return "#00fff7";
        case "lounge": return "#e0b25a";
        case "alley": return "#39ff14";
        case "street": return "#ffb25a";
        case "diner": return "#ff6b6b";
        case "hotel": return "#d4c4a8";
        case "records": return "#c77dff";
        case "pharmacy": return "#66ffe0";
        case "florist": return "#ff6b9a";
        case "rivoli": return "#ffe7a8";
        case "liquor": return "#e0b25a";
        case "barber": return "#ff3355";
        case "subway": return "#39ff14";
        case "suite": return "#d4c4a8";
        default: return "#00fff7";
    }
}

function wall(boxes, minX, maxX, minZ, maxZ, minY = -1, maxY = 8.6) {
    const box = { minX, maxX, minZ, maxZ, minY, maxY };
    boxes.push(box);
    return box;
}

// interiorBoxes: js/interiors/index.js interiorColliders() (kept out of this file so node tests need no three.js).
export function buildColliders(interiorBoxes = []) {
    const boxes = [];

    // Club front wall, door gap at x [-1.5, 1.5] on the ground
    wall(boxes, -16.5, -1.5, 12.32, 12.68);
    wall(boxes, 1.5, 16.5, 12.32, 12.68);
    wall(boxes, -1.5, 1.5, 12.32, 12.68, 3.15, 8.6);

    // Club back wall, ground door + 2F fire-escape window
    wall(boxes, -16.5, -1.4, -16.72, -16.28);
    wall(boxes, 1.4, 13.2, -16.72, -16.28);
    wall(boxes, 15.85, 16.5, -16.72, -16.28);
    wall(boxes, -1.4, 1.4, -16.72, -16.28, 3.15, 8.6);
    wall(boxes, 13.2, 15.85, -16.72, -16.28, -1, 4.35);
    wall(boxes, 13.2, 15.85, -16.72, -16.28, 7.2, 8.6);

    // Club side walls
    wall(boxes, -16.72, -16.28, -16.5, 12.5);
    wall(boxes, 16.28, 16.72, -16.5, 12.5);

    // Diner shell, door at x [-28.4, -25.6]
    wall(boxes, -38.8, -28.4, 12.32, 12.68);
    wall(boxes, -25.6, -16.5, 12.32, 12.68);
    wall(boxes, -28.4, -25.6, 12.32, 12.68, 3.0, 8.6);
    wall(boxes, -38.95, -38.55, -16.5, 12.5);
    wall(boxes, -38.8, -16.5, -16.72, -16.28);
    wall(boxes, -16.72, -16.28, -16.5, -0.4);

    // Hotel shell, door at x [23.6, 26.4]
    wall(boxes, 16.5, 23.6, 12.32, 12.68);
    wall(boxes, 26.4, 38.8, 12.32, 12.68);
    wall(boxes, 23.6, 26.4, 12.32, 12.68, 3.0, 8.6);
    wall(boxes, 38.55, 38.95, -16.5, 12.5);
    wall(boxes, 16.5, 38.8, -16.72, -16.28);
    wall(boxes, 16.28, 16.72, -16.5, -0.4);

    // Interior furniture — ground
    wall(boxes, -5.3, 5.3, -14.35, -10.15, -1, 2.9).sightMaxY = 1.1;
    wall(boxes, -16.4, -13.55, -8.5, 8.5, -1, 2.9).sightMaxY = 1.2;
    wall(boxes, -8.95, -7.45, 10.0, 11.15, -1, 2.5);
    wall(boxes, 7.45, 8.85, 10.15, 10.75, -1, 2.2);
    // The velvet rope along the club facade keeps the queue in line (low enough to see over).
    wall(boxes, -10.42, -2.18, 14.37, 14.53, -1, 1.9).sightMaxY = 1.05;
    // ...and the people waiting behind it are solid, so you walk round the line rather than through it.
    wall(boxes, -10.3, -2.4, 12.7, 14.37, -1, 1.9).sightMaxY = 1.05;
    // Host stand and the palms either side of the front door.
    wall(boxes, 2.55, 3.25, 10.45, 10.95, -1, 1.9).sightMaxY = 1.15;
    for (const x of [-2.4, 2.4]) wall(boxes, x - 0.34, x + 0.34, 11.41, 12.09, -1, 1.9).sightMaxY = 0.7;

    // Atrium railings (second floor) — full rectangle
    wall(boxes, -7.7, 7.7, 5.28, 5.78, 4.2, 5.75);
    wall(boxes, -7.7, 7.7, -7.98, -7.48, 4.2, 5.75);
    wall(boxes, -7.75, -7.18, -7.6, 5.4, 4.2, 5.75);
    wall(boxes, 7.18, 7.75, -7.6, 5.4, 4.2, 5.75);

    // Stair rails
    wall(boxes, 13.08, 13.36, 2.9, 9.5, -1, 6.4);
    wall(boxes, 16.12, 16.42, 2.9, 9.5, -1, 6.4);

    // West banquettes + north chaise + club chairs
    wall(boxes, -15.7, -13.9, -4.0, 5.2, 4.2, 5.6);
    wall(boxes, 8.7, 12.5, 7.95, 9.2, 4.2, 5.4);
    wall(boxes, 12.05, 13.45, 1.95, 3.25, 4.2, 5.5);
    wall(boxes, 10.45, 11.85, 0.45, 1.75, 4.2, 5.5);

    // Lounge stage + jukebox + tables + lounge bar
    wall(boxes, -3.6, 3.6, -14.7, -12.2, 4.2, 5.6);
    wall(boxes, 10.7, 11.6, -9.7, -9.0, 4.2, 6.2);
    wall(boxes, -15.4, -13.8, -10.6, -5.8, 4.2, 6.0);
    for (const [x, z] of [[-12.2, 7.0], [-9.4, 6.5], [-12.4, 4.2], [9.2, 7.1], [11.4, 5.4], [-11.6, -3.4], [-9.2, -5.6], [9.6, -4.2], [11.5, -6.4], [-12.0, 1.2]]) {
        wall(boxes, x - 0.55, x + 0.55, z - 0.55, z + 0.55, 4.2, 5.35);
    }

    // Ground VIP couches
    wall(boxes, 12.4, 14.8, -5.0, -3.4, -1, 1.4);
    wall(boxes, 12.4, 14.8, 1.0, 2.6, -1, 1.4);
    wall(boxes, 12.0, 14.4, 5.8, 7.4, -1, 1.4);

    // Alley junk
    wall(boxes, -9.4, -6.2, -23.5, -20.8, -1, 1.8);
    wall(boxes, 3.6, 6.6, -27.2, -24.6, -1, 1.6);
    wall(boxes, -2.2, 0.4, -22.4, -20.6, -1, 1.4);

    // Alley back wall + side fences + lots beside the block
    wall(boxes, -55, -4, -34.2, -29.55);
    wall(boxes, 4, 55, -34.2, -29.55);
    wall(boxes, -39.2, -38.7, -30, -16.5);
    wall(boxes, 38.7, 39.2, -30, -16.5);
    wall(boxes, 38.9, 55, -30, 12.5);
    wall(boxes, -55, -38.9, -30, 12.5);

    // Shop row across 47th — shells with doors, then the towers behind
    function shopShell(s, doorW = 2.5) {
        const z0 = s.minZ;
        const z1 = s.maxZ;
        const dl = s.doorX - doorW / 2;
        const dr = s.doorX + doorW / 2;
        wall(boxes, s.minX, dl, z0 - 0.14, z0 + 0.14);
        wall(boxes, dr, s.maxX, z0 - 0.14, z0 + 0.14);
        wall(boxes, dl, dr, z0 - 0.14, z0 + 0.14, 2.55, 10);
        wall(boxes, s.minX, s.maxX, z1 - 0.14, z1 + 0.14);
        wall(boxes, s.minX - 0.14, s.minX + 0.14, z0, z1);
        wall(boxes, s.maxX - 0.14, s.maxX + 0.14, z0, z1);
    }
    for (const s of SHOPS) shopShell(s);
    for (let i = 0; i < SHOPS.length - 1; i++) {
        const a = SHOPS[i];
        const b = SHOPS[i + 1];
        if (b.minX - a.maxX > 0.15) wall(boxes, a.maxX - 0.05, b.minX + 0.05, 32.05, 40.0);
    }
    wall(boxes, -90, SHOPS[0].minX - 0.2, 32.05, 90, -1, 120);
    wall(boxes, SHOPS[SHOPS.length - 1].maxX + 0.2, 53, 32.05, 90, -1, 120);
    wall(boxes, 53, 90, 44.5, 90, -1, 120);
    wall(boxes, -90, 53, 40.12, 90, -1, 120);

    // Mercer Row entry halls: rooms use the same ownership gates as Astoria.
    for(const h of HOMES.filter(h=>h.floorY===0)){
      const r=HOME_BOUNDS.find(r=>r.id===h.id),right=h.doorX+4;
      wall(boxes,r.minX-1.1,r.minX-.9,31.8,44.5,-1,24);
      wall(boxes,right-.1,right+.1,31.8,44.5,-1,24);
      wall(boxes,r.minX-1,right,44.3,44.5,-1,24);
      wall(boxes,r.minX-1,h.entryX-1.1,31.7,31.9,-1,3.5);
      wall(boxes,h.entryX+1.1,right,31.7,31.9,-1,3.5);
    }
    // Shop / diner / hotel furniture: each js/interiors/<room>.js colliders(), passed in by world.js
    for (const b of interiorBoxes) boxes.push({ ...b });

    // Parked cars — parallel to the curb, out of the driving lanes
    wall(boxes, -22.1, -18.1, 18.05, 19.65, -1, 1.95);
    wall(boxes, -8.4, -4.4, 18.05, 19.65, -1, 1.95);
    wall(boxes, 12.4, 16.4, 18.05, 19.65, -1, 1.95);
    wall(boxes, 27.4, 31.4, 18.05, 19.65, -1, 1.95);
    wall(boxes, -34.2, -30.2, 26.05, 27.65, -1, 1.95);
    wall(boxes, 6.2, 10.2, 26.05, 27.65, -1, 1.95);

    // Newsstand + phone booth
    wall(boxes, -13.3, -10.4, 15.35, 16.85, -1, 2.2);
    wall(boxes, 6.45, 7.85, 15.55, 16.95, -1, 2.4);

    // Subway kiosk shell — south open for the stairs
    wall(boxes, -24.15, -23.55, 26.85, 29.7, -1, 2.8);
    wall(boxes, -21.25, -20.65, 26.85, 29.7, -1, 2.8);
    wall(boxes, -24.15, -20.65, 29.55, 30.15, -1, 2.8);
    wall(boxes, -24.15, -20.65, 26.85, 29.7, 2.55, 3.2);

    // Platform walls + track pit (below street)
    wall(boxes, PLATFORM.minX - 0.2, PLATFORM.maxX + 0.2, PLATFORM.minZ - 0.2, PLATFORM.minZ + 0.15, -7.2, -1.2);
    wall(boxes, PLATFORM.minX - 0.2, PLATFORM.maxX + 0.2, PLATFORM.maxZ - 0.15, PLATFORM.maxZ + 0.2, -7.2, -1.2);
    wall(boxes, PLATFORM.minX - 0.2, PLATFORM.minX + 0.15, PLATFORM.minZ, PLATFORM.maxZ, -7.2, -1.2);
    wall(boxes, PLATFORM.maxX - 0.15, PLATFORM.maxX + 0.2, PLATFORM.minZ, PLATFORM.maxZ, -7.2, -1.2);
    // A level cross passage at the bottom lets you walk past the stair
    // without being pulled a storey up by the upper treads.
    wall(boxes,-23.62,-23.42,26.85,28.96,-5.3,.2);
    wall(boxes,-21.38,-21.18,26.85,28.96,-5.3,.2);
    wall(boxes, PLATFORM.minX, PLATFORM.maxX, 29.37, 31.1, -4.35, -1.4); // don't walk the tracks

    wall(boxes, -9.5, -7.3, 27.57, 28.7, -5.2, -4.17); // token counter

    // Hotel stair rails
    wall(boxes, 35.5, 35.78, 1.5, 9.4, -1, 6.4);
    wall(boxes, 38.18, 38.45, 1.5, 9.4, -1, 6.4);

    boxes.push(...districtColliders(), ...streetColliders(), ...lifeColliders(), posterCollider(), ...openWorldColliders());
    wall(boxes,28.15,29.65,8.5,9.1,-1,1.3).sightMaxY=1.1;
    wall(boxes,8.95,10.85,-9.5,-8.7,-1,1.3).sightMaxY=1.1;
    return { bounds: BOUNDS, boxes, getFloorY };
}
