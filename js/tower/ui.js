import {
    FLOORS,
    countStamps,
    stamps,
    PRIZE,
    STAR_MAPS,
    chartStep,
    presets,
    pattern,
    playable,
    tracks,
    activeStep,
} from "./pass.js";
import { advance, bowl, newGame } from "./bowling.js";
import { arrival } from "./layout.js";
import { createPlayer, renderRecord } from "./sound.js";
import { PLAZA } from "../openworld/belmont-layout.js";

export function createTowerUI({ hud, world, audio, controls, pass, save, resume, touch }) {
    const modal = document.createElement("dialog");
    modal.className = "tower";
    modal.setAttribute("aria-labelledby", "towerTitle");
    document.body.append(modal);
    const speaker = createPlayer(audio);
    const $ = (selector) => modal.querySelector(selector);
    const on = (selector, callback) => ($(selector).onclick = callback);
    let mode = "",
        fromPause = false,
        session = null,
        preview = null,
        draft = null,
        lit = -1;
    const equip = world.tower.equipment;
    function resetLane() {
        if (session) {
            equip.reset();
            world.camera.position.copy(session.origin);
            world.camera.quaternion.copy(session.look);
            world.setFov(controls.fov);
            session = null;
        }
        modal.classList.remove("rolling");
    }
    function close(toPause = fromPause) {
        if (mode === "travel") return;
        resetLane();
        preview = null;
        modal.close();
        mode = "";
        if (toPause) hud.setPhase("pause");
        else resume();
    }
    modal.oncancel = (e) => {
        e.preventDefault();
        close();
    };
    modal.onkeydown = (e) => {
        e.stopPropagation();
        if (mode !== "bowl" || session.game.shot || session.game.done) return;
        if (e.code === "Space" && e.target.tagName !== "BUTTON") {
            e.preventDefault();
            release();
        }
        if (e.target.tagName !== "INPUT" && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            const input = $("#laneAim");
            input.valueAsNumber += e.key === "ArrowLeft" ? -5 : 5;
            aim();
        }
    };
    function panel(id, kicker, title, content) {
        if (!modal.open) {
            fromPause = hud.phase === "pause";
            hud.setPhase("activity");
        }
        mode = id;
        modal.dataset.view = id;
        modal.innerHTML = `<header><div><small>${kicker}</small><h2 id="towerTitle">${title}</h2></div><button class="tower-close" aria-label="Close">×</button></header>${content}`;
        on(".tower-close", () => close());
        if (!modal.open) modal.showModal();
        modal.scrollTop = 0;
    }
    function move(spot) {
        controls.sit({ ...spot, eye: 1.7 });
        controls.stand();
    }
    function arrive(id) {
        move(arrival(id));
        const floor = FLOORS.find((f) => f.id === id);
        const prompt =
            id === "lanes"
                ? "Lane 07 is straight ahead"
                : id === "studio"
                  ? "Walk up to the mixing desk"
                  : id === "roof"
                    ? "Walk up to the brass telescope"
                    : "Photo Salon desk ahead";
        hud.setZone(id, floor.title.toUpperCase());
        hud.toast(prompt + (touch ? " · Tap Use" : " · Press E"), "#ffdb94");
    }
    function ride(id) {
        const floor = FLOORS.find((f) => f.id === id);
        mode = "travel";
        modal.dataset.view = mode;
        modal.innerHTML = `<div class="lift-ride"><small>THE BELMONT PLAZA</small><b>${floor.number}</b><h2 id="towerTitle">${floor.title}</h2></div>`;
        const delay = hud.reducedFx ? 0 : 420;
        setTimeout(() => {
            move(arrival(id));
            setTimeout(() => {
                speaker.effect("lift");
                mode = "pass";
                close(false);
                arrive(id);
            }, delay);
        }, delay);
    }
    function directory(locked = "") {
        const p = pass(),
            marks = stamps(p),
            count = countStamps(p);
        const status = {
            roof: p.charts + " / 3 charts",
            studio: p.song ? "On air" : "Studio A",
            lanes: "Best " + p.best + " / 30",
            plaza: "Lobby",
        };
        const hint =
            locked ||
            (count === 3
                ? p.paid
                    ? "Encore available at the rooftop telescope."
                    : "Three stamps! Visit the telescope for the $" + PRIZE + " finale."
                : "Collect three stamps for the $" + PRIZE + " rooftop finale. Visit in any order.");
        panel(
            "pass",
            "The Belmont Plaza   /   Guest elevator",
            "Starlight Pass",
            `
            <div class="tower-status"><strong>${count} / 3</strong><span>${hint}</span></div>
            <div class="tower-stops">${FLOORS.map(
                (f) => `<button data-stop="${f.id}" ${locked ? "disabled" : ""}>
            <b>${f.number}</b><span><strong>${f.title}</strong>${f.activity}</span><em>${marks[f.id] ? "✦ " : ""}${status[f.id]}</em></button>`,
            ).join("")}</div>
            <footer>Select a floor to ride the express elevator.</footer>`,
        );
        modal.querySelectorAll("[data-stop]").forEach((b) => (b.onclick = () => ride(b.dataset.stop)));
    }
    function changeFloorButton() {
        on(".next-floor", () => {
            preview = null;
            resetLane();
            directory();
        });
    }
    const elevator = '<button class="next-floor">Elevator ↗</button>';
    function bowling() {
        const camera = world.camera;
        session = {
            game: newGame(),
            origin: camera.position.clone(),
            look: camera.quaternion.clone(),
            aim: 0,
            hook: 0,
            power: 11,
        };
        panel(
            "bowl",
            "Belmont   /   Lane 07",
            "Lucky Lanes",
            `
            <div class="lane-score"><div class="frames"></div><output aria-live="polite"></output></div>
            <div class="lane-controls">
            <label>Aim <input id="laneAim" type="range" min="-100" max="100" value="0" step="5"></label>
            <label>Hook <input id="laneHook" type="range" min="-100" max="100" value="0" step="10"></label>
            <label>Power <input id="lanePower" type="range" min="7" max="15" value="11"></label>
            <button class="gold throw">Roll ball</button></div>
            <footer>Score 12 in three frames for a stamp. Up to two rolls per frame, one point per pin.</footer>`,
        );
        modal.querySelectorAll("input").forEach((i) => (i.oninput = aim));
        on(".throw", release);
        scoreboard("Find the pocket just off centre.");
        aim();
        $(".throw").focus();
    }
    function aim() {
        const s = session;
        s.aim = $("#laneAim").valueAsNumber / 100;
        s.hook = $("#laneHook").valueAsNumber / 100;
        s.power = $("#lanePower").valueAsNumber;
        equip.paint(s.game, s.aim, s.hook);
    }
    function scoreboard(label) {
        const g = session.game;
        $(".frames").innerHTML =
            [0, 1, 2].map((i) => `<span>Frame ${i + 1}<b>${g.scores[i] ?? "–"}</b></span>`).join("") +
            `<span>Total<b>${g.total}</b></span>`;
        $("output").textContent = label;
    }
    function release() {
        const s = session;
        if (!bowl(s.game, s.aim, s.hook, s.power)) return;
        modal.classList.add("rolling");
        $(".throw").disabled = true;
        speaker.effect("roll");
        scoreboard("Ball in play");
    }
    function animateBowling(dt) {
        const { game, aim, hook } = session;
        const shot = game.shot;
        if (shot) {
            const contact = shot.contact;
            const result = advance(game, dt);
            if (!contact && shot.contact) speaker.effect("pins");
            if (result) {
                modal.classList.remove("rolling");
                if (game.done) {
                    save({ type: "bowl", score: game.total });
                    scoreboard(game.total + " / 30 · " + (game.total >= 12 ? "Stamp earned" : "Try for 12"));
                    $(".lane-controls").innerHTML = `<button class="gold replay">Bowl again</button>${elevator}`;
                    on(".replay", () => {
                        resetLane();
                        bowling();
                    });
                    changeFloorButton();
                    $("footer").textContent = "Personal best · " + pass().best + " pins";
                } else {
                    $(".throw").disabled = false;
                    $(".throw").textContent = game.second ? "Second ball" : "Next frame";
                    scoreboard(result.label);
                    $(".throw").focus();
                }
            }
        }
        equip.paint(game, aim, hook);
        const cam = world.camera;
        const follow = shot && !game.done && !hud.reducedFx ? Math.min(1, (shot.t * shot.power) / 15.7) : 0;
        const u = follow * follow * (3 - 2 * follow);
        cam.position.set(PLAZA.x, 18 + 1.46 + u * 0.29, PLAZA.z + 9.5 - 15.85 * u);
        cam.lookAt(PLAZA.x, 18 + 0.27, PLAZA.z + 1.8 - 13.33 * u);
        cam.fov = cam.aspect < 1 ? 64 : 49;
        cam.updateProjectionMatrix();
    }
    function studio() {
        draft = pattern(pass().song || presets[0]);
        panel(
            "studio",
            "WBLM 900   /   Studio A",
            "Cut a record",
            `
        <p>Tap the keys to arrange a loop. Use a drum and a melody, then broadcast it to the city.</p>
        <div class="mix-bar">${presets.map((p, i) => `<button data-preset="${i}">${p.name}</button>`).join("")}
        <button class="clear">Clear</button><label>Tempo <input type="range" aria-label="Tempo" min="70" max="160" step="1"><b class="bpm"></b></label></div>
        <div class="mix-scroll"><div class="mix-grid">${tracks.map((name, row) => `<span>${name}</span>${Array.from({ length: 16 }, (_, i) => `<button aria-label="${name} step ${i + 1}" data-row="${row}" data-step="${i}"></button>`).join("")}`).join("")}</div></div>
        <div role="status" class="mix-status"></div>
        <footer><button class="play">Play loop</button><button class="gold publish">Broadcast</button><button class="export">Save WAV</button>${elevator}</footer>`,
        );
        const notice = $(".mix-status"),
            tempo = $("input"),
            pad = [...modal.querySelectorAll("[data-step]")];
        const refresh = () => {
            pad.forEach((b) => b.setAttribute("aria-pressed", String(activeStep(draft.rows[b.dataset.row], +b.dataset.step))));
            tempo.value = draft.bpm;
            $(".bpm").textContent = draft.bpm + " BPM";
            $(".publish").disabled = !playable(draft);
            $(".export").disabled = !draft.rows.some(Boolean);
            notice.textContent = audio.muted
                ? "Sound is muted in game settings."
                : playable(draft)
                  ? "Ready for air. Press R in a car to tune to WBLM after broadcasting."
                  : "Add at least one beat and one pitched note.";
        };
        tempo.oninput = () => {
            draft.bpm = tempo.valueAsNumber;
            refresh();
        };
        pad.forEach(
            (b) =>
                (b.onclick = () => {
                    draft.rows[b.dataset.row] ^= 1 << +b.dataset.step;
                    refresh();
                }),
        );
        modal.querySelectorAll("[data-preset]").forEach(
            (b) =>
                (b.onclick = () => {
                    draft = pattern(presets[b.dataset.preset]);
                    refresh();
                }),
        );
        on(".clear", () => {
            draft.rows.fill(0);
            refresh();
        });
        on(".play", () => {
            preview = !preview;
            $(".play").textContent = preview ? "Stop loop" : "Play loop";
        });
        on(".publish", () => {
            save({ type: "publish", song: draft });
            preview = true;
            $(".play").textContent = "Stop loop";
            notice.textContent = "On air · Studio stamp earned. Your record plays on the roof and on WBLM in cars.";
        });
        on(".export", async (e) => {
            const button = e.currentTarget;
            button.disabled = true;
            button.textContent = "Pressing…";
            try {
                const blob = await renderRecord(pattern(draft));
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "WBLM-900.wav";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            } catch {
                notice.textContent = "Couldn’t export the record in this browser.";
            } finally {
                button.textContent = "Save WAV";
                button.disabled = false;
            }
        });
        refresh();
        changeFloorButton();
    }
    function animateMix(beat) {
        if (mode !== "studio") return;
        const next = preview ? beat : -1;
        if (next === lit) return;
        modal.querySelectorAll(".lit").forEach((b) => b.classList.remove("lit"));
        if (next >= 0) modal.querySelectorAll('[data-step="' + next + '"]').forEach((b) => b.classList.add("lit"));
        lit = next;
    }
    function telescope() {
        const p = pass(),
            index = p.charts;
        if (index === STAR_MAPS.length) {
            const ready = countStamps(p) === 3;
            panel(
                "roof",
                "Starlight Gardens   /   Observatory",
                "The night sky",
                `<div class="constellation-medal">✦</div>
            <p>All three charts are complete. ${ready ? (p.paid ? "The skyline is yours for an encore." : "Your Starlight Pass is full. Start the show and collect $" + PRIZE + ".") : "Finish your Starlight Pass at Lucky Lanes and WBLM to unlock the rooftop show."}</p>
            <footer>${ready ? `<button class="gold finale">${p.paid ? "Play encore" : "Start fireworks"}</button>` : ""}${elevator}</footer>`,
            );
            if (ready)
                on(".finale", () => {
                    const fee = save({ type: "finale" });
                    close(false);
                    move({ x: PLAZA.x, z: PLAZA.z - 13.75, y: 52, lookX: PLAZA.x, lookY: 16, lookZ: PLAZA.z - 55 });
                    world.tower.fireworks.start();
                    hud.toast(fee ? "Starlight Pass complete · +$" + fee : "Starlight Gardens · Encore", "#ffdb94");
                });
            changeFloorButton();
            return;
        }
        const chart = STAR_MAPS[index],
            order = chart.path || chart.points.map((_, i) => i);
        const lines = (path) => path.map((i) => chart.points[i].join(",")).join(" ");
        panel(
            "roof",
            "Observatory   /   Chart 0" + (index + 1) + " of 03",
            chart.name,
            `
          <div class="night-chart"><div class="star-field">
            <svg aria-hidden="true" viewBox="0 0 100 100"><polyline points=""/></svg>
            ${chart.points.map(([x, y], i) => `<button data-star="${i}" aria-label="Star ${i + 1}" style="left:${x}%;top:${y}%">✦</button>`).join("")}
          </div>
          <div class="star-key"><small>REFERENCE</small>
            <svg viewBox="0 0 100 100" aria-label="Constellation pattern"><polyline points="${lines(order)}"/>${chart.points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5"/><text x="${x}" y="${y + 2.2}">${i + 1}</text>`).join("")}</svg>
            <p>Trace the chart from the gold star. Follow the numbered path, including repeat visits.</p>
            <strong>${order.map((i) => i + 1).join(" › ")}</strong>
          </div></div><footer><span role="status">Tap the gold star to start.</span><button class="hint">Hint</button><button class="reset">Reset</button></footer>`,
        );
        let path = [];
        const dots = [...modal.querySelectorAll("[data-star]")],
            status = $("[role=status]");
        function draw() {
            $(".star-field polyline").setAttribute("points", lines(path));
            dots.forEach((d, i) => {
                d.classList.toggle("found", path.includes(i));
                d.classList.toggle("hinted", !path.length && i === 0);
            });
        }
        dots.forEach(
            (b, i) =>
                (b.onclick = () => {
                    const next = chartStep(index, path, i);
                    if (next.miss) {
                        status.textContent = "Try another star. Your line is safe.";
                        return;
                    }
                    speaker.effect("chime");
                    path = next.path;
                    draw();
                    if (next.done) {
                        save({ type: "chart", index });
                        telescope();
                        return;
                    }
                    status.textContent = "Star " + (i + 1) + " · " + path.length + " of " + order.length;
                }),
        );
        on(".hint", () => {
            dots[order[path.length]].classList.add("hinted");
            status.textContent = "Next star shown in gold.";
        });
        on(".reset", () => {
            path = [];
            draw();
            status.textContent = "Start again from gold.";
        });
        draw();
    }
    return {
        arrive,
        directory,
        get editing() {
            return mode === "studio";
        },
        open(id) {
            ({ lanes: bowling, studio, roof: telescope })[id]();
        },
        get bowling() {
            return mode === "bowl";
        },
        update(dt, zone) {
            const state = pass();
            const listening =
                mode === "studio"
                    ? preview
                        ? draft
                        : null
                    : zone === "studio" || zone === "roof" || audio.radio === "wblm"
                      ? state.song
                      : null;
            speaker.update(listening);
            animateMix(speaker.beat);
            return { playing: !!listening, beat: speaker.beat, complete: state.paid };
        },
        draw(dt) {
            if (mode === "bowl") animateBowling(dt);
        },
    };
}
