import { cabinet } from "./cabinet.js";
import { createPierSound } from "./sound.js";
import * as THREE from "three";
import { stops } from "./layout.js";
import { themes, award, redeem } from "./tickets.js";

const stop = (id) => stops.find((s) => s.id === id);
const ticketLabel = (n) => n + (n === 1 ? " ticket" : " tickets");
const activityNames = { wheel: "Sky Queen", coaster: "Riptide", orbit: "Orbit", roll: "Roll-a-Ball" };
const stopInfo = {
    gate: "Main entrance",
    wheel: "Ferris wheel",
    coaster: "Wooden coaster",
    orbit: "Pinball",
    roll: "Nine balls",
    prizes: "Trade for new lights",
    marigold: "Investigate the midnight gala",
    club: "Take the wheel of the Bluebird",
    exit: "Walk back to Midtown",
};
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
const north = new THREE.Vector3(0, 1, 0);

export function createPierUI({ hud, world, controls, audio, resume, read, save, locked, touch }) {
    const { camera } = world;
    const modal = document.createElement("dialog");
    modal.className = "comet";
    modal.setAttribute("aria-labelledby", "cometTitle");
    document.body.append(modal);
    const $ = (s) => modal.querySelector(s);
    const on = (s, f) => ($(s).onclick = f);
    let fromPause = false,
        ride = null,
        game = null,
        speed = 0,
        paused = false,
        yaw = 0,
        pitch = 0,
        drag = null;
    const speaker = createPierSound(audio);
    function arrive(id) {
        const place = stop(id);
        controls.stand();
        controls.place(place.x, place.z, place.lookX, place.lookZ);
        camera.lookAt(place.lookX, place.lookY, place.lookZ);
        if (id === "gate")
            hud.toast(touch ? "Tap Pier guide for rides and games" : "K · Pier guide     E · Ride and play", "#ffdb94");
        else if (id !== "exit") hud.toast(place.name + " · " + (touch ? "Tap Use" : "Press E"), "#ffdb94");
    }
    function panel(view, title, content) {
        if (!modal.open) {
            fromPause = hud.phase === "pause";
            hud.setPhase("activity");
        }
        modal.dataset.view = view;
        modal.innerHTML = `<header><div><small>Comet Pier &nbsp; ✦ &nbsp; North River</small><h2 id="cometTitle">${title}</h2></div>
        <button class="c-close" aria-label="Close">×</button></header>${content}`;
        on(".c-close", () => close());
        if (!modal.open) modal.showModal();
        modal.scrollTop = 0;
    }
    function reset() {
        if (ride) {
            world.pier.disembark();
            camera.position.copy(ride.eye);
            camera.quaternion.copy(ride.rotation);
            camera.up.copy(north);
            world.setFov(controls.fov);
        }
        modal.classList.remove("paused");
        drag = ride = game = null;
        paused = false;
        speed = 0;
    }
    function close(toPause = fromPause) {
        reset();
        modal.close();
        if (toPause) hud.setPhase("pause");
        else resume();
    }
    modal.oncancel = (e) => {
        e.preventDefault();
        close();
    };
    function guide() {
        reset();
        const p = read(),
            lock = locked();
        const extra = (s) =>
            s === "orbit" || s === "roll"
                ? "Best " + p[s]
                : s === "wheel" || s === "coaster"
                  ? "+" + (p[s] ? 3 : 8) + " tickets"
                  : "";
        panel(
            "guide",
            "Pier guide",
            `<div class="c-wallet"><b>${ticketLabel(p.tickets)}</b><span>${lock || "Choose a stop. Finish a ride or arcade game to earn tickets."}</span></div>
        <div class="c-stops">${stops.map((s, i) => `<button data-go="${s.id}" ${lock ? "disabled" : ""}><b>0${i + 1}</b><div><strong>${s.name}</strong>${stopInfo[s.id]}</div><em>${extra(s.id)}</em></button>`).join("")}</div>`,
        );
        for (const btn of modal.querySelectorAll("[data-go]"))
            btn.onclick = () => {
                close(false);
                arrive(btn.dataset.go);
                speaker.effect("bell");
            };
    }
    function prizes() {
        const p = read();
        panel(
            "prizes",
            "Light up the pier",
            `<div class="c-wallet"><b>${ticketLabel(p.tickets)}</b><span>Pick a light show for the midway, rides and Palace Arcade. Keep every set you buy.</span></div>
        <div class="c-themes">${themes
            .map(
                (
                    v,
                    i,
                ) => `<button data-light="${i}" aria-pressed="${p.theme === i}" ${!p.owned[i] && v.cost > p.tickets ? "disabled" : ""}>
        <span>${v.colors.map((c) => `<i style="--lamp:${c}"></i>`).join("")}</span><strong>${v.name}</strong>${p.theme === i ? "On now" : p.owned[i] ? "Switch on" : ticketLabel(v.cost)}</button>`,
            )
            .join(
                "",
            )}</div><footer><button class="c-guide">Pier guide</button><button class="c-gold c-see">See the lights</button></footer>`,
        );
        for (const btn of modal.querySelectorAll("[data-light]"))
            btn.onclick = () => {
                save(redeem(read(), Number(btn.dataset.light)));
                speaker.effect("win");
                prizes();
            };
        on(".c-guide", guide);
        on(".c-see", () => {
            close(false);
            arrive("gate");
        });
    }
    function finish(id, score) {
        reset();
        const r = award(read(), id, score);
        save(r.state);
        speaker.effect("win");
        const play = id === "orbit" || id === "roll";
        panel(
            "result",
            activityNames[id],
            `<section class="c-result"><small>${play ? "Score " + score + " &nbsp; ✦ &nbsp; Best " + r.state[id] : "Ride complete"}</small><strong>+${ticketLabel(r.tickets)}</strong>
        <p>You have ${ticketLabel(r.state.tickets)} to spend at the Palace Arcade prize counter.</p></section>
        <footer><button class="c-guide">Pier guide</button><button class="c-prizes">Prize counter</button><button class="c-gold c-again">${play ? "Play" : "Ride"} again</button></footer>`,
        );
        on(".c-guide", guide);
        on(".c-again", () => open(id));
        on(".c-prizes", () => {
            arrive("prizes");
            prizes();
        });
    }
    function snapshot() {
        const title = activityNames[ride.id];
        const image = world.captureFrame((source) => {
            const paper = document.createElement("canvas");
            const w = (paper.width = source.width),
                footer = Math.round(Math.min(source.height * 0.13, w * 0.115));
            paper.height = source.height + footer;
            const g = paper.getContext("2d");
            g.fillStyle = "#ffedc9";
            g.fillRect(0, 0, w, paper.height);
            g.drawImage(source, 0, 0);
            g.fillStyle = "#ac3025";
            g.font = `italic bold ${footer * 0.56}px Georgia`;
            g.textBaseline = "middle";
            g.fillText("Greetings from Comet Pier", w * 0.023, source.height + footer * 0.52, w * 0.58);
            g.textAlign = "right";
            g.fillStyle = "#162d3c";
            g.font = `${footer * 0.33}px Anton`;
            g.fillText(title.toUpperCase() + "   ✦   1954", w * 0.97, source.height + footer * 0.52, w * 0.32);
            return paper.toDataURL("image/jpeg", 0.94);
        });
        const a = document.createElement("a");
        a.href = image;
        a.download = title + " - Comet Pier.jpg";
        a.click();
    }
    function togglePause() {
        paused = !paused;
        $(".c-freeze").textContent = paused ? "Resume" : "Pause";
        if (game) {
            game.release();
            modal.classList.toggle("paused", paused);
        }
    }
    function board(id) {
        const vehicle = world.pier.board(id);
        ride = { vehicle, id, eye: camera.position.clone(), rotation: camera.quaternion.clone() };
        pitch = yaw = 0;
        paused = false;
        panel(
            "ride",
            activityNames[id],
            `<div class="c-look"></div><div class="c-trip"><strong></strong><progress max="1" value="0" aria-label="Ride progress"></progress></div>
        <footer><span>Drag to look around</span><button class="c-center">Recenter</button><button class="c-freeze">Pause</button><button class="c-gold c-snap">Save photo</button></footer>`,
        );
        on(".c-snap", snapshot);
        on(".c-freeze", togglePause);
        on(".c-center", () => {
            pitch = yaw = 0;
        });
        const surface = $(".c-look");
        surface.onpointerdown = (e) => {
            drag = { x: e.clientX, y: e.clientY, yaw, pitch };
            surface.setPointerCapture(e.pointerId);
        };
        surface.onpointermove = (e) => {
            if (drag) {
                yaw = drag.yaw + (e.clientX - drag.x) * 0.005;
                pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.004, 1.15);
            }
        };
        surface.onlostpointercapture = () => (drag = null);
    }
    function tickRide(dt, t) {
        const { id, vehicle } = ride,
            theme = read().theme;
        vehicle.update(paused ? 0 : dt, { t, reduced: hud.reducedFx, theme, colors: themes[theme].colors });
        const frame = vehicle.sample();
        if (frame.done) {
            finish(id);
            return;
        }
        camera.position.copy(frame.position);
        camera.up.copy(hud.reducedFx ? north : frame.up);
        camera.lookAt(frame.position.clone().add(frame.forward));
        camera.rotateY(yaw);
        camera.rotateX(pitch);
        speed = frame.speed;
        $(".c-trip strong").textContent =
            id === "wheel" ? Math.round(frame.position.y * 3.28084) + " FT" : Math.round(speed * 2.23694) + " MPH";
        $(".c-trip progress").value = frame.progress;
    }
    function play(id) {
        game = cabinet(id, { modal, panel, finish, speaker, togglePause, paused: () => paused });
    }
    function open(id) {
        if (id === "gate") guide();
        else if (id === "prizes") prizes();
        else if (id === "wheel" || id === "coaster") board(id);
        else play(id);
    }
    document.getElementById("pausePierBtn").onclick = guide;
    document.getElementById("pierGuide").onclick = guide;
    window.addEventListener("keydown", (e) => {
        if (hud.phase === "explore" && !controls.frozen && e.key.toLowerCase() === "k" && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            guide();
        }
    });
    modal.onkeydown = (e) => {
        e.stopPropagation();
        if ((ride || game) && e.code === "KeyP" && !e.repeat) {
            togglePause();
            return;
        }
        if (game && !paused) game.key(e, true);
        if (!ride) return;
        if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            yaw += e.key === "ArrowLeft" ? 0.09 : e.key === "ArrowRight" ? -0.09 : 0;
            pitch = clamp(pitch + (e.key === "ArrowUp" ? 0.07 : e.key === "ArrowDown" ? -0.07 : 0), 1.15);
        }
    };
    modal.onkeyup = (e) => {
        if (game) game.key(e, false);
    };
    window.addEventListener("blur", () => {
        if ((ride || game) && !paused) togglePause();
    });
    return {
        arrive,
        open,
        get riding() {
            return !!ride;
        },
        tick(dt, t) {
            if (ride) tickRide(dt, t);
            if (game && !paused) game.tick(dt);
        },
        sound(zone, driving) {
            speaker.update({ zone: driving ? "" : zone, ride: ride?.id, speed, paused, game: game?.id });
        },
        lens() {
            if (ride) {
                camera.fov = camera.aspect < 1 ? 88 : 76;
                camera.updateProjectionMatrix();
            }
        },
    };
}
