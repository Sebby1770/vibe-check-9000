import * as THREE from "three";
import { buildCoaster } from "./coaster.js";
import { buildWheel } from "./wheel.js";
import { buildArcade } from "./arcade.js";
import { buildMidway } from "./boardwalk.js";
import { addShipDetails } from "./freighter.js";
import { addBridge } from "./bridge.js";
import { buildGangway } from "../marigold/gangway.js";
import { buildClub } from "../harbor/club.js";
import { harbor } from "./harbor.js";
import { themes } from "./tickets.js";

export function buildPier(scene, quality) {
    const root = new THREE.Group();
    root.name = "Comet Pier";
    root.visible = false;
    scene.add(root);
    let midway, club, arcade, water, bridge, active;
    const rides = {};
    function open() {
        if (midway) return;
        midway = buildMidway(root, quality);
        arcade = buildArcade(root, quality);
        water = harbor(root);
        club = buildClub(root,quality);
        addShipDetails(root);
        buildGangway(root);
        bridge = addBridge(root);
        rides.wheel = buildWheel(root, quality);
        rides.coaster = buildCoaster(root, quality);
    }
    return {
        root,
        board(id) {
            open();
            active = rides[id];
            active.start();
            return active;
        },
        disembark() {
            active?.stop();
            active = null;
        },
        update(p, dt, ctx) {
            root.visible = p.x > 208 && p.z < 207 && p.z > -280;
            if (!root.visible) return;
            open();
            ctx.colors = themes[ctx.theme].colors;
            midway(ctx);
            arcade?.(ctx, p);
            water(ctx);
            club(ctx,p);
            bridge?.(ctx);
            for (const ride of Object.values(rides)) if (ride !== active) ride.update(dt, ctx);
        },
    };
}
