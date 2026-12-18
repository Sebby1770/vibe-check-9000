/* Subway under 47th. Visuals + train. zones.js owns the stairs. */

import * as THREE from "three";
import { addBox, unitBox, neonCanvas } from "./kit.js";
import { SUBWAY_Y, PLATFORM, SUB_STAIRS, aroundStairwell } from "./zones.js";
import { randomPedestrian } from "./human.js";
import { boxBatch } from "./interiors/batch.js";
import { localTrain, trainMotion, ticketOffice } from "./local-train.js";
import { decorateSubway } from "./subway-deco.js";

export function buildSubway(city, scene, mats) {
    const root = new THREE.Group();
    root.name = "Rivoli platform";
    city.add(root);
    const y = SUBWAY_Y;
    const tile = new THREE.MeshStandardMaterial({ color: 0xc4b496, roughness: 0.55, metalness: 0.08 });
    const tileDark = new THREE.MeshStandardMaterial({ color: 0x3a3428, roughness: 0.7 });
    const white = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.45 });
    const crowds = [];

    const cx = (PLATFORM.minX + PLATFORM.maxX) / 2;
    const cz = (PLATFORM.minZ + PLATFORM.maxZ) / 2;
    const w = PLATFORM.maxX - PLATFORM.minX;
    const d = PLATFORM.maxZ - PLATFORM.minZ;

    addBox(root, unitBox, tile, cx, y - 0.04, cz, w, 0.08, d);
    for (const [x,z,sx,sz] of aroundStairwell(PLATFORM.minX,PLATFORM.maxX,PLATFORM.minZ,PLATFORM.maxZ))
        addBox(root, unitBox, tileDark, x, y + 2.35, z, sx, .12, sz);
    addBox(root, unitBox, white, cx, y + 1.15, PLATFORM.minZ + 0.08, w, 2.2, 0.08);
    addBox(root, unitBox, white, cx, y + 1.15, PLATFORM.maxZ - 0.08, w, 2.2, 0.08);
    addBox(root, unitBox, tileDark, PLATFORM.minX + 0.08, y + 1.15, cz, 0.08, 2.2, d);
    addBox(root, unitBox, tileDark, PLATFORM.maxX - 0.08, y + 1.15, cz, 0.08, 2.2, d);

    // Enclosed stair with closed risers and a continuous handrail. Finish
    // the descent before the platform edge, leaving a level east-west aisle.
    const flight = boxBatch();
    const enamel = new THREE.MeshStandardMaterial({color:0x194638,roughness:.42,emissive:0x061a13});
    const strip = new THREE.MeshBasicMaterial({color:0xffda9b});
    const {zStreet,zPlat} = SUB_STAIRS, run = zPlat-zStreet;
    const count=21, rise=-y/count, tread=run/count;
    for(let i=0;i<count;i++) {
        const z=zStreet+(i+.5)*tread, h=-rise*i;
        flight.box(tileDark,-22.4,h-rise/2,z,2.29,rise+.006,tread+.006);
        flight.box(mats.chrome,-22.4,h+.002,z+tread*.31,2.29,.006,.028);
    }
    for(const x of [-23.55,-21.25]){
        flight.box(enamel,x,-1.413,28.18,.105,3.02,2.78);
        for(const h of [-2.48,-1.4,-.32])flight.box(mats.chrome,x,h,28.19,.134,.037,2.77);
        const rx=x+Math.sign(-22.4-x)*.153;
        flight.box(mats.chrome,rx,y/2+.84,(zStreet+zPlat)/2,.055,.059,Math.hypot(run,y),0,Math.atan2(-y,run));
        for(let j=0;j<6;j++)flight.cyl(enamel,rx,y*j/5+.41,zStreet+run*j/5,.024,.024,.83,8);
        flight.box(strip,rx,-1.384,28.7,.038,1.64,.068);
    }
    flight.box(enamel,-22.4,-1.404,29.558,2.4,3.018,.084);
    for(const x of [-23.42,-22.4,-21.38])flight.box(mats.chrome,x,-1.412,29.5,.055,2.91,.038);
    for(const h of [-.38,-2.51])flight.box(strip,-22.4,h,29.467,2.14,.048,.038);
    // A direction board in the stair shaft, visible before you hit the landing.
    const descent = new THREE.MeshBasicMaterial({map:neonCanvas("↓  UPTOWN   ·   47 ST", "#ffe8ae", 1024, 224, "#0e332b")});
    flight.box(mats.chrome,-22.4,-1.49,29.45,2.16,.54,.034);
    flight.geo(descent,new THREE.PlaneGeometry(2.126,.49),-22.4,-1.49,29.43,1,1,1,Math.PI);
    flight.box(enamel,-22.4,2.5,28.65,3.15,.18,2.452);
    for(const x of [-23.85,-20.95])flight.box(enamel,x,1.2,28.6,.18,2.4,2.15);
    flight.box(enamel,-22.4,1.2,29.75,3.15,2.4,.18);
    flight.flush(root);

    // Lettered header over the stair mouth, and the same plate on the kiosk's back wall for the shop side.
    addBox(root, unitBox, enamel, -22.4, 2.02, 27.5, 3.2, 0.76, 0.05);
    addBox(root, unitBox, mats.chrome, -22.4, 2.42, 27.47, 3.24, 0.04, 0.06);
    const subwayTex = neonCanvas("SUBWAY  ·  12:04", "#ffedc3", 1024, 182, "#0e3a30");
    for (const [z, rot] of [[27.463, Math.PI], [29.852, 0]]) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.55), new THREE.MeshBasicMaterial({ map: subwayTex }));
        sign.position.set(-22.4, z > 29 ? 2.0 : 2.02, z);
        sign.rotation.y = rot;
        root.add(sign);
    }

    ticketOffice(root,y);
    decorateSubway(root);

    const lamp = new THREE.PointLight(0xffdeb1, 16, 17, 2);
    lamp.position.set(cx, y + 2.1, 28.4);
    scene.add(lamp);
    const lamp2 = new THREE.PointLight(0xa7d4ce, 17, 15, 2);
    lamp2.position.set(-28, y + 2.1, 28.4);
    scene.add(lamp2);

    function place(h, x, z, yaw, mode) {
        h.position.set(x, y, z);
        h.rotation.y = yaw;
        h.userData.mode = mode;
        if (mode === "sit") h.userData.sitHips = 0.5;
        scene.add(h);
        crowds.push(h);
    }
    place(randomPedestrian(0.22, { outfit: "lady", anim: "sit" }), -14.2, 27.7, 0, "sit");
    place(randomPedestrian(0.48, { outfit: "salesman", anim: "idle" }), -4.2, 27.9, 0.3, "idle");
    place(randomPedestrian(0.71, { outfit: "hood", anim: "lean" }), 1.4, 28.3, -1.2, "lean");
    place(randomPedestrian(0.11, { outfit: "clerk", anim: "idle" }), -26.5, 28.0, 0.5, "idle");

    return { root, ...localTrain(root, y), crowds, lamp };
}

export function updateSubway(under, dt) {
    if (!under?.train) return;
    under.elapsed = (under.elapsed + dt) % 19;
    const motion = trainMotion(under.elapsed);
    under.train.position.x = motion.x;
    under.doors[0].position.x = -.56 * motion.open;
    under.doors[1].position.x =  .56 * motion.open;
}
