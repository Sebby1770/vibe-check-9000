import { cases, decks, labels, clues, fileFor, nextLead } from "./cases.js";
import { createNotebook } from "./notebook.js";
import { createInterior, rooms } from "./interior.js";
import { shipMusic } from "./music.js";

const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
export function createShip({ world, audio, hud, controls, resume, read, save, touch }) {
    const panel = document.createElement("dialog");
    panel.id = "marigold";
    panel.setAttribute("aria-label", "S.S. Marigold");
    panel.innerHTML = `<div class="mg-view" tabindex="0" aria-label="Drag to look around the ship"></div>
        <div class="mg-hud"><div class="mg-flag"><small>✦ &nbsp; S.S. Marigold</small><strong></strong></div>
        <div class="mg-tools"><button data-cmd="journal">Notebook <b></b></button>
            <button data-cmd="mute" aria-label="Mute or unmute"></button>
            <button data-cmd="photo" aria-label="Photo mode" title="Photo mode (X)">${icon("camera")}</button>
            <button data-cmd="exit">Pier 47 ×</button>
        </div>
        <div class="mg-marks"></div>
        <div class="mg-toast" role="status"></div>
        <div class="mg-helm"><button data-cmd="journal" class="mg-lead"></button><nav aria-label="Decks">${decks.map((d, i) => `<button data-deck="${i}"><b>0${i + 1}</b> ${d.name}</button>`).join("")}</nav>
        <button data-cmd="reset" title="Return to the doorway">Recenter</button></div></div>
        <div class="mg-stick"><i></i></div>
        <div class="mg-shot" hidden><button data-cmd="lens" title="Change lens (Q)">35 mm</button><button data-cmd="save">Save photo</button><button data-cmd="photo">Back</button></div>
        <div class="mg-loading" hidden>Boarding the Marigold…</div>
        <div class="mg-layer" hidden></div>`;
    document.body.append(panel);
    const $ = (s) => panel.querySelector(s);
    const view = $(".mg-view"),
        stick = $(".mg-stick"),
        layer = $(".mg-layer");
    const keys = new Set();
    const lenses = [
        [35, 49],
        [55, 33],
        [85, 22],
        [24, 66],
    ];
    let lens = 0;
    let engine,
        book,
        sound,
        room = 0,
        loading = false,
        request = 0,
        drag,
        pad,
        photo = false,
        timer = 0,
        aimed,
        saveShot = false;
    function release() {
        keys.clear();
        drag = pad = null;
        stick.firstChild.style.transform = "";
    }
    function status(text) {
        const s = $(".mg-toast");
        s.textContent = text;
        s.hidden = !text;
        clearTimeout(timer);
        timer = setTimeout(() => (s.hidden = true), 6500);
    }
    function refresh() {
        const state = read(),
            done = state.solved === cases.length,
            id = nextLead(state);
        $(".mg-flag strong").textContent = decks[room].name;
        $(".mg-tools b").textContent = done ? "✓" : state.found.length + " / " + clues.length;
        $('[data-cmd="mute"]').textContent = audio.muted ? "Unmute" : "Mute";
        $(".mg-lead").innerHTML = done
            ? "All cases closed"
            : `<small>${fileFor(state).title}</small>${id === "accuse" ? "Make a deduction" : labels[id] + " →"}`;
        for (const b of panel.querySelectorAll("[data-deck]")) b.setAttribute("aria-pressed", +b.dataset.deck === room);
        $(".mg-marks").innerHTML = done
            ? ""
            : decks[room].items
                  .map(
                      (k) =>
                          `<button class="mg-pin" aria-label="Inspect ${labels[k]}" data-inspect="${k}" hidden><i>${state.found.includes(k) ? "✓" : "✦"}</i><span>${labels[k]}</span></button>`,
                  )
                  .join("");
        aimed = null;
    }
    function look() {
        release();
        book.cancel();
        layer.hidden = true;
        layer.replaceChildren();
        refresh();
        view.focus({ preventScroll: true });
    }
    function inspect(id) {
        if (!id || loading || photo) return;
        release();
        status("");
        book.show(id);
    }
    async function go(index, inspectOnArrival) {
        const serial = ++request;
        loading = true;
        release();
        book.cancel();
        layer.hidden = true;
        $(".mg-loading").hidden = false;
        $(".mg-loading").textContent = "S.S. Marigold   /   " + decks[index].name;
        try {
            const build = await rooms[index]();
            if (serial !== request) return;
            room = index;
            engine.enter(build, fileFor(read()));
            sound.room(index);
            loading = false;
            look();
            engine.draw(0, hud.reducedFx, false);
            $(".mg-loading").hidden = true;
            if (inspectOnArrival) inspect(inspectOnArrival);
            else
                status(
                    touch
                        ? "Drag to look · Use the stick to walk · Tap a star"
                        : "WASD to walk · Drag to look · Select a star to investigate",
                );
        } catch (e) {
            if (serial !== request) return;
            console.error(e);
            close();
            hud.toast("Couldn’t load the ship. Try boarding again.");
        }
    }
    function open() {
        if (engine || controls.frozen) return;
        if (world.renderer.xr.isPresenting) {
            hud.toast("Leave VR before boarding.");
            return;
        }
        controls.stand();
        hud.setPhase("activity");
        document.body.classList.add("on-marigold");
        panel.showModal();
        view.focus();
        panel.classList.toggle("mg-touch", touch);
        engine = createInterior(world);
        sound = shipMusic(audio);
        book = createNotebook({ panel: layer, read, save, sound, room: () => room, go, returnToView: look });
        go(0);
    }
    function close() {
        if (!engine) return;
        request++;
        release();
        clearTimeout(timer);
        book.cancel();
        layer.onclick = null;
        layer.replaceChildren();
        layer.hidden = true;
        sound.close();
        engine.dispose();
        audio.setScreening(false);
        engine = book = sound = null;
        photo = saveShot = loading = false;
        panel.classList.remove("photograph");
        $(".mg-shot").hidden = true;
        panel.close();
        document.body.classList.remove("on-marigold");
        resume();
    }
    function shutter() {
        saveShot = false;
        const canvas = world.renderer.domElement;
        canvas.toBlob(
            (blob) => {
                if (!blob) return;
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "SS-Marigold-" + decks[room].name.replaceAll(" ", "-") + ".jpg";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            },
            "image/jpeg",
            0.96,
        );
        sound.play(82, 0, 0.06, 0.12);
    }
    function command(id) {
        if (id === "exit") return close();
        if (loading || !engine) return;
        if (id === "journal") inspect("journal");
        if (id === "reset") {
            engine.reset();
            look();
        }
        if (id === "photo") {
            release();
            photo = !photo;
            panel.classList.toggle("photograph", photo);
            $(".mg-shot").hidden = !photo;
            view.focus();
        }
        if (id === "lens") {
            lens = (lens + 1) % lenses.length;
            $('[data-cmd="lens"]').textContent = lenses[lens][0] + " mm";
        }
        if (id === "save") saveShot = true;
        if (id === "mute") {
            document.getElementById("muteBtn").click();
            audio.setScreening(true);
            refresh();
        }
    }
    function back() {
        if (!layer.hidden) look();
        else if (photo) command("photo");
        else close();
    }
    panel.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b || !engine || loading || layer.contains(b)) return;
        const { cmd, inspect: key, deck } = b.dataset;
        if (key) return inspect(key);
        if (deck != null) return go(+deck);
        if (b.classList.contains("mg-lead")) {
            const target = nextLead(read());
            const dest = decks.findIndex((d) => d.items.includes(target));
            if (dest < 0) inspect(target || "journal");
            else if (dest === room) inspect(target);
            else go(dest, target);
            return;
        }
        if (cmd) command(cmd);
    };
    panel.oncancel = (e) => {
        e.preventDefault();
        back();
    };
    panel.onkeydown = (e) => {
        e.stopPropagation();
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (k === "escape") {
            e.preventDefault();
            if (!e.repeat) back();
            return;
        }
        if (!layer.hidden || loading) return;
        if (["w", "a", "s", "d", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k)) {
            e.preventDefault();
            keys.add(k);
            return;
        }
        if (e.repeat) return;
        if (k === "x") command("photo");
        else if (photo) {
            if (k === "q") command("lens");
            if (k === " ") {
                e.preventDefault();
                command("save");
            }
        } else if (k === "e") inspect(aimed || "journal");
        else if (k === "n") inspect("journal");
        else if (["1", "2", "3"].includes(k)) go(+k - 1);
    };
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    window.addEventListener("blur", release);
    view.onpointerdown = (e) => {
        if (e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
        view.setPointerCapture(e.pointerId);
    };
    view.onpointermove = (e) => {
        if (e.pointerId !== drag?.id || !engine) return;
        engine.aim((e.clientX - drag.x) * 0.005, (e.clientY - drag.y) * 0.005);
        drag.x = e.clientX;
        drag.y = e.clientY;
    };
    view.onlostpointercapture = () => (drag = null);
    stick.onpointerdown = (e) => {
        stick.setPointerCapture(e.pointerId);
        const r = stick.getBoundingClientRect();
        pad = { id: e.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2, dx: 0, dz: 0 };
        stick.onpointermove(e);
    };
    stick.onpointermove = (e) => {
        if (e.pointerId !== pad?.id) return;
        const dx = e.clientX - pad.x,
            dz = pad.y - e.clientY,
            d = Math.max(27, Math.hypot(dx, dz));
        pad.dx = dx / d;
        pad.dz = dz / d;
        stick.firstChild.style.transform = `translate(${pad.dx * 26}px,${-pad.dz * 26}px)`;
    };
    stick.onlostpointercapture = () => {
        pad = null;
        stick.firstChild.style.transform = "";
    };
    function render(dt) {
        if (!engine || loading) return;
        const reduced = hud.reducedFx;
        if (layer.hidden) {
            const pressed = (k) => Number(keys.has(k));
            engine.aim(
                (pressed("arrowright") - pressed("arrowleft")) * dt * 1.6,
                (pressed("arrowdown") - pressed("arrowup")) * dt * 1.2,
            );
            engine.move(
                pressed("d") - pressed("a") + (pad?.dx || 0),
                pressed("w") - pressed("s") + (pad?.dz || 0),
                dt,
                reduced,
            );
        }
        const state = read();
        engine.draw(
            dt,
            reduced,
            photo,
            book.active,
            state.found.includes("safe") || state.solved === cases.length,
            fileFor(state),
            lenses[lens][1],
        );
        if (saveShot) shutter();
        if (!layer.hidden || photo) return;
        let nearest = Infinity;
        aimed = null;
        engine.markers((id, x, y, visible) => {
            const mark = $('[data-inspect="' + id + '"]');
            if (!mark) return;
            mark.hidden = !visible;
            if (!visible) return;
            const d = Math.hypot((x - 0.5) * engine.camera.aspect, y - 0.5);
            if (d < nearest) {
                nearest = d;
                aimed = id;
            }
            mark.style.left = x * 100 + "%";
            mark.style.top = y * 100 + "%";
        });
        for (const b of panel.querySelectorAll(".mg-pin")) b.classList.toggle("aimed", b.dataset.inspect === aimed);
    }
    return {
        open,
        render,
        get active() {
            return !!engine;
        },
        snapshot() {
            return engine && { room, loading, photo, position: engine.camera.position.toArray(), page: book.active };
        },
    };
}
