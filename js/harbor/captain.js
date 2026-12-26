import { createVoyage, tourStep } from "./voyage.js";
import { createMotor } from "./sound.js";
import { createChart } from "./chart.js";
import {
    clamp,
    delta,
    drive,
    range,
    bearing,
    courses,
    paintNames,
    flags,
    newLaunch,
    makeRace,
    raceTick,
    timeLabel,
    awardHarbor,
} from "./navigation.js";

const views = ["Chase", "Helm", "High", "Cinema"];
const times = [
    ["City time", null],
    ["Sunset", 18.55],
    ["Night", 23.25],
    ["Dawn", 6.2],
    ["Noon", 12],
];
const keyMap = {
    w: "ahead",
    s: "astern",
    a: "port",
    d: "starboard",
    arrowup: "ahead",
    arrowdown: "astern",
    arrowleft: "port",
    arrowright: "starboard",
};
const actionMap = { q: "view", x: "photo", h: "horn", p: "menu", escape: "menu", r: "reset", t: "light" };
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const count = (state) => state.stamps.filter(Boolean).length;
export function createCaptain({ world, hud, controls, audio, viewfinder, read, save, resume, touch }) {
    const modal = document.createElement("dialog");
    modal.id = "sail";
    modal.setAttribute("aria-label", "North River Boat Club");
    document.body.append(modal);
    const motor = createMotor(audio),
        $ = (s) => modal.querySelector(s);
    let voyage,
        boat,
        returnTo,
        mode = "free",
        race,
        view = 0,
        light = 0,
        photo = false,
        paused = false,
        t = 0,
        distance = 0,
        lastBump = -1,
        lastChart = 0;
    let waterTime = 0,
        chart,
        yaw = 0,
        pitch = 0,
        drag,
        notice,
        until = 0,
        receipt,
        coasting = 0;
    const held = new Set(),
        screenKeys = new Map();
    function release() {
        held.clear();
        screenKeys.clear();
        drag = null;
        for (const btn of modal.querySelectorAll(".pressed")) btn.classList.remove("pressed");
    }
    function updateSound() {
        motor.update({ active: !!boat, paused: paused || photo, steer: boat?.steer, speed: boat?.speed, t });
    }
    function cue(text, kind, seconds = 2.5) {
        notice = text;
        until = t + seconds;
        if (kind) motor.cue(kind);
    }
    function board(fromTitle = false) {
        if (boat || controls.frozen) return;
        if (world.renderer.xr.isPresenting) {
            hud.toast("Leave VR before boarding.");
            return;
        }
        controls.stand();
        returnTo = { position: world.camera.position.clone(), rotation: world.camera.quaternion.clone(), fromTitle };
        hud.setPhase("activity");
        voyage ??= createVoyage(world);
        document.body.classList.add("afloat");
        modal.showModal();
        view = 0;
        light = 0;
        start("free");
    }
    function dock() {
        if (!boat) return;
        release();
        paused = photo = false;
        voyage.moor(read().paint);
        boat = race = null;
        updateSound();
        document.body.classList.remove("afloat");
        modal.close();
        modal.innerHTML = "";
        world.setFov(controls.fov);
        if (returnTo.fromTitle) {
            controls.place(516.4, 28.5, 510, 28.5);
            world.camera.lookAt(509, 1.86, 28.5);
        } else {
            world.camera.position.copy(returnTo.position);
            world.camera.quaternion.copy(returnTo.rotation);
        }
        resume();
        hud.toast(
            returnTo.fromTitle
                ? "Club ahead  ·  Turn around to board"
                : touch
                  ? "Tap Use to board again"
                  : "E · Board again   K · Pier guide",
            "#ffde9d",
        );
    }
    function start(kind, index) {
        if (kind === "tour" && mode !== "tour" && !hud.reducedFx) view = 3;
        if (kind !== "tour" && view === 3) view = 0;
        boat = newLaunch();
        mode = kind;
        receipt = null;
        race = kind === "race" ? makeRace(index) : null;
        yaw = pitch = t = distance = lastChart = coasting = 0;
        lastBump = -1;
        voyage.setSail(boat);
        showHelm();
        if (race) cue("Start the clock with the throttle", "launch", 5);
        else if (kind === "tour") cue("Scenic cruise  ·  Drag to look around", "launch", 4);
        else
            cue(touch ? "Hold ▲ to go  ·  Drag to look" : "W / S  Throttle   ·   A / D  Steer   ·   Drag to look", "launch", 6);
    }
    function showHelm() {
        paused = false;
        release();
        modal.className = "sailing";
        modal.dataset.mode = mode;
        modal.innerHTML = `<div class="nr-water" tabindex="0" aria-label="Drag to look around"></div>
            <div class="nr-title"><strong></strong><small></small></div>
            <div class="nr-tools">
                <button data-act="light" title="Change light (T)"></button>
                <button data-act="view" title="Change view (Q)"></button>
                <button data-act="photo" aria-label="Photo mode (X)">${icon("camera")}</button>
                <button data-act="menu" class="nr-prime">Boat Club</button>
            </div>
            <div class="nr-bearing"><i>↑</i><span></span></div>
            <div class="nr-toast" role="status"></div>
            <canvas class="nr-chart" width="440" height="440" aria-label="Nautical chart"></canvas>
            <div class="nr-dial"><div><b>0</b> MPH</div><span></span></div>
            <div class="nr-speedline"></div>
            <div class="nr-wheel"><button data-hold="port" aria-label="Steer left">◀</button><button data-hold="starboard" aria-label="Steer right">▶</button></div>
            <div class="nr-thrust"><button data-hold="ahead" aria-label="Throttle">▲</button><button data-hold="astern" aria-label="Brake and reverse">▼</button></div>
            <div class="nr-levers"><button data-act="horn" title="H">Horn</button>
            ${mode === "tour" ? '<button data-act="take">Take wheel</button>' : '<button data-act="reset" title="R">Reset</button>'}</div>`;
        chart = createChart($(".nr-chart"));
        lastChart = -1;
        const water = $(".nr-water");
        water.focus();
        water.onpointerdown = (e) => {
            if (e.button !== 0) return;
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
            water.setPointerCapture(e.pointerId);
        };
        water.onpointermove = (e) => {
            if (drag?.id !== e.pointerId) return;
            yaw = delta(yaw - (e.clientX - drag.x) * 0.006);
            pitch = clamp(pitch - (e.clientY - drag.y) * 0.004, -0.56, 0.39);
            drag.x = e.clientX;
            drag.y = e.clientY;
        };
        water.onlostpointercapture = () => {
            drag = null;
        };
        for (const btn of modal.querySelectorAll("[data-hold]")) {
            btn.onpointerdown = (e) => {
                e.preventDefault();
                btn.setPointerCapture(e.pointerId);
                screenKeys.set(e.pointerId, btn.dataset.hold);
                btn.classList.add("pressed");
            };
            btn.onlostpointercapture = (e) => {
                screenKeys.delete(e.pointerId);
                btn.classList.remove("pressed");
            };
        }
        updateSound();
        buttons();
    }
    function buttons() {
        $('[data-act="view"]').textContent = views[view];
        $('[data-act="light"]').textContent = times[light][0];
    }
    function menu() {
        release();
        paused = true;
        updateSound();
        const s = read(),
            paints = [true, s.best.some(Boolean), count(s) === flags.length];
        modal.className = "in-club";
        modal.innerHTML = `<section class="nr-bill">
        <header><div><small>Pier 47 &nbsp; / &nbsp; Midtown &nbsp; / &nbsp; 1954</small><h2>North River <em>Boat Club</em></h2></div>
        <button data-act="dock">Dock &amp; walk</button></header>
        ${receipt ? `<div class="nr-result" role="status">${receipt}</div>` : ""}
        <div class="nr-choices">
        <button data-act="free"><strong>Free cruise</strong><span>Collect gold stars &nbsp; ${count(s)} / 6</span></button>
        <button data-act="tour"><strong>Scenic tour</strong><span>Automatic &nbsp; · &nbsp; Drag to look</span></button>
        </div>
        <h3>Time trials <span>Pass between each pair of buoys</span></h3>
        <div class="nr-races">${courses.map((c, i) => `<button data-course="${i}"><i>0${i + 1}</i><strong>${c.name}</strong><span>${c.points.length} gates</span><span>Gold · ${c.gold}s</span><b>${s.best[i] ? (s.best[i] <= c.gold * 1000 ? "★ " : "") + timeLabel(s.best[i] / 1000) : "Race →"}</b></button>`).join("")}</div>
        <h3>Bluebird <span>Paint the hull</span></h3>
        <div class="nr-paint">${paintNames.map((name, i) => `<button data-paint="${i}" aria-pressed="${s.paint === i}" ${paints[i] ? "" : "disabled"}><i></i>${name}${paints[i] ? "" : `<small>${i === 1 ? "Finish a race" : "Find 6 stars"}</small>`}</button>`).join("")}</div>
        <footer>
        <p>${touch ? "Hold ▲ to accelerate and ▼ to reverse. Use the arrows to steer." : "W/S throttle · A/D steer · Q view · X photo · H horn · R restart · Esc menu"}<br>Earn Comet Pier tickets for stamps and races.</p>
        <button data-act="resume" class="nr-prime">${receipt ? "Free cruise" : "Resume"}</button>
        </footer></section>`;
        modal.scrollTop = 0;
        $('[data-act="resume"]').focus({ preventScroll: true });
    }
    function toggleMenu() {
        if (!paused) menu();
        else if (receipt) start("free");
        else showHelm();
    }
    function frame(dt) {
        voyage.frame({
            boat,
            mode,
            race,
            state: read(),
            view,
            yaw,
            pitch,
            distance,
            waterTime,
            reduced: hud.reducedFx,
            t,
            dt,
            daylight: world.daylight.daylight,
            photo,
        });
    }
    function choose(action) {
        if (!boat || photo) return;
        if (action === "menu" || action === "resume") return toggleMenu();
        if (action === "dock") return dock();
        if (action === "tour" || action === "free") return start(action);
        if (paused) return;
        switch (action) {
            case "light":
                light = (light + 1) % times.length;
                buttons();
                break;
            case "view":
                view = (view + 1) % (mode === "tour" ? views.length : 3);
                yaw = pitch = 0;
                buttons();
                break;
            case "reset":
                start(mode, race?.index);
                break;
            case "horn":
                motor.horn();
                break;
            case "take":
                mode = "free";
                if (view === 3) view = 0;
                yaw = pitch = 0;
                showHelm();
                cue("You have the wheel");
                break;
            case "photo":
                release();
                photo = true;
                updateSound();
                modal.close();
                frame(0);
                viewfinder.open(() => {
                    photo = false;
                    modal.showModal();
                    $(".nr-water").focus();
                    updateSound();
                });
                break;
        }
    }
    modal.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b || b.disabled) return;
        const { course, paint, act } = b.dataset;
        if (course != null) start("race", +course);
        else if (paint != null) {
            save({ ...read(), paint: +paint }, 0);
            menu();
        } else choose(act);
    };
    modal.oncancel = (e) => {
        e.preventDefault();
        toggleMenu();
    };
    modal.onkeydown = (e) => {
        e.stopPropagation();
        if (e.metaKey || e.altKey || e.ctrlKey) return;
        const k = e.key.toLowerCase();
        if (!paused && keyMap[k]) {
            held.add(k);
            e.preventDefault();
        } else if (actionMap[k]) {
            e.preventDefault();
            if (!e.repeat) choose(actionMap[k]);
        }
    };
    window.addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
    window.addEventListener("blur", () => {
        if (boat && !paused && !photo) menu();
    });
    const pressed = (id) => [...held].some((k) => keyMap[k] === id) || [...screenKeys.values()].includes(id);
    function reward(type, index) {
        const result = awardHarbor(read(), type, index, race?.elapsed);
        save(result.state, result.tickets);
        return result;
    }
    function finishRace() {
        const r = reward("finish", race.index);
        receipt = `${r.gold ? "★ Gold · " : ""}${courses[race.index].name} &nbsp; ${timeLabel(race.elapsed)} ${r.record ? " · Personal best" : ""} &nbsp; +${r.tickets} tickets`;
        coasting = 0.96;
        cue("Finish  ·  " + timeLabel(race.elapsed), "finish");
    }
    function hudTick() {
        const state = read(),
            stamps = count(state);
        const target = race
            ? courses[race.index].points[race.next]
            : mode === "free"
              ? flags.filter((_, i) => !state.stamps[i]).sort((a, b) => range(boat, a) - range(boat, b))[0]
              : null;
        $(".nr-title strong").textContent = race ? courses[race.index].name : mode === "tour" ? "North River tour" : "Bluebird";
        $(".nr-title small").textContent = race
            ? `Gates ${race.next} / ${courses[race.index].points.length}`
            : mode === "tour"
              ? Math.round((100 * distance) / voyage.path.getLength()) + "%  ·  Autopilot"
              : `Harbor stamps   ${stamps} / ${flags.length}`;
        const pointer = $(".nr-bearing");
        pointer.hidden = !target;
        if (target) {
            const relative = bearing(boat, target);
            $(".nr-bearing i").style.transform = `rotate(${relative}rad)`;
            $(".nr-bearing span").textContent =
                `${race ? "Gate " + (race.next + 1) : "★"}  ${Math.ceil(range(boat, target))} m`;
        }
        const toast = $(".nr-toast");
        toast.hidden = t >= until;
        toast.textContent = notice;
        $(".nr-dial b").textContent = Math.round(Math.abs(boat.speed) * 2.23694);
        $(".nr-dial span").textContent = race
            ? timeLabel(race.elapsed)
            : mode === "tour"
              ? "On tour"
              : boat.speed < -0.25
                ? "Reverse"
                : "Free cruise";
        $(".nr-speedline").style.transform = `scaleX(${Math.abs(boat.speed) / 23})`;
        if (t - lastChart > 0.055 || t < lastChart) {
            chart({ boat, race, state, target, mode, t });
            lastChart = t;
        }
    }
    function tick(dt, time) {
        if (!boat) {
            if (world.camera.position.x > 442 && Math.abs(world.camera.position.z - 23) < 48 && !voyage) {
                voyage = createVoyage(world);
                voyage.moor(read().paint);
            }
            return;
        }
        if (paused || photo) return;
        waterTime = time;
        t += dt;
        const turn = Number(pressed("starboard")) - Number(pressed("port")),
            power = Number(pressed("ahead")) - Number(pressed("astern"));
        if (coasting > 0) {
            coasting -= dt;
            if (coasting <= 0) {
                menu();
                return;
            }
            drive(boat, dt, 0, 0);
        } else if (mode === "tour") {
            const u = tourStep(voyage.path, boat, distance);
            distance += dt * boat.speed;
            if (u >= 1) {
                receipt = "Tour complete · Welcome back to Pier 47";
                menu();
                return;
            }
        } else {
            if (drive(boat, dt, power, turn) && t - lastBump > 0.8) {
                cue("Clear the quay  ·  Reverse and turn", "bump");
                lastBump = t;
            }
            if (race) {
                if (raceTick(race, boat, power, dt)) {
                    if (race.done) finishRace();
                    else cue("Gate " + race.next + "  ·  " + timeLabel(race.elapsed), "gate", 1.1);
                }
            } else {
                flags.forEach((f, i) => {
                    if (!read().stamps[i] && range(boat, f) < 7.6) {
                        const result = reward("stamp", i);
                        cue(
                            `${f[2]}  ·  +${result.tickets} tickets${count(result.state) === 6 ? "  ·  Midnight unlocked" : ""}`,
                            "stamp",
                        );
                    }
                });
            }
        }
        if (!drag && Math.abs(boat.speed) > 1 && (mode !== "tour" || view === 3)) {
            yaw *= Math.exp(-3 * dt);
            pitch *= Math.exp(-3 * dt);
        }
        frame(dt);
        updateSound();
        hudTick();
    }
    return {
        board,
        tick,
        lens() {
            if (boat) voyage.lens(view);
        },
        get active() {
            return !!boat;
        },
        get seconds() {
            return boat && light ? times[light][1] * 3600 : null;
        },
        snapshot() {
            return boat && { ...boat, mode, view, light, paused, distance, race: race && { ...race }, receipt };
        },
    };
}
