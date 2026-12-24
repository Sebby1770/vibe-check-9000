/* DOTTIE'S DINER — rect x -38.8..-16.5, z -16.5..12.5; shell (chrome walls, ceiling slab underside y ~6.38, front glazing)
   stays in city.js; front door gap x -28.4..-25.6 at z 12.62. This module owns the only floor surface.
   Targets: NPCs dottie (-24.6, 1.35) and lou (-25.4, 5.35); prop diner-menu + seat diner-counter (-28.6, 1.55, looks at -25.5, 3.5);
   seat diner-booth (-36.6, -8.0, looks at -33.6, -8.0); street-life.js hides a "47TH REGULAR" seal at (-25.5, 1.25, 2.39) on the counter.
   Light: city.js dinerLight PointLight (-27.6, 3.2, 10). Colliders: counter x -32.6..-18.4, z 2.4..5.1; back counter x -27.1..-18.6, z 5.55..7.25. */
import { dinerGuests, recordPlayer } from "./dining-room.js";
import { addBox, unitBox } from "../kit.js";

export { dinerColliders as colliders } from "./diner-layout.js";

export function build({ root, mats, place, crowds }) {
  const { wood, chrome, cream, black, neonRed } = mats;
  addBox(root, unitBox, wood, -27.65, 0.02, -2, 21.8, 0.04, 28.4);
  addBox(root, unitBox, chrome, -25.5, 0.55, 3.7, 14.2, 1.1, 2.4);
  addBox(root, unitBox, cream, -25.5, 1.15, 3.7, 14.4, 0.08, 2.6);
  addBox(root, unitBox, neonRed, -25.5, 0.08, 3.7, 14.2, 0.04, 2.2);
  addBox(root, unitBox, chrome, -22.8, 0.7, 6.4, 8.4, 1.4, 1.6);
  addBox(root, unitBox, neonRed, -22.8, 1.15, 6.4, 7.6, 0.06, 1.2);
  addBox(root, unitBox, black, -19.4, 1.35, 6.4, 1.4, 0.35, 1.1);
  addBox(root, unitBox, neonRed, -27.6, 3.2, -16.35, 8.4, 0.5, 0.04);
  dinerGuests(place,crowds);
  return recordPlayer(root);
}
