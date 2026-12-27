/* Choose an entry point into one shared save. The street shot uses the actual city. */
import { currentObjective } from "./story/story.js";
export const TITLE_SECONDS = 22.6 * 3600;

export const STARTS = [
    { id: "story", icon: "train", name: "The 12:04", line: "Follow the story from the DJ booth." },
    { id: "dispatch", icon: "phone", name: "Midnight Dispatch", line: "Trace a mystery across the payphones." },
    { id: "taxi", icon: "car", name: "Checker cab", line: "Take the wheel and pick up your first fare." },
    { id: "broadway", icon: "star", name: "Times Square", line: "Catch a film at the Royal or try photo mode." },
    { id: "marigold", icon: "gem", name: "S.S. Marigold", line: "Step aboard a midnight gala and solve three jewel mysteries." },
    { id: "harbor", icon: "helm", name: "North River", line: "Pilot the Bluebird, race the clock or take the scenic tour." },
    { id: "comet", icon: "star", name: "Comet Pier", line: "Ride the Riptide and win prizes at Palace Arcade." },
    { id: "tower", icon: "star", name: "Starlight Pass", line: "Bowl, cut a record and light up the skyline." },
    { id: "salon", icon: "camera", name: "Photo Salon", line: "Exhibit six photos at the Belmont Plaza." },
    { id: "street", icon: "city", name: "Free roam", line: "Step onto 47th Street and explore at your pace." },
];

export function startDetails(id, story, activeCall) {
    const pick = STARTS.find(s => s.id === id) || STARTS[0];
    if (pick.id === "story" && story?.started) {
        if (story.ending) return { ...pick, line: "Story complete. Return to Velvet Tuesday." };
        const next = currentObjective(story);
        if (next) return { ...pick, line: "Continue · " + next.text };
    }
    if (pick.id === "dispatch" && activeCall) return { ...pick, line: "Your call is on hold. Pick up where you left off." };
    return pick;
}

export function mountTitle(story, activeCall) {
    const $ = id => document.getElementById(id);
    const requested = new URLSearchParams(location.search).get("start");
    let index = Math.max(0, STARTS.findIndex(s => s.id === requested));
    function select(step) {
        index = (index + step + STARTS.length) % STARTS.length;
        const item = startDetails(STARTS[index].id, story, activeCall);
        document.body.dataset.start = item.id;
        $("startName").textContent = item.name;
        $("startBlurb").textContent = item.line;
        $("startNumber").textContent = String(index + 1).padStart(2,"0") + " / " + String(STARTS.length).padStart(2,"0");
        $("startIcon").setAttribute("href", "#i-" + item.icon);
    }
    select(0);
    $("prevStart").onclick = () => select(-1);
    $("nextStart").onclick = () => select(1);
    const scene = $("sceneBtn");
    scene.onclick = () => {
        const live = $("boot").classList.toggle("live");
        scene.setAttribute("aria-pressed", String(live));
        scene.querySelector("span").textContent = live ? "Poster view" : "Live street view";
    };
    window.addEventListener("keydown", e => {
        if (document.body.dataset.phase !== "boot" || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        select(e.key === "ArrowRight" ? 1 : -1);
    });
    return {
        get selected() { return STARTS[index].id; },
        get live() { return $("boot").classList.contains("live"); },
        ready() {
            $("enterText").textContent = "ENTER THE NIGHT";
            $("enterBtn").disabled = scene.disabled = false;
        },
    };
}

export function titleError(message) {
    const problem = document.getElementById("bootProblem");
    problem.hidden = false;
    problem.textContent = message;
    const enter = document.getElementById("enterBtn");
    document.getElementById("enterText").textContent = "Retry on low graphics";
    enter.disabled = false;
    enter.addEventListener("click", e => {
        e.stopImmediatePropagation();
        const next = new URL(location.href);
        next.searchParams.set("quality", "low");
        location.assign(next);
    }, true);
}

/** A gentle, continuous dolly toward the canopy. Leave room on the left for the title. */
export function attractShot(camera, t, still) {
    const u = still ? 0 : Math.sin(t * 0.08);
    const narrow = camera.aspect < 1;
    camera.position.set(4 + u * 1.2, 2.25 + u * 0.15, 29.1);
    camera.lookAt(narrow ? 0 : -8, narrow ? 3.8 : 3.3, 13.5);
}
