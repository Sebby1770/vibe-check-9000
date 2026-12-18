// Run this against the game on loopback. No private state or browser profile is needed.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const command = execFileSync("npx", ["--yes","--package=agent-browser@0.37.1","-c","command -v agent-browser"], {encoding:"utf8"}).trim();
const cli = (...args) => execFileSync(command, ["--session","design-" + process.pid,...args], {
    encoding:"utf8", timeout:120000, env:{...process.env, AGENT_BROWSER_ARGS: "--mute-audio"},
});
const run = s => JSON.parse(cli("eval",s));

async function examine() {
    const api = window.__vibeInspect;
    const { scene, city, club } = api.world;
    const { RepeatWrapping } = await import("three");
    const targets = {};
    async function visit(pose) {
        api.place(...pose);
        for(let n=0;n<4;n++) await new Promise(requestAnimationFrame);
        return api.snapshot();
    }
    const actors = Object.fromEntries(club.namedPeople.map(p => [p.id,p.obj]));
    for (const [id,pose] of Object.entries({
        rexa:[.35,-9.42,.35,-11.15],
        velma:[.1,-11.29,.1,-13.05,4.4],
        ion:[-12.94,.4,-15.54,.4],
        miles:[-8.4,29.19,-8.4,28.2,-5.2],
    })) {
        const { target } = await visit(pose);
        targets[id] = target;
    }
    const calls = (await visit([-19.2,28.45,0,29,-5.2])).render.calls;
    const {root,doors} = city.under;
    const floor = root.children.find(o => o.material?.map?.name === "Rivoli terrazzo").material;
    const maps = [floor.map, floor.normalMap, floor.roughnessMap];
    const tile = maps[0].image;
    const px = tile.getContext("2d").getImageData(0,0,256,256).data;
    // One continuous grout line on both edges. The repeating floor should have
    // no light line in the seam from unpainted pixels or clamped normal maps.
    let seam = true;
    for (let i=0; i<256; i++) for (let c=0; c<4; c++) {
        if(px[4*i+c] !== px[4*(255*256+i)+c] ||
           px[4*i*256+c] !== px[4*(i*256+255)+c]) seam=false;
    }
    city.under.elapsed=6;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const gap=doors[1].position.x-doors[0].position.x;
    const {zone} = await visit([346,-4,369,-8]);
    const hall = scene.getObjectByName("Meridian transmitter hall");
    const stage = scene.getObjectByName("Moonlight bandstand");
    const poster = stage.children.find(o=>o.material?.map?.image?.width===512)?.material.map.image;
    const printed = poster && poster.getContext("2d").getImageData(50,50,400,400).data;
    const inks = new Set();
    for (let i=0; i<printed?.length; i+=1732) inks.add(printed[i]);
    const end=await visit([0,8,0,-13]);
    return {
        targets, gap, zone, seam, inks: inks.size,
        risers:[actors.rexa.position.y,actors.velma.position.y],
        maps:maps.every(m=>m?.wrapS===RepeatWrapping && m.wrapT===RepeatWrapping),
        calls, streetRestored:end.render.calls>calls,
        restored:root.visible && stage.visible && hall.visible && actors.ion.visible,
    };
}

try {
    cli("open",base+"/?quality=high&inspect=1");
    cli("wait","--fn","!!window.__vibeInspect && !document.getElementById('enterBtn').disabled","--timeout","60000");
    run("document.getElementById('enterBtn').click();true");
    const r=run("("+examine.toString()+")()");
    console.log(r);
    for(const [name, target] of Object.entries(r.targets)) assert.equal(target,name,name+" interaction");
    assert.equal(r.zone,"meridian");
    assert.ok(r.gap>1.10 && r.gap<1.13);
    assert.ok(r.maps && r.seam, "physical tile maps repeat and meet at the grout");
    assert.ok(r.inks>48, "the illustrated playbill loaded");
    assert.ok(r.calls<550 && r.streetRestored && r.restored, "station hides the street only while drawing underground");
    assert.ok(Math.abs(r.risers[0]-.652)<1e-6 && Math.abs(r.risers[1]-4.84)<1e-6);
    assert.equal(cli("errors").trim(),"");
    console.log("Stage, club, subway and transmitter walkthrough passed.");
} finally { cli("close"); }
