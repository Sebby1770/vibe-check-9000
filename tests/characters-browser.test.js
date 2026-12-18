import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

// Run against the unbuilt local site. No gameplay, saves or user browser profile.
const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "characters-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args], {
    encoding: "utf8", timeout: 120000, env: { ...process.env, AGENT_BROWSER_ARGS: "--mute-audio" },
});

async function exercise() {
    const { createHuman, animateHuman } = await import("../js/human.js");
    const { NPCS } = await import("../js/people.js");
    const { Vector3, Quaternion } = await import("three");
    const check = (value, msg) => { if (!value) throw new Error(msg); };
    const person = id => createHuman({ ...NPCS.find(n => n.id === id), name: null, scale: 1 });
    const seen = new Set();
    const inspect = (h) => {
        const mesh = h.userData.body;
        const g = mesh.geometry;
        if (seen.has(g)) return;
        seen.add(g);
        const a = g.attributes, n = a.position.count;
        check(g.index.count / 3 < 14000 && n < 9500, mesh.name + " exceeds budget");
        check(g.index.array.every(i => i < n), "invalid index");
        for (const attr of Object.values(a)) check(attr.count === n && attr.array.every(Number.isFinite), "non-finite data");
        const weights = a.skinWeight.array, bones = a.skinIndex.array;
        check(weights.every(w => w >= 0 && w <= 1), "skin weight out of range");
        check(bones.every(i => i < mesh.skeleton.bones.length), "unknown joint");
        check(a.slot.array.every(k => mesh.material.userData.palette[k]), "missing swatch");
        for (let i = 0; i < weights.length; i += 4) {
            const sum = weights[i] + weights[i+1] + weights[i+2] + weights[i+3];
            check(Math.abs(sum - 1) < 1e-6, "non-normalized skinning");
        }
    };
    const stage = ["rexa", "velma", "ion", "bruno", "scotty"].map(person);
    for (const h of stage) inspect(h);
    const suit = createHuman({ outfit: "salesman", fabric: 0xaabbcc });
    const other = createHuman({ outfit: "salesman", fabric: 0x665544 });
    check(suit.userData.body.geometry === other.userData.body.geometry, "tailoring cache miss");
    check(suit.userData.body.material !== other.userData.body.material, "palette shared across people");
    const coat = createHuman({ outfit: "hood", umbrella: true });
    const sax = createHuman({ outfit: "salesman", scarf: false, mouth: false });
    const [dj, singer, bartender] = stage;
    let tapMin = 5, tapMax = -5, poses = 0;
    const at = bone => bone.getWorldPosition(new Vector3());
    for (const h of [suit, coat, sax, ...stage]) {
        inspect(h);
        const data = h.userData, j = data.joints;
        data.phase = 0;
        animateHuman(h, .08, { mode: "idle" });
        check(data.eyelids[0].scale.y === .08, "blink shut");
        animateHuman(h, 2, { mode: "idle" });
        check(data.eyelids[0].scale.y === 1, "blink open");
        for (let i = 0; i < 24; i++) {
            const t = i / 9;
            data.danceStyle = i % 7;
            for (const mode of ["walk", "sit", "idle", "dance", "hail", "lean", "sax"]) {
                animateHuman(h, t, { mode, bpm: 114 });
                h.updateWorldMatrix(true, true);
                poses++;
                for (const bone of data.body.skeleton.bones) check(bone.matrixWorld.elements.every(Number.isFinite), "non-finite pose");
                if (mode === "walk" || mode === "idle" || mode === "dance") {
                    const planted = Math.min(...data.feet.map(f => at(f).y));
                    check(Math.abs(planted - .08) < .014, mode + " support foot " + planted);
                }
                if (h === sax && mode === "sax") {
                    const left = j.spine.worldToLocal(at(j.lHand)), right = j.spine.worldToLocal(at(j.rHand));
                    check(left.distanceTo(new Vector3(-.055,.27,.44)) < 1e-6 && right.distanceTo(new Vector3(.005,.15,.42)) < 1e-6, "sax grip");
                }
                if (h === coat && (mode === "walk" || mode === "idle")) {
                    const u = data.umbrella;
                    check(at(u).distanceTo(at(j.lHand)) < 1e-6, "umbrella grip");
                    check(new Vector3(0,1,0).applyQuaternion(u.getWorldQuaternion(new Quaternion())).y > .999, "umbrella tilt");
                    check(at(u.children[1]).y - at(j.head).y > .25, "canopy clearance");
                }
                if (h === singer && mode === "idle") {
                    check(at(j.lHand).distanceTo(new Vector3(-.182, 1.323, .272)) < .001, "microphone drift");
                }
                if (h === dj && mode === "dance") {
                    const y = at(j.lHand).y;
                    tapMin = Math.min(tapMin, y);
                    tapMax = Math.max(tapMax, y);
                    const ear = j.head.localToWorld(new Vector3(.118, 0, 0));
                    check(at(j.rHand).distanceTo(ear) < .105, "headphone drift");
                }
            }
        }
    }
    check(tapMax - tapMin > .04, "mixer hand static");
    animateHuman(bartender, .3, {mode: "idle", talking: true});
    check(bartender.userData.jaw.position.y < 0, "speech articulation");
    animateHuman(bartender, .3, {mode: "idle"});
    check(bartender.userData.jaw.position.y === 0, "speech reset");
    return { silhouettes: seen.size, poses };
}

try {
    for (const detail of ["high", "low"]) {
        cli("open", base + "/tests/character-studio.html?detail=" + detail);
        cli("wait", "--fn", "!!window.metrics", "--timeout", "45000");
        const { calls, metrics } = JSON.parse(cli("eval", "window.metrics"));
        assert.equal(calls, metrics.length, "one draw per unlabelled body");
        const triangles = metrics.reduce((n, m) => n + m.triangles, 0);
        assert.ok(triangles < 87912, "baseline triangle budget exceeded");
        const stats = JSON.parse(cli("eval", "(" + exercise.toString() + ")()"));
        assert.ok(stats.poses > 1000);
        assert.equal(cli("errors").trim(), "");
        console.log(detail, { calls, triangles, ...stats });
    }
} finally { cli("close"); }
