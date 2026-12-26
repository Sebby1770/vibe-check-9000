import { Euler, MathUtils } from "three";
import { printSize, focalAngle } from "./render/lens.js";

const stocks = ["Midtown", "Blue hour", "Color 54", "Silver noir"];
const formats = ["Full", "3:2", "Square", "Scope"];
const ratio = [0, 1.5, 1, 2.39];

// Photo mode is separate from C (the assignment camera). It borrows the
// existing renderer and never moves the player or changes the save.
export function createViewfinder({ world, hud, controls, resume }) {
    const { camera, grade, optics, renderer } = world;
    const panel = document.createElement("dialog");
    panel.id = "viewfinder";
    panel.setAttribute("aria-label", "Photo mode");
    const dial = (id, text, min, max, value, step = 1) => `<label><span>${text} <output for="vf-${id}"></output></span>
        <input id="vf-${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
    panel.innerHTML = `<div class="vf-view" tabindex="0" role="group" aria-label="Drag or use the arrow keys to frame your shot">
        <div class="vf-mask"><div class="vf-thirds"></div></div></div>
        <header><div><small>47th Street Camera Club</small><b>Photo mode</b></div>
        <button class="vf-grid" aria-pressed="false">Grid</button>
        <button class="vf-shape" aria-label="Change crop">Full</button>
        <button class="vf-hide" aria-pressed="false">Hide controls</button>
        <button class="vf-exit" aria-label="Close photo mode">×</button></header>
        <div class="vf-tools">
            <div class="vf-bar"><div class="vf-stocks">${stocks.map((s, i) => `<button data-stock="${i}" aria-pressed="${i === 0}">${s}</button>`).join("")}</div>
            <button class="vf-rewind">Reset</button>
            <button class="vf-print"><svg aria-hidden="true"><use href="#i-camera"/></svg> Save photo</button></div>
            <div class="vf-dials">${dial("lens", "Lens", 14, 100, 28)}${dial("exposure", "Exposure", -2, 2, 0, 0.1)}${dial("focus", "Focus", 0, 100, 44)}${dial("blur", "Blur", 0, 100, 0)}</div>
        </div>
        <div class="vf-message" aria-live="polite"></div>`;
    document.body.append(panel);
    const find = (s) => panel.querySelector(s);
    const button = (cls, fn) => (find(".vf-" + cls).onclick = fn);
    const view = find(".vf-view");
    const message = find(".vf-message");
    const angle = new Euler(0, 0, 0, "YXZ");
    let initial = null,
        drag = null,
        dirty = false,
        shape = 0,
        timer;
    function feedback(text) {
        clearTimeout(timer);
        message.textContent = text;
        timer = setTimeout(() => (message.textContent = ""), 2400);
    }
    function positionFrame() {
        const { w, h } = printSize(innerWidth, innerHeight, ratio[shape]);
        const mask = find(".vf-mask");
        mask.style.width = w + "px";
        mask.style.height = h + "px";
        find(".vf-shape").textContent = formats[shape];
    }
    function change() {
        if (!initial) return;
        const read = (id, format) => {
            const input = find("#vf-" + id),
                val = Number(input.value);
            input.parentNode.querySelector("output").value = format(val);
            return val;
        };
        const focal = read("lens", (n) => n + " mm");
        const ev = read("exposure", (n) => (n > 0 ? "+" : "") + n.toFixed(1) + " EV");
        const distance = (n) => Math.exp((Math.log(80) * n) / 100);
        const focus = read("focus", (n) => distance(n).toFixed(1) + " m");
        const blur = read("blur", (n) => n + "%");
        camera.fov = focalAngle(focal, camera.aspect);
        camera.updateProjectionMatrix();
        renderer.toneMappingExposure = initial.exposure * 2 ** ev;
        optics.uniforms.focus.value = distance(focus);
        optics.uniforms.aperture.value = blur * 0.12 * world.quality.pixelRatio;
        optics.enabled = initial.optics || blur > 0;
        positionFrame();
        dirty = true;
    }
    function stock(i) {
        grade.uniforms.uFilm.value = i;
        for (const b of panel.querySelectorAll("[data-stock]")) b.setAttribute("aria-pressed", +b.dataset.stock === i);
        dirty = true;
    }
    function reset() {
        angle.setFromQuaternion(initial.rotation, "YXZ");
        camera.quaternion.copy(initial.rotation);
        for (const input of panel.querySelectorAll("input")) input.value = input.defaultValue;
        shape = 0;
        stock(0);
        change();
    }
    function open(onReturn) {
        if (initial || controls.frozen || renderer.xr.isPresenting) return;
        initial = {
            pause: hud.phase === "pause",
            onReturn: typeof onReturn === "function" ? onReturn : null,
            rotation: camera.quaternion.clone(),
            fov: camera.fov,
            exposure: renderer.toneMappingExposure,
            optics: optics.enabled,
        };
        hud.setPhase("activity");
        document.body.classList.add("taking-picture");
        panel.showModal();
        reset();
        view.focus();
        feedback("Drag to frame  ·  Choose a film below");
    }
    function close() {
        if (!initial) return;
        const { pause, onReturn } = initial;
        camera.quaternion.copy(initial.rotation);
        camera.fov = initial.fov;
        camera.updateProjectionMatrix();
        renderer.toneMappingExposure = initial.exposure;
        grade.uniforms.uFilm.value = 0;
        optics.uniforms.aperture.value = 0;
        optics.enabled = initial.optics;
        initial = null;
        drag = null;
        panel.close();
        document.body.classList.remove("taking-picture");
        panel.classList.remove("vf-clean");
        find(".vf-hide").textContent = "Hide controls";
        find(".vf-hide").setAttribute("aria-pressed", "false");
        if (onReturn) onReturn();
        else if (pause) hud.setPhase("pause");
        else resume();
    }
    function print() {
        // Copy synchronously, before WebGL discards the drawing buffer.
        const paper = world.captureFrame((source) => {
            const { x, y, w, h } = printSize(source.width, source.height, ratio[shape]);
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            c.getContext("2d").drawImage(source, x, y, w, h, 0, 0, w, h);
            return c;
        });
        const film = stocks[grade.uniforms.uFilm.value].toLowerCase().replaceAll(" ", "-");
        paper.toBlob(
            (blob) => {
                if (!blob) {
                    feedback("Couldn’t encode your photo. Try again.");
                    return;
                }
                const url = URL.createObjectURL(blob);
                const file = document.createElement("a");
                file.href = url;
                file.download = `midtown-${film}-${Date.now()}.jpg`;
                file.click();
                setTimeout(() => URL.revokeObjectURL(url), 30000);
                feedback("Photo saved  ·  " + paper.width + " × " + paper.height);
            },
            "image/jpeg",
            0.96,
        );
    }
    function turn(dx, dy) {
        const scale = (camera.fov * Math.PI) / 180 / innerHeight;
        angle.y -= dx * scale;
        angle.x = MathUtils.clamp(angle.x - dy * scale, -1.5, 1.5);
        camera.quaternion.setFromEuler(angle);
        dirty = true;
    }
    view.onpointerdown = (e) => {
        if (e.button === 0) {
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
            view.setPointerCapture(drag.id);
        }
    };
    view.onpointermove = (e) => {
        if (e.pointerId !== drag?.id) return;
        turn(e.clientX - drag.x, e.clientY - drag.y);
        drag.x = e.clientX;
        drag.y = e.clientY;
    };
    view.onlostpointercapture = () => (drag = null);
    view.onkeydown = (e) => {
        if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            turn(
                e.key === "ArrowLeft" ? -16 : e.key === "ArrowRight" ? 16 : 0,
                e.key === "ArrowUp" ? -16 : e.key === "ArrowDown" ? 16 : 0,
            );
        }
    };
    button("exit", close);
    button("rewind", reset);
    button("print", print);
    button("shape", () => {
        shape = (shape + 1) % formats.length;
        positionFrame();
    });
    button("grid", (e) => e.currentTarget.setAttribute("aria-pressed", panel.classList.toggle("vf-guides")));
    button("hide", (e) => {
        const clean = panel.classList.toggle("vf-clean");
        e.currentTarget.textContent = clean ? "Show controls" : "Hide controls";
        e.currentTarget.setAttribute("aria-pressed", clean);
    });
    for (const b of panel.querySelectorAll("[data-stock]")) b.onclick = () => stock(+b.dataset.stock);
    panel.oninput = change;
    panel.oncancel = (e) => {
        e.preventDefault();
        close();
    };
    panel.onkeydown = (e) => {
        e.stopPropagation();
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "Escape" || e.key.toLowerCase() === "x") {
            e.preventDefault();
            close();
            return;
        }
        if (e.code === "Space" && e.target.tagName !== "BUTTON") {
            e.preventDefault();
            print();
        }
    };
    document.getElementById("viewfinderBtn").onclick = open;
    window.addEventListener("keydown", (e) => {
        if (hud.phase === "explore" && e.key.toLowerCase() === "x" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            open();
        }
    });
    window.addEventListener("resize", change);
    return {
        open,
        get active() {
            return !!initial;
        },
        render() {
            if (!dirty) return;
            world.captureFrame(() => {});
            dirty = false;
        },
    };
}
