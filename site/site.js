// The built website lives beside play/. The source preview at /site/ lives inside the game.
const sourcePreview = document.querySelector(".build").textContent.includes("{{BUILD}}");
if (sourcePreview) {
    for (const link of document.querySelectorAll('a[href^="play/"]')) {
        link.href = link.getAttribute("href").replace("play/", "../");
    }
    document.querySelector(".build").textContent = "Local preview";
    document.querySelector(".bulletin .kicker").textContent = "New";
    document.querySelector("#new summary span").textContent = "New";
}

const menu = document.querySelector(".menu-button");
const radio = document.querySelector(".radio");
menu.hidden = false;
menu.addEventListener("click", () => {
    radio.open = false;
    menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", event => {
    if (!radio.contains(event.target)) radio.open = false;
    if (!menu.contains(event.target)) menu.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (radio.open) {
        radio.open = false;
        radio.querySelector("summary").focus();
    } else if (menu.getAttribute("aria-expanded") === "true") {
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
    }
});

// Only enable the tuner if the game's audio engine is available. No audio context
// is created until a station is selected. Leaving the page stops the broadcast.
function connectRadio(createAudio) {
    const label = document.querySelector("#station");
    const status = document.querySelector("#radio-status");
    const buttons = radio.querySelectorAll("button");
    let audio;
    function show(station) {
        for (const button of buttons) {
            const active = button.dataset.station === station;
            button.setAttribute("aria-pressed", active);
            if (active) label.textContent = button.querySelector("b").textContent;
        }
        radio.classList.toggle("playing", station !== "off");
    }
    function stop() {
        if (!audio) return;
        audio.stop();
        audio.context?.close().catch(() => {});
        audio = null;
        show("off");
    }
    async function tune(station) {
        status.textContent = "";
        try {
            if (station === "off") {
                stop();
            } else {
                audio ??= createAudio();
                const engine = audio;
                await engine.unlock();
                if (audio !== engine) return;
                engine.setZone("street");
                engine.setRadio(station);
                engine.start();
                show(station);
            }
            radio.open = false;
            radio.querySelector("summary").focus();
        } catch {
            stop();
            status.textContent = "Can’t play audio here. Check your browser’s sound settings.";
        }
    }
    for (const button of buttons) button.addEventListener("click", () => tune(button.dataset.station));
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    window.addEventListener("pagehide", stop);
    radio.hidden = false;
}
if (window.AudioContext || window.webkitAudioContext) {
    const root = sourcePreview ? "../" : "./play/";
    const version = new URL(import.meta.url).search;
    import(root + "js/audio.js" + version).then(module => connectRadio(module.createAudio)).catch(() => {});
}

// Enhance the illustrated itinerary into a keyboard-navigable timetable. The
// source remains usable without JavaScript, with no duplicate captions.
const tour = document.querySelector(".tour");
const stops = [...tour.querySelectorAll(".stop")];
const timetable = document.createElement("div");
timetable.className = "timetable";
timetable.setAttribute("role", "tablist");
timetable.setAttribute("aria-label", "Tonight’s stops");
const narrow = matchMedia("(max-width: 720px)");
function orientation() {
    timetable.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
}
orientation();
narrow.addEventListener("change", orientation);

const tabs = stops.map((stop, index) => {
    const title = stop.querySelector("h3");
    const tab = document.createElement("button");
    const name = document.createElement("span");
    name.textContent = title.lastChild.textContent.trim();
    tab.type = "button";
    tab.id = "time-" + index;
    tab.setAttribute("role", "tab");
    tab.append(title.querySelector("time").cloneNode(true), " ", name);
    stop.id = "stop-" + index;
    stop.setAttribute("role", "tabpanel");
    stop.setAttribute("aria-labelledby", tab.id);
    stop.tabIndex = 0;
    tab.setAttribute("aria-controls", stop.id);
    tab.addEventListener("click", () => selectStop(index));
    timetable.append(tab);
    return tab;
});
let current = 0;
function selectStop(index) {
    current = (index + stops.length) % stops.length;
    tabs.forEach((tab, i) => {
        tab.setAttribute("aria-selected", i === current);
        tab.tabIndex = i === current ? 0 : -1;
        stops[i].hidden = i !== current;
    });
}
function navigate(event) {
    const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: stops.length - 1 };
    if (!narrow.matches && !gallery.open) {
        keys.ArrowUp = current - 1;
        keys.ArrowDown = current + 1;
    }
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    selectStop(keys[event.key]);
    if (gallery.open) showImage();
    else tabs[current].focus();
}
tour.prepend(timetable);
tour.classList.add("interactive");
timetable.addEventListener("keydown", navigate);
selectStop(0);

const expand = document.querySelector(".expand");
const gallery = document.querySelector(".gallery");
function showImage() {
    const source = stops[current].querySelector("img");
    const image = gallery.querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    gallery.querySelector("p").textContent = stops[current].querySelector("h3").textContent;
}
if (gallery.showModal) {
    expand.hidden = false;
    expand.addEventListener("click", () => {
        showImage();
        gallery.showModal();
    });
    gallery.addEventListener("keydown", navigate);
    gallery.querySelector(".close").addEventListener("click", () => gallery.close());
    gallery.querySelector(".previous").addEventListener("click", () => {
        selectStop(current - 1);
        showImage();
    });
    gallery.querySelector(".next").addEventListener("click", () => {
        selectStop(current + 1);
        showImage();
    });
}

// The contact sheet doubles as the gallery controls.
const photograph = document.getElementById("developed");
const negatives = document.querySelectorAll(".negatives button");
for (const frame of negatives) frame.onclick = () => {
    const photo = frame.querySelector("img");
    photograph.src = photo.src;
    photograph.alt = photo.alt;
    photograph.nextElementSibling.firstElementChild.textContent = frame.getAttribute("aria-label");
    for (const other of negatives) other.setAttribute("aria-pressed", String(other === frame));
};

const aboard = document.getElementById("aboard");
const salonAlt = aboard.alt;
const decks = document.querySelectorAll(".gala-decks button");
for (const deck of decks) deck.onclick = () => {
    aboard.src = deck.querySelector("img").src;
    aboard.alt = deck.dataset.alt || salonAlt;
    for (const other of decks) other.setAttribute("aria-pressed", String(other === deck));
};
