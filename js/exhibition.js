import { ENTRY, PLAZA, SALON_DESK } from "./openworld/belmont-layout.js";
import { SUBWAY_STATIONS, boardingPoint } from "./openworld/stations.js";

const rivoli = SUBWAY_STATIONS.find((s) => s.id === "47th");
const plazaKiosk = boardingPoint(SUBWAY_STATIONS.find((s) => s.id === "plaza"));
const outside = { x: ENTRY.x, z: ENTRY.z - 2 };
const doors = { club: [0, 14], diner: [-27, 14], hotel: [25, 14], records: [-33.2, 30], florist: [-12.2, 30] };

// Prints belong to the Salon, independently of the six most recent shots in Pockets.
// Waypoints are public doorways. Inside, the player chooses the actual composition.
export const SUBJECTS = [
    { zone: "club", title: "Velvet Tuesday", x: 0, z: 11, hint: "On the dance floor" },
    { zone: "lounge", title: "The supper club", x: 14.6, z: 10, hint: "Up the club stairs" },
    { zone: "diner", title: "Dottie’s Diner", x: -27, z: 11, hint: "Under the chrome" },
    { zone: "records", title: "Rex’s Records", x: -33.2, z: 33, hint: "Among the LPs" },
    { zone: "florist", title: "Lily’s", x: -12.2, z: 33, hint: "In the flower shop" },
    { zone: "hotel", title: "The Astoria", x: 25, z: 11, hint: "In the lobby" },
];
export const SALON_PAY = 75;

export function referencePrint(subject) {
    return new URL("../assets/art/salon/" + subject.zone + ".webp", import.meta.url).href;
}

export function normalizeExhibition(value) {
    const prints = {};
    for (const { zone } of SUBJECTS) {
        const image = value?.prints?.[zone];
        if (typeof image === "string" && image.length < 60000 && image.startsWith("data:image/jpeg;base64,"))
            prints[zone] = image;
    }
    return { active: !!value?.active, prints, paid: !!value?.paid };
}

export function exhibitionRoute(show, subject = SUBJECTS.find((s) => !show.prints[s.zone])) {
    if (subject)
        return { id: "salon-" + subject.zone, name: subject.title + " · Take a photo", x: subject.x, z: subject.z, y: 0 };
    return { id: "salon-plaza", name: "Belmont Plaza · Photo Salon", ...outside, y: 0 };
}

export function hangPrint(show, zone, jpeg) {
    if (!show.active || !SUBJECTS.some((s) => s.zone === zone)) return show;
    const next = normalizeExhibition({ ...show, prints: { ...show.prints, [zone]: jpeg } });
    return next.prints[zone] ? next : show;
}

export function openShow(show) {
    if (show.paid || !SUBJECTS.every((s) => show.prints[s.zone])) return { show, pay: 0 };
    return { show: { ...show, paid: true, active: false }, pay: SALON_PAY };
}

// The Plaza and 47th Street are separated by a solid block. Point to a real
// doorway or a subway entrance before pointing at a subject on the other side.
export function salonWaypoint(position, destination, zone) {
    if (!destination?.id?.startsWith("salon-")) return null;
    const { x, z } = position,
        home = destination.id === "salon-plaza";
    const step = (x, z, hint) => ({ target: { x, z }, hint });
    // The Plaza zone includes the pavement and station, beyond the actual hall.
    if (zone === "plaza" && z > ENTRY.z && z < ENTRY.z + PLAZA.d && Math.abs(x - ENTRY.x) < PLAZA.w / 2)
        return home
            ? step(SALON_DESK.x, SALON_DESK.z - 1.5, "Photo Salon desk")
            : step(outside.x, outside.z, "Through the glass doors");
    if (home && Math.abs(x - ENTRY.x) < 1.6 && z >= ENTRY.z - 4 && z <= ENTRY.z)
        return step(ENTRY.x, ENTRY.z + 2, "Through the glass doors");
    if (!home && z > 138 && x > -20 && x < 109) return step(plazaKiosk.x, plazaKiosk.z, "Subway → 47 St – Rivoli");
    if (zone === "subway") {
        // The gap in the stair rails is at the very bottom of the flight.
        const centered = Math.abs(x - rivoli.x) < 0.95;
        if (!home) return step(rivoli.x, centered ? rivoli.z : 29.26, "Up to 47th Street");
        if (centered && z < 29.1) return step(rivoli.x, 29.26, "Down to the platform");
        if (x < -21) return step(-20.6, 29.26, "Along the platform");
        return step(rivoli.board.x, rivoli.board.z, "Route map → Belmont Plaza");
    }
    if (x > 13.2 && x < 16.35 && z > 2.15 && z <= 10.15 && (zone === "club" || zone === "lounge"))
        return destination.id === "salon-lounge" ? step(14.6, 1.6, "Up to the lounge") : step(14.6, 10.6, "Down to the floor");
    if (!home && destination.id === "salon-" + zone) return { target: destination, hint: "Take a photo anywhere in this room" };
    if (zone === "lounge") return step(14.6, 1.6, "Down the club stairs");
    if (zone === "club" && destination.id === "salon-lounge") return step(14.6, 10.1, "Up the stairs to the lounge");
    if (doors[zone]) return step(...doors[zone], "Out to 47th Street");
    if (home) {
        if (z < 52 && z > -30 && x > -80 && x < 103)
            return step(rivoli.x, Math.abs(x - rivoli.x) < 0.95 ? 29.26 : rivoli.z, "Subway → Belmont Plaza");
        return { target: destination, hint: "Enter under the canopy" };
    }
    const name = destination.id.slice(6);
    const door = doors[name === "lounge" ? "club" : name];
    if (door && Math.abs(x - door[0]) > 1.45) return step(...door, "Enter from 47th Street");
    return { target: destination, hint: "Step inside" };
}
