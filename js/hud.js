import { loadPreferences, savePreferences } from "./preferences.js";
import { bearing } from "./wayfinder.js";
import { getNode, PHONE_LINES } from "./people.js";
import { LOOKS, getLook } from "./progress.js";
import { NPC_PHASE_LINES, PHASE_COPY, memoryLine } from "./night.js";
import { drawNightCard, downloadCard } from "./share.js";

const $ = (id) => document.getElementById(id);

export function createHud(hooks) {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const run = {
        phase: "boot",
        prevPhase: "boot",
        entered: false,
        ...loadPreferences(window.matchMedia("(prefers-reduced-motion: reduce)").matches),
        tipsy: false,
        talkNpc: null,
        talkNode: "start",
        energy: 0,
        zone: "club",
        seen: new Set(),
        phaseNight: "doors",
        clock: "10:00 PM",
        bill: null,
        unlocked: ["stock"],
        look: "stock",
        gazette: null,
        dare: null,
        flags: {},
        recap: null,
        streak: 0,
        dareDone: false,
    };

    function label(id, value) {
        const el = $(id);
        if (el && el.textContent !== value) el.textContent = value;
    }
    let toastTimer;
    function toast(msg, color) {
        const t = $("toast");
        t.textContent = msg;
        t.style.setProperty("--toast", color || "#39ff14");
        t.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => t.classList.remove("show"), 3000);
    }

    const overlays = ["settings", "deck", "guide", "paper", "wardrobe", "recap", "ads"];
    function setPhase(p) {
        if (overlays.includes(p) && !overlays.includes(run.phase)) {
            run.prevPhase = run.phase === "pause" ? "pause" : run.entered ? "explore" : "boot";
        }
        run.phase = p;
        $("boot").classList.toggle("hidden", p !== "boot");
        $("pause").classList.toggle("hidden", p !== "pause");
        $("fieldGuide").classList.toggle("hidden", p !== "guide");
        $("talk").classList.toggle("hidden", p !== "talk");
        $("deck").classList.toggle("hidden", p !== "deck");
        $("settings").classList.toggle("hidden", p !== "settings");
        $("paper").classList.toggle("hidden", p !== "paper");
        $("wardrobe").classList.toggle("hidden", p !== "wardrobe");
        if ($("recap")) $("recap").classList.toggle("hidden", p !== "recap");
        if ($("adsDesk")) $("adsDesk").classList.toggle("hidden", p !== "ads");
        $("crosshair").classList.toggle("hidden", p !== "explore");
        document.body.dataset.phase = p;
        document.body.classList.toggle("pre-night", !run.entered);
        const focus = { guide: "guideClose", settings: "sensSlider" }[p];
        if (focus) $(focus).focus({ preventScroll: true });
        const overlay = p !== "explore" && p !== "boot";
        if (p === "boot" || overlay) hooks.onOverlay?.(true);
        else hooks.onOverlay?.(false);
    }

    function renderTalk() {
        const npc = run.talkNpc;
        const node = getNode(npc, run.talkNode);
        if (!npc || !node) {
            setPhase("explore");
            hooks.onResume?.();
            return;
        }
        $("talkName").textContent = npc.name;
        $("talkRole").textContent = npc.role;
        const flavor = NPC_PHASE_LINES[npc.id] && npc.nodes.start === node
            ? NPC_PHASE_LINES[npc.id][run.phaseNight]
            : null;
        const mem = npc.nodes.start === node ? memoryLine(npc.id, run.flags, run.commerce) : null;
        $("talkLine").textContent = mem || flavor || node.say;
        const box = $("talkChoices");
        box.innerHTML = "";
        (node.choices || []).forEach((choice, i) => {
            const btn = document.createElement("button");
            btn.className = "q-option";
            btn.type = "button";
            btn.innerHTML = `<span class="q-key">${i + 1}</span><span>${choice.text}</span>`;
            btn.addEventListener("click", () => hooks.onTalkChoice?.(i));
            box.appendChild(btn);
        });
        setPhase("talk");
    }

    function renderTracks(list, index, usingDeck) {
        const el = $("trackList");
        if (!list.length) {
            el.innerHTML = '<li class="empty">no guest tracks yet — house system is live</li>';
            return;
        }
        el.replaceChildren(...list.map((track, i) => {
            const on = usingDeck && i === index;
            const li = document.createElement("li");
            li.dataset.i = i;
            li.append(document.createElement("span"));
            li.firstChild.textContent = track.name;
            if (on) {
                li.className = "on";
                const badge = document.createElement("em");
                badge.textContent = "NOW";
                li.append(badge);
            }
            return li;
        }));
    }

    function applyReduced() {
        document.documentElement.classList.toggle("reduced-fx", run.reducedFx);
        hooks.onSettings?.({
            reduced: run.reducedFx,
            crowd: run.crowd,
            sensitivity: run.sensitivity,
            fov: run.fov,
            muted: run.muted,
            tipsy: run.tipsy,
        });
        document.body.classList.toggle("tipsy", run.tipsy && !run.reducedFx);
    }

    function enterClub() {
        if (run.entered || $("enterBtn").disabled || $("bootProblem").textContent) return;
        run.entered = true;
        setPhase("explore");
        hooks.onEnter?.();
    }

    function leaveOverlay() {
        setPhase(!run.entered ? "boot" : run.phase !== "talk" && run.prevPhase === "pause" ? "pause" : "explore");
        if (run.phase === "explore") hooks.onResume?.();
    }

    function applyLookCss(id) {
        const look = getLook(id);
        const root = document.documentElement.style;
        root.setProperty("--visor", look.visor);
        root.setProperty("--visor-left", look.left);
        root.setProperty("--visor-right", look.right);
        document.body.dataset.look = look.id;
        if ($("pauseLook")) $("pauseLook").textContent = look.name;
    }

    function renderLooks() {
        const el = $("lookList");
        if (!el) return;
        el.innerHTML = LOOKS.map((look) => {
            const on = run.unlocked.includes(look.id);
            const eq = run.look === look.id;
            return `<li class="${on ? "have" : "locked"} ${eq ? "eq" : ""}" data-look="${look.id}">
                <span class="swatch" style="background:${look.visor}"></span>
                <span><strong>${look.name}</strong><em>${on ? (eq ? "ON" : "TAP TO WEAR") : look.how}</em></span>
            </li>`;
        }).join("");
    }

    function openWardrobe() {
        renderLooks();
        hooks.onUnlockLook?.();
        setPhase("wardrobe");
    }

    function openPaper() {
        const g = run.gazette || {
            title: "MIDTOWN GAZETTE", date: "", headline: "", lede: "", columns: [],
        };
        $("paperTitle").textContent = g.title;
        $("paperDate").textContent = g.date;
        $("paperHeadline").textContent = g.headline;
        $("paperLede").textContent = g.lede;
        // A scoop you sold tonight leads the paper, with your photograph.
        const late = run.lateEdition, fig = $("paperLate");
        if (fig) {
            fig.hidden = !late;
            if (late) {
                $("paperLateImg").hidden = !late.image;
                if (late.image) $("paperLateImg").src = late.image;
                $("paperLateHead").textContent = late.headline;
                $("paperLateCap").textContent = late.caption;
            }
        }
        $("paperCols").innerHTML = (g.columns || []).map((c) => `<p>${c}</p>`).join("");
        if (run.classifieds?.length) {
            $("paperCols").innerHTML += `<p class="paper-ad">${run.classifieds.map((line) => line).join("<br>")}</p>`;
        }
        hooks.onUnlockLook?.();
        setPhase("paper");
    }

    function paintAds() {
        const ads = run.ads || {};
        const sponsor = ads.sponsor;
        if ($("bootSponsor") && sponsor) {
            $("bootSponsor").innerHTML = `TONIGHT'S BOARD · ${sponsor.brand} — ${sponsor.line}`;
        }
        if ($("pauseAd") && sponsor) {
            $("pauseAd").href = sponsor.url || ads.checkout || "sponsor.html";
            $("pauseAd").innerHTML = `<small>${ads.stripeLive ? "STRIPE · PAID PLACEMENT" : "PAID PLACEMENT"}</small>${sponsor.brand} · ${sponsor.line}`;
        }
        if ($("adsPitch")) $("adsPitch").textContent = ads.pitch || "The city still sells light by the square yard.";
        if ($("adsPayHint")) {
            $("adsPayHint").textContent = ads.stripeLive
                ? "STRIPE IS LIVE — pick a board and pay. Send the still after."
                : "Stripe is off. Paste a Payment Link into ads.config.json. Until then, RENT A BOARD opens GitHub Sponsors.";
        }
        if ($("rateList") && ads.rates) {
            $("rateList").innerHTML = ads.rates.map((r) => {
                const label = r.payKind === "stripe" ? "PAY" : r.payKind === "email" ? "ASK" : "TIP";
                return `<li><span><strong>${r.name}</strong><br><em>${r.line}</em></span><span class="rate-pay"><span class="usd">$${r.usd}</span><a class="rate-buy" href="${r.checkout}" target="_blank" rel="noreferrer">${label}</a></span></li>`;
            }).join("");
        }
        if ($("adsMail")) {
            $("adsMail").href = ads.checkout || ads.till || "sponsor.html";
            $("adsMail").textContent = ads.stripeLive ? "PAY WITH STRIPE" : "RENT A BOARD";
        }
        document.querySelectorAll("[data-till]").forEach((a) => {
            a.href = ads.till || "https://github.com/sponsors/Sebby1770";
        });
    }

    function openAds() {
        paintAds();
        hooks.onUnlockLook?.();
        setPhase("ads");
    }

    async function stampCard() {
        const look = getLook(run.look);
        const canvas = drawNightCard({
            clock: run.clock,
            phase: (PHASE_COPY[run.phaseNight] && PHASE_COPY[run.phaseNight].status) || (run.phaseNight || "doors").toUpperCase(),
            zone: $("hudZone") ? $("hudZone").textContent : "THE FLOOR",
            setName: run.setName || run.bill?.set?.name || "HOUSE SYSTEM",
            lookName: look.name,
            energy: run.energy,
            visor: look.visor,
            headline: run.gazette?.headline || "",
            date: run.gazette?.date || "NIGHT OF NOVEMBER 12, 1954",
            tag: run.bill?.tag || "",
            dare: run.dare?.text || "",
            dareDone: run.dareDone,
            style: run.style,
        });
        await downloadCard(canvas);
        toast("NIGHT STAMP SAVED", look.visor);
        hooks.onStamp?.();
    }

    function updateMuteButton() {
        const btn = $("muteBtn");
        btn.setAttribute("aria-label", run.muted ? "UNMUTE" : "MUTE");
        btn.querySelector("span").textContent = run.muted ? "UNMUTE" : "MUTE";
        btn.querySelector("use").setAttribute("href", run.muted ? "#i-mute" : "#i-volume");
        $("muteToggle").checked = run.muted;
    }

    function wire() {
        $("enterBtn").addEventListener("click", enterClub);
        $("fieldGuideBtn").addEventListener("click", () => setPhase("guide"));
        $("guideClose").addEventListener("click", leaveOverlay);
        $("sensSlider").value = run.sensitivity;
        $("sensVal").textContent = run.sensitivity.toFixed(2);
        $("fovSlider").value = run.fov;
        $("fovVal").textContent = run.fov;
        $("crowdToggle").checked = run.crowd;
        $("handsToggle").checked = run.hands;
        $("handsToggle").onchange = e => { run.hands = e.target.checked; };
        $("settings").addEventListener("change", () => savePreferences(run));
        updateMuteButton();
        $("resumeBtn").addEventListener("click", () => {
            setPhase("explore");
            hooks.onResume?.();
        });
        $("talkClose").addEventListener("click", () => {
            run.talkNpc = null;
            setPhase("explore");
            hooks.onResume?.();
        });
        $("deckBtn").addEventListener("click", () => {
            hooks.onUnlockLook?.();
            setPhase("deck");
        });
        $("pauseDeckBtn").addEventListener("click", () => setPhase("deck"));
        $("deckClose").addEventListener("click", leaveOverlay);
        $("settingsBtn").addEventListener("click", () => {
            hooks.onUnlockLook?.();
            setPhase("settings");
        });
        $("settingsClose").addEventListener("click", leaveOverlay);
        $("paperClose").addEventListener("click", leaveOverlay);
        $("recapClose")?.addEventListener("click", leaveOverlay);
        $("pauseRecapBtn")?.addEventListener("click", () => {
            hooks.onUnlockLook?.();
            openRecap();
        });
        $("pauseLookBtn").addEventListener("click", openWardrobe);
        $("settingsLookBtn").addEventListener("click", openWardrobe);
        $("wardrobeClose").addEventListener("click", leaveOverlay);
        $("pauseShareBtn").addEventListener("click", () => { stampCard(); });
        $("pauseShareBtn2")?.addEventListener("click", () => { stampCard(); });
        $("lookList")?.addEventListener("click", (e) => {
            const li = e.target.closest("li[data-look]");
            if (!li) return;
            const id = li.dataset.look;
            if (!run.unlocked.includes(id)) {
                toast(`LOCKED — ${getLook(id).how}`, "#ffb703");
                return;
            }
            run.look = id;
            applyLookCss(id);
            renderLooks();
            toast(`VISOR: ${getLook(id).name}`, getLook(id).visor);
            hooks.onLook?.(getLook(id));
        });
        $("muteBtn").addEventListener("click", () => {
            run.muted = hooks.onMute?.() ?? !run.muted;
            updateMuteButton();
            savePreferences(run);
        });
        $("audioFiles").addEventListener("change", (e) => hooks.onFiles?.(e.target.files));
        const drop = $("dropAudio");
        drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("hot"); });
        drop.addEventListener("dragleave", () => drop.classList.remove("hot"));
        drop.addEventListener("drop", (e) => {
            e.preventDefault();
            drop.classList.remove("hot");
            hooks.onFiles?.(e.dataTransfer.files);
        });
        $("playBtn").addEventListener("click", () => hooks.onDeckPlay?.());
        $("prevBtn").addEventListener("click", () => hooks.onDeckPrev?.());
        $("nextBtn").addEventListener("click", () => hooks.onDeckNext?.());
        $("houseBtn").addEventListener("click", () => hooks.onHouse?.());
        $("trackList").addEventListener("click", (e) => {
            const li = e.target.closest("li[data-i]");
            if (li) hooks.onDeckPlay?.(Number(li.dataset.i));
        });

        $("sensSlider").addEventListener("input", (e) => {
            run.sensitivity = Number(e.target.value);
            $("sensVal").textContent = run.sensitivity.toFixed(2);
            applyReduced();
        });
        $("fovSlider").addEventListener("input", (e) => {
            run.fov = Number(e.target.value);
            $("fovVal").textContent = String(run.fov);
            applyReduced();
        });
        $("muteToggle").addEventListener("change", (e) => {
            run.muted = e.target.checked;
            hooks.onMute?.(run.muted);
            updateMuteButton();
        });
        $("fxToggle").addEventListener("change", (e) => {
            run.reducedFx = e.target.checked;
            applyReduced();
        });
        $("crowdToggle").addEventListener("change", (e) => {
            run.crowd = e.target.checked;
            applyReduced();
        });
        $("tipsyToggle").addEventListener("change", (e) => {
            run.tipsy = e.target.checked;
            applyReduced();
            if (run.tipsy) toast("DRUNK — the room has a second opinion", "#ffb703");
        });
        $("fxToggle").checked = run.reducedFx;
        $("adsClose")?.addEventListener("click", leaveOverlay);

        document.querySelectorAll("[data-modal]").forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                $("modalTitle").textContent = link.dataset.modal;
                $("modalBody").innerHTML = MODAL.about;
                $("modalBg").classList.add("active");
            });
        });
        $("modalClose").addEventListener("click", () => $("modalBg").classList.remove("active"));
        $("modalBg").addEventListener("click", (e) => {
            if (e.target === $("modalBg")) $("modalBg").classList.remove("active");
        });

        window.addEventListener("keydown", (e) => {
            if (run.phase !== "boot" || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
            if ($("modalBg")?.classList.contains("active")) return;
            // A focused control (the button itself, MUTE, a form field) handles its own Enter/Space.
            if (e.target instanceof Element && e.target.closest("button, a, input, textarea, select, [contenteditable]")) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            enterClub();
        });
        window.addEventListener("keydown", (e) => {
            if (e.repeat || run.phase === "shop" || run.phase === "journal" || run.phase === "activity") return;
            if (run.phase === "talk" && /^[1-9]$/.test(e.key)) {
                hooks.onTalkChoice?.(Number(e.key) - 1);
                return;
            }
            if (e.key === "Escape") {
                if (hooks.onEscape?.()) return; // something of the game's own took it (the Night Ledger)
                if ($("modalBg").classList.contains("active")) { $("modalBg").classList.remove("active"); return; }
                if (overlays.includes(run.phase) || run.phase === "talk") {
                    leaveOverlay();
                    return;
                }
                if (run.phase === "pause") {
                    setPhase("explore");
                    hooks.onResume?.();
                    return;
                }
                if (run.phase === "explore") {
                    hooks.onUnlockLook?.();
                    setPhase("pause");
                }
                return;
            }
            if ((e.key === "e" || e.key === "E") && run.phase === "explore") {
                hooks.onInteract?.();
            }
        });

        window.addEventListener("dragover", (e) => {
            if ([...e.dataTransfer.items].some((it) => it.kind === "file")) e.preventDefault();
        });
        window.addEventListener("drop", (e) => {
            if (!e.dataTransfer.files?.length) return;
            e.preventDefault();
            hooks.onFiles?.(e.dataTransfer.files);
            toast("TRACKS ON THE DECK", "#00fff7");
        });

        applyReduced();
        setPhase("boot");
    }

    const MODAL = {
        about: `
            <p><strong>VIBE CHECK 9000™</strong> is a first-person night in Midtown, November 12, 1954. The visor is from later. The street is not.</p>
            <p>WASD to move. SPACE on the tiles to dance. E to talk. Upstairs, E sits you. Cross 47th for shops. Subway kiosk for the 12:04. Astoria east stairs for 2F.</p>
            <p>Drop MP3 / WAV / FLAC on the DECK. Hail a Checker. Pet the cat. Read the Gazette. ION will get you drunk if you ask.</p>
            <p>The night moves from doors to last call. Earn visor looks. Each calendar day has a dare. ESC → STAMP saves a night card. Tips keep the lights on.</p>
            <p>The rooftop boards are for rent. Midtown Poster Co. keeps a kiosk on 47th, east of the phone booth. <a href="sponsor.html">Rate card</a>.</p>
        `,
    };

    function fillDare(el, extra) {
        if (!el) return;
        const d = run.dare;
        if (!d) { el.textContent = ""; return; }
        el.textContent = `${run.dareDone ? "DARE DONE" : "TONIGHT'S DARE"} — ${d.text}${extra || ""}`;
    }

    function openRecap() {
        const r = run.recap || {};
        if ($("recapClock")) $("recapClock").textContent = r.clock || run.clock;
        if ($("recapSet")) $("recapSet").textContent = r.set || run.bill?.set?.name || "";
        if ($("recapBits")) {
            $("recapBits").innerHTML = (r.bits || []).length
                ? (r.bits || []).map((b) => `<li>${b}</li>`).join("")
                : "<li>you showed up. the visor noticed.</li>";
        }
        if ($("recapStreak")) $("recapStreak").textContent = r.streak ? `STREAK ${r.streak}` : "";
        fillDare($("recapDare"));
        setPhase("recap");
    }

    return {
        run,
        toast,
        wire,
        setPhase,
        applySettings: applyReduced,
        setDash(speed, station, onDuty) {
            const mph = Math.abs(speed) * 2.237;
            $("needle").setAttribute("transform", "rotate(" + (Math.min(mph / 60, 1) * 216 - 108).toFixed(1) + " 90 88)");
            label("dashSpeed", String(Math.round(mph)));
            label("dashUnit", speed < -.2 ? "REV" : "MPH");
            label("dashStation", (onDuty ? "TAXI  •  " : "") + station.split(" · ")[0]);
        },
        setRoute(name, position, forward, target, hint, total) {
            const relative = bearing(position, forward, target);
            const metres = total ?? relative.metres;
            const marker = $("wayfinder");
            marker.style.setProperty("--angle", Math.round(relative.angle) + "deg");
            marker.classList.toggle("arrived", metres < 2);
            label("wayName", name);
            label("wayDistance", Math.round(metres) + " m");
            label("wayHint", hint);
            $("wayHint").hidden = !hint;
        },
        get phase() { return run.phase; },
        get reducedFx() { return run.reducedFx; },
        setTipsy(v) {
            run.tipsy = !!v;
            const box = $("tipsyToggle");
            if (box) box.checked = run.tipsy;
            applyReduced();
        },
        get energy() { return run.energy; },
        set energy(v) { run.energy = v; },
        openTalk(npc) {
            run.talkNpc = npc;
            run.talkNode = "start";
            hooks.onUnlockLook?.();
            renderTalk();
        },
        setTalkNode(id) {
            run.talkNode = id;
            renderTalk();
        },
        closeTalk() {
            run.talkNpc = null;
            setPhase("explore");
            hooks.onResume?.();
        },
        get talkNpc() { return run.talkNpc; },
        get talkNode() { return run.talkNode; },
        renderTracks,
        openDeck() {
            hooks.onUnlockLook?.();
            setPhase("deck");
        },
        openPaper,
        openAds,
        setAds(payload) {
            run.ads = payload;
            run.classifieds = payload?.classifieds || [];
            paintAds();
        },
        pickPhone() {
            const line = PHONE_LINES[Math.floor(Math.random() * PHONE_LINES.length)];
            toast(line, "#e0b25a");
        },
        setInteract(text, show) {
            const el = $("interact");
            if (touch) {
                text = text.replace(/^\[E\] /, "Use · ").replace(/^\[F\] /, "Drive · ")
                    .replace("SPACE TO DANCE  ·  [G] FLOOR FEVER", "Hold Dance or tap Fever")
                    .replace("  ·  WASD TO GET UP", "");
            }
            label("interact", text);
            el.classList.toggle("hidden", !show);
        },
        setZone(zone, label) {
            if (run.zone !== zone) {
                run.zone = zone;
                document.body.dataset.zone = zone;
                if ($("hudZone")) $("hudZone").textContent = label;
                if ($("statusPlace")) $("statusPlace").textContent = label;
                if (!run.seen.has(zone)) {
                    run.seen.add(zone);
                    if (run.entered) toast(label, zone === "alley" ? "#39ff14" : zone === "street" ? "#ffb25a" : "#00fff7");
                }
            } else if ($("hudZone")) {
                if ($("hudZone").textContent !== label) $("hudZone").textContent = label;
            }
        },
        setTelemetry({ bpm, track, energy, bass, clock }) {
            label("hudBpm", String(Math.round(bpm || 128)));
            label("hudTrack", String(track || "HOUSE SYSTEM").slice(0, 22));
            label("hudEnergy", String(Math.round(energy || 0)));
            $("hudEnergyBar")?.style.setProperty("--energy", String(Math.max(0, Math.min(1, (energy || 0) / 100))));
            if ($("hudBass")) $("hudBass").textContent = `${Math.round((bass || 0) * 100)}%`;

            run.energy = energy || 0;
        },
        flashStrobe() {
            if (run.reducedFx) return;
            $("strobe").classList.add("flash");
            window.setTimeout(() => $("strobe").classList.remove("flash"), 70);
        },
        showFallback() {
            toast("NO WEBGL — the visor still wants a GPU", "#ff2e63");
        },
        setRide(on) {
            $("ride").classList.toggle("hidden", !on);
        },
        setBill(bill) {
            run.bill = bill;
            if (bill?.gazette) run.gazette = bill.gazette;
            if (bill?.dare) {
                run.dare = bill.dare;
                fillDare($("bootDare"));
                fillDare($("pauseDare"));
            }
        },
        setNight({ clock, phase, copy, daylight, weather }) {
            run.clock = clock;
            run.phaseNight = phase;
            if (document.body.dataset.night !== phase) document.body.dataset.night = phase || "doors";
            label("hudClock", clock);
            const status = (daylight && daylight !== "NIGHT" ? daylight : (copy && copy.status) || phase) + (weather ? `  ·  ${weather}` : "");
            label("hudPhase", status);
            if (run.phase !== "pause") return;
            if ($("pauseClock")) $("pauseClock").textContent = `${clock}  ·  ${status}`;
            if ($("pauseBill") && run.bill?.set) {
                $("pauseBill").textContent = `${run.setName || run.bill.set.name} — ${run.bill.tag}. ${copy?.status || ""}.`;
            }
            if ($("pauseLook")) $("pauseLook").textContent = getLook(run.look).name;
            fillDare($("pauseDare"));
        },
        setProgress({ unlocked, look, flags, streak, dareDone }) {
            if (unlocked) run.unlocked = unlocked;
            if (look) {
                run.look = look;
                applyLookCss(look);
            }
            if (flags) run.flags = flags;
            if (streak != null) run.streak = streak;
            if (dareDone != null) run.dareDone = dareDone;
            fillDare($("bootDare"));
            fillDare($("pauseDare"));
            renderLooks();
        },
        setRecap(recap) {
            run.recap = recap;
        },
        openRecap,
        dareDoneToast() {
            run.dareDone = true;
            fillDare($("bootDare"));
            fillDare($("pauseDare"));
            toast("DARE DONE — the visor keeps score", "#39ff14");
        },
        unlockToast(id) {
            const look = getLook(id);
            toast(`UNLOCKED ${look.name}`, look.visor);
        },
        stampCard,
        openWardrobe,
    };
}
