import * as THREE from "three";

// Reuse the game's WebGL context. No auditorium, score or film frames are
// allocated on a normal trip through the city.
export function createRoyal({ world, hud, audio, resume }) {
    const { renderer, quality } = world;
    const names = ["Stalls", "Circle", "Balcony"];
    const panel = document.createElement("dialog");
    panel.id = "royal";
    panel.setAttribute("aria-label", "Royal Theatre · The Last Express");
    panel.innerHTML = `
        <div class="royal-loading" role="status">Lighting the projector…</div>
        <canvas aria-label="The Last Express. A cat wearing a red scarf races the midnight train through Manhattan."></canvas>
        <div class="royal-view" tabindex="0" aria-label="Drag to look around. Space pauses the film."></div>
        <header><div><b>✦ &nbsp; The Royal</b><span>Times Square</span></div>
            <button data-action="exit">Exit <span aria-hidden="true">×</span></button></header>
        <footer>
            <div class="royal-caption"><span>The Last Express</span><span class="royal-time"></span></div>
            <progress value="0" aria-label="Film progress"></progress>
            <div class="royal-row">
                <button data-action="play">Pause</button>
                <button data-action="restart">Restart</button>
                <button data-action="mute">Mute</button>
                <button data-action="seat">Seat · Circle</button>
                <button data-action="zoom">Fill screen</button>
            </div>
        </footer>`;
    document.body.append(panel);
    const find = (q) => panel.querySelector(q);
    const button = (id) => find(`[data-action="${id}"]`);
    const view = find(".royal-view"),
        canvas = find("canvas");
    const progress = find("progress"),
        counter = find(".royal-time");
    const camera = new THREE.PerspectiveCamera(48, 1, 0.08, 100);
    const size = new THREE.Vector2();
    let show = null,
        drag = null,
        hideControls;
    function reveal() {
        clearTimeout(hideControls);
        panel.classList.remove("royal-idle");
        if (show?.playing) hideControls = setTimeout(() => panel.classList.add("royal-idle"), 3400);
    }
    function point(s) {
        renderer.getSize(size);
        camera.aspect = size.x / size.y;
        // Keep the projection within the frame when a phone rotates.
        camera.position.copy(s.house.seats[s.seat]);
        camera.lookAt(s.house.aim);
        const minHalfAngle = Math.atan(8.45 / camera.position.distanceTo(s.house.aim) / camera.aspect);
        camera.fov = Math.max(48, THREE.MathUtils.radToDeg(minHalfAngle) * 2);
        camera.updateProjectionMatrix();
        camera.rotateY(s.yaw);
        camera.rotateX(s.pitch);
    }
    function play(s, time) {
        s.time = time;
        s.start = performance.now() / 1000 - time;
        s.playing = true;
        button("play").textContent = "Pause";
        s.score?.play(time);
        reveal();
    }
    function pause(s) {
        s.playing = false;
        s.score?.stop();
        button("play").textContent = "Play";
        reveal();
    }
    function zoom(s, full) {
        s.full = full;
        s.dirty = true;
        button("zoom").textContent = full ? "Theatre" : "Fill screen";
        panel.classList.toggle("royal-full", full);
    }
    function sound() {
        button("mute").textContent = audio.muted ? "Sound on" : "Mute";
        return audio.setScreening(true);
    }
    function close() {
        const s = show;
        if (!s) return;
        show = drag = null;
        clearTimeout(hideControls);
        audio.setScreening(false);
        s.score?.dispose();
        s.house?.dispose();
        s.film?.dispose();
        canvas.width = canvas.height = 1;
        panel.close();
        document.body.classList.remove("at-royal");
        resume();
    }
    async function open() {
        if (show) return;
        if (renderer.xr.isPresenting) {
            hud.toast("Leave VR to see The Last Express.");
            return;
        }
        const s = (show = { seat: 1, yaw: 0, pitch: 0, frame: -1 });
        hud.setPhase("activity");
        document.body.classList.add("at-royal");
        panel.className = "royal-wait";
        panel.showModal();
        view.focus();
        const bus = sound();
        try {
            const [{ createPalace }, { createExpress, DURATION }, { createOverture }] = await Promise.all([
                import("./palace.js"),
                import("./express.js"),
                import("./overture.js"),
            ]);
            if (s !== show) return;
            s.duration = progress.max = DURATION;
            canvas.width = quality.low ? 768 : 1024;
            canvas.height = canvas.width / 2;
            s.draw = createExpress(canvas);
            s.film = new THREE.CanvasTexture(canvas);
            s.film.colorSpace = THREE.SRGBColorSpace;
            s.film.generateMipmaps = false;
            s.film.minFilter = THREE.LinearFilter;
            s.house = createPalace({ film: s.film, low: quality.low });
            button("seat").textContent = "Seat · " + names[s.seat];
            zoom(s, false);
            s.draw(0);
            s.frame = -1;
            // Warm the shaders before starting the clock and soundtrack.
            project(s);
            if (bus) s.score = createOverture(audio.context, bus);
            if (s.score?.ready) await Promise.race([s.score.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);
            if (show !== s) return;
            panel.classList.remove("royal-wait");
            play(s, 0);
            if (document.hidden) pause(s);
        } catch (e) {
            if (s !== show) return;
            close();
            console.error(e);
            hud.toast("Projector unavailable. Try the Royal again.");
        }
    }
    function project(s) {
        if (s.full) return;
        point(s);
        s.house.update(s.time || 0, hud.reducedFx);
        const previous = renderer.toneMappingExposure;
        renderer.toneMappingExposure = 1;
        try {
            renderer.info.reset();
            renderer.render(s.house.scene, camera);
        } finally {
            renderer.toneMappingExposure = previous;
        }
    }
    function render() {
        const s = show;
        if (!s?.house || s.time == null) return;
        if (s.playing) {
            s.time = performance.now() / 1000 - s.start;
            if (s.time >= s.duration) play(s, s.time % s.duration);
        }
        const frame = Math.floor(s.time * 24);
        if (s.frame !== frame) {
            s.frame = frame;
            s.dirty = true;
            s.draw(frame / 24);
            s.film.needsUpdate = true;
            progress.value = s.time;
            const clock = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
            counter.textContent = clock(s.time) + " / " + clock(s.duration);
        }
        if (s.dirty) {
            project(s);
            s.dirty = false;
        }
    }
    button("exit").onclick = close;
    button("play").onclick = () => (show.playing ? pause(show) : play(show, show.time));
    button("restart").onclick = () => play(show, 0);
    button("mute").onclick = () => {
        document.getElementById("muteBtn").click();
        sound();
    };
    button("zoom").onclick = () => zoom(show, !show.full);
    button("seat").onclick = () => {
        zoom(show, false);
        show.pitch = show.yaw = 0;
        show.seat = (show.seat + 1) % names.length;
        button("seat").textContent = "Seat · " + names[show.seat];
    };
    view.onpointerdown = (e) => {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
        view.setPointerCapture(e.pointerId);
    };
    view.onpointermove = (e) => {
        if (!show?.house || show.full || drag?.id !== e.pointerId) return;
        show.dirty = true;
        show.yaw = THREE.MathUtils.clamp(show.yaw - (e.clientX - drag.x) * 0.002, -0.72, 0.72);
        show.pitch = THREE.MathUtils.clamp(show.pitch - (e.clientY - drag.y) * 0.002, -0.3, 0.36);
        drag.x = e.clientX;
        drag.y = e.clientY;
    };
    view.onlostpointercapture = () => (drag = null);
    panel.onpointermove = panel.onpointerdown = panel.onfocusin = reveal;
    panel.oncancel = (e) => {
        e.preventDefault();
        close();
    };
    panel.onkeydown = (e) => {
        e.stopPropagation();
        reveal();
        if (e.key === "Escape") {
            e.preventDefault();
            close();
        }
        if (show?.time != null && e.code === "Space" && e.target === view) {
            e.preventDefault();
            if (!e.repeat) button("play").click();
        }
    };
    window.addEventListener("resize", () => {
        if (show) show.dirty = true;
    });
    document.addEventListener("visibilitychange", () => {
        if (show?.playing && document.hidden) pause(show);
    });
    return {
        get active() {
            return !!show;
        },
        open,
        render,
    };
}
