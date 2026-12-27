import { neighborhoodWaypoint } from './neighborhood-navigation.js';
import { createNeighborhoodUI } from './neighborhood-ui.js';
import { LOCAL_VENUES, ROUTE_STOPS, visitNeighborhood, buyLocal, startRoute, completeRouteStop, recordArcade } from './neighborhood.js';
import { EAST_COUNTERS } from './district-layout.js';
import {createSaveUI} from './save-ui.js';
import {restoreBackup} from './save-backup.js';
import { createLifeUI } from './life-ui.js';
import { credit, spend, startShift, submitShift, prepareDiner, firstEvening, buyHome, buyFurnishing, updateLife, money, JOBS } from './life.js';
import { LIFE_PROPS } from './life-world.js';
import { createExpansionUI } from "./expansion-ui.js";
import { finishCounter, followSignal, takeSnack, finishDuet, addPhoto, removePhoto, SIGNAL_SET, STREET_PLACES } from "./expansion.js";
import { STREET_PROPS } from "./street-life.js";
import { ROYAL, royalDoors } from "./royal/entry.js";
import { createShip } from "./marigold/ship.js";
import { createCaptain } from "./harbor/captain.js";
import { clubSeats } from "./harbor/club-layout.js";
import { createRoyal } from "./royal/show.js";
import { createViewfinder } from "./viewfinder.js";
import { createPierUI } from "./pier/ui.js";
import { targets as pierTargets, pierSeats } from "./pier/layout.js";
import { towerSeats } from "./tower/building.js";
import { towerTargets } from "./tower/layout.js";
import { createTowerUI } from "./tower/ui.js";
import { countStamps, record as updatePass } from "./tower/pass.js";
import { SUBJECTS, exhibitionRoute, hangPrint, openShow, salonWaypoint } from "./exhibition.js";
import { createExhibitionUI, proofPrint } from "./exhibition-ui.js";
import { ENTRY as PLAZA_ENTRY, SALON_DESK, SEATS as SALON_SEATS } from "./openworld/belmont-layout.js";
import { framePhoto, drawPhotoPostcard } from "./postcards.js";
import { downloadCard } from "./share.js";
import { VRButton } from "three/addons/webxr/VRButton.js";
import { Vector3, Quaternion } from "three";
import { createWorld } from "./world.js";
import { mountTitle, titleError, attractShot, TITLE_SECONDS } from "./title.js";
import { animateVehicle } from "./vehicles/models.js";
import { createStore } from "./db/store.js";
import { normalizeStory, onStoryEvent, currentObjective, objectiveTarget, storyLine, STORY_PLACES } from "./story/story.js";
import { createStoryUI } from "./story/story-ui.js";
import { createStoryWorld } from "./story/story-world.js";
import { createDriving } from "./vehicles/drive.js";
import { createNavigator } from "./wayfinder.js";
import { createMapUI } from "./map/map-ui.js";
import { createTaxi, toggleTaxi, stepTaxi, taxiTarget, rideChatter } from "./taxi/taxi.js";
import { createTrafficSound, stepTrafficSound } from "./vehicles/traffic-sound.js";
import { surfaceFor, createStepper, stepFoot, elRumble, riverHorn } from "./foley.js";
import { COURSES, courseById, nearStart, createRun, stepRun, medalTimes, clock as raceClock } from "./runs.js";
import { buildRunsWorld } from "./runs-world.js";
import * as Fever from "./fever.js";
import { createFeverUI } from "./fever-ui.js";
import { RECORDS, pickUp, within, searchZone } from "./lost45s.js";
import { buildLost45s } from "./lost45s-world.js";
import { recordRun, recordFever, collectRecord, tickGoal, bump, RECORD_PAY, COLLECTION_PAY } from "./games.js";
import { GOALS } from "./ledger.js";
import { drawsHeat, createChase, stepChase, FINE, LOSE_RANGE, LOSE_TIME } from "./heat.js";
import { buildCruiser } from "./heat-world.js";
import { createHappenings, stepHappenings, shootScoop, offerNow, frameSubject, jobTarget, jobPins, jobLine, ownerOf, scoopOf, rushOf, touristsOf, landmarkOf, KIND_NAME, SCOOPS } from "./happenings.js";
import { buildHappeningsWorld } from "./happenings-world.js";
import { resolveMovement } from "./collision.js";
import { createDispatch } from "./dispatch-ui.js";
import { createGamesUI } from "./games-ui.js";
import { randomPedestrian, animateHuman } from "./human.js";
import { SUBWAY_STATIONS, boardingPoint } from "./openworld/stations.js";
import { saveTier, QUALITY_KEY } from "./quality.js";
import { daylightAt } from "./daylight.js";
import { createAudio } from "./audio.js";
import { createControls } from "./controls.js";
import { createHud } from "./hud.js";
import { onDanceFloor, applyChoice, NPCS, PROPS, SIT_SPOTS } from "./people.js";
import { getZone, zoneLabel, isOutside } from "./zones.js";
import { createClock, dayKey, dayHash, tonightBill, PHASE_COPY, dareComplete } from "./night.js";
import { setSaveSink, loadProgress, createSaveSession, evaluateUnlocks, stampNight, setLook, getLook, touchVisit, buildRecap } from "./progress.js";

import { SHOPS_CATALOG, normalizeCommerce, transact, deliver, collectIce, addLead, getErrands, DESTINATIONS } from "./commerce.js";
import { createShopUI } from "./shop-ui.js";
import { selectInteraction, blockedSegment } from "./interactions.js";
import { hitByCar } from "./traffic.js";
import {
    mergeAdConfig,
    POSTER_KIOSK,
    classifieds,
    tonightSponsor,
    checkoutUrl,
    tillUrl,
    stripeLive,
    pitchCopy,
    recordView,
    boardsRead,
    boardProps,
    pricedRates,
    filledSlots,
} from "./ads.js";

const _dir = new Vector3();

function hasWebGL() {
    try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
        return false;
    }
}

function isTouch() {
    return window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
}

function bindMobile(controls, hud) {
    const root = document.getElementById("mobile-controls");
    const stick = document.getElementById("stick");
    const knob = document.getElementById("stick-knob");
    if (!isTouch()) return;
    root.classList.remove("hidden");


    let sid = null;
    stick.addEventListener("pointerdown", (e) => {
        sid = e.pointerId;
        stick.setPointerCapture(sid);
        moveStick(e);
    });
    stick.addEventListener("pointermove", (e) => {
        if (e.pointerId === sid) moveStick(e);
    });
    const end = (e) => {
        if (e.pointerId !== sid) return;
        sid = null;
        knob.style.transform = "translate(-50%, -50%)";
        controls.setStick(0, 0);
    };
    stick.addEventListener("pointerup", end);
    stick.addEventListener("pointercancel", end);
    stick.addEventListener("lostpointercapture", end);

    function moveStick(e) {
        const r = stick.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let x = (e.clientX - cx) / (r.width / 2);
        let y = (e.clientY - cy) / (r.height / 2);
        const m = Math.hypot(x, y);
        if (m > 1) { x /= m; y /= m; }
        knob.style.transform = `translate(calc(-50% + ${x * 28}px), calc(-50% + ${y * 28}px))`;
        controls.setStick(x, y);
    }

    let lookId = null;
    let last = null;
    const lookPad = document.getElementById("look-pad");
    lookPad.addEventListener("pointerdown", (e) => {
        lookId = e.pointerId;
        last = { x: e.clientX, y: e.clientY };
        lookPad.setPointerCapture(lookId);
    });
    lookPad.addEventListener("pointermove", (e) => {
        if (e.pointerId !== lookId || !last) return;
        controls.lookDelta(e.clientX - last.x, e.clientY - last.y);
        last = { x: e.clientX, y: e.clientY };
    });
    lookPad.addEventListener("lostpointercapture", e => {
        if (e.pointerId === lookId) lookId = null;
    });
}

async function boot() {
    const canvas = document.getElementById("gl");

    const audio = createAudio();
    let world = null;
    let controls = null;
    let shopUI = null;
    let activityUI = null;
    let lifeUI = null;
    let neighborhoodUI = null, neighborhoodVenue = null;
    let pendingPhoto = false;
    let previewTimer = null;
    let destination = null;
    let savedAt = 0;
    let restoringProgress = false;
    const cubeFound = { done: false };
    let energy = 0;
    let ride = null;
    // Every save is mirrored, off-thread, into SQLite (OPFS): instant autosaves with rolling restore points.
    const store = createStore();
    setSaveSink((data) => store.save(data));
    const { save: saveProgress, isCurrent } = createSaveSession();
    const clock = createClock();
    const today = dayKey();
    const bill = tonightBill(dayHash(today));
    let progress = touchVisit(loadProgress(), today);
    if (bill.dare) progress = { ...progress, dareId: bill.dare.id };
    saveProgress(progress);
    let commerce = normalizeCommerce(progress.night.commerce);
    if (commerce.exhibition.active) commerce.expansion.camera = true;
    let story = normalizeStory(progress.story);
    const title = mountTitle(story, commerce.games.dispatch?.call);
    // Browser tests drive the scene directly: the story waits to be started by hand under ?inspect.
    const inspectMode = new URLSearchParams(location.search).has("inspect");
    cubeFound.done = !!progress.night.flags.cube;
    clock.tick(Math.max(0, Number(progress.night.elapsed) || 0));
    let activeSet = commerce.expansion.signalOn ? SIGNAL_SET : commerce.playingRecord?.set || bill.set;
    if(!commerce.expansion.camera && !commerce.expansion.mystery && !Object.keys(commerce.expansion.workshops).length) destination=STREET_PLACES.find(p=>p.id==="noticeboard");
    if(commerce.neighborhood.active)destination=DESTINATIONS.find(d=>d.id===ROUTE_STOPS[commerce.neighborhood.active.stop]);
    let lastPhase = clock.phase;
    let peaked = false;
    let adConfig = mergeAdConfig();
    let adViews = { viewed: [], counts: {} };
    try {
        const res = await fetch("ads.config.json", { cache: "no-store", signal: AbortSignal.timeout(4500) });
        if (res.ok) adConfig = mergeAdConfig(await res.json());
    } catch { /* house boards still paint */ }
    let lastZone = "club";
    let recapShown = false;
    let dareToasted = !!progress.dareDone;

    function wear(look) {
        if (!look) look = getLook(progress.look);
        world?.setCuffs(look.left, look.right);
        world?.setVibeColor(look.visor);
        document.documentElement.style.setProperty("--visor", look.visor);
    }

    function note(events = {}) {
        if(restoringProgress)return;
        const { progress: next, freshly } = evaluateUnlocks(progress, events);
        const changed = freshly.length
            || next.talked.length !== progress.talked.length
            || next.zones.length !== progress.zones.length
            || next.energyPeak !== progress.energyPeak
            || JSON.stringify(next.flags) !== JSON.stringify(progress.flags)
            || JSON.stringify(next.night) !== JSON.stringify(progress.night)
            || events.force;
        progress = next;
        if (!changed) return;
        const done = dareComplete(progress, bill.dare);
        if (done && !progress.dareDone) {
            progress = { ...progress, dareDone: true };
        }
        saveProgress(progress);
        hud.setProgress({
            unlocked: progress.unlocked,
            look: progress.look,
            flags: progress.night.flags,
            streak: progress.streak,
            dareDone: progress.dareDone,
        });
        if (freshly.length) freshly.forEach((id) => hud.unlockToast(id));
        if (progress.dareDone && !dareToasted) {
            dareToasted = true;
            hud.dareDoneToast();
        }
        hud.setRecap(buildRecap(progress, {
            clock: clock.clock,
            phase: clock.phase,
            set: activeSet.name,
            look: progress.look,
            energy,
            dare: bill.dare?.text,
            dareDone: progress.dareDone,
        }));
    }

    const hud = createHud({
        onEnter: async () => {
            controls.resetSpawn();
            controls.setFov(hud.run.fov);
            // All entries share one city, clock and save. Plot tracking can be
            // picked up again from the pause menu without erasing any chapter.
            if (title.selected === "story") {
                if (story.started || !inspectMode) destination = null;
                if (!inspectMode && !story.started) storyEvent({ type: "start" });
                else routeStory();
            } else {
                trackingStory = false;
                destination = null;
                if (title.selected === "marigold") {
                    controls.place(450,31.25,450,38);
                    world.camera.lookAt(450,2.4,38);
                } else if (title.selected === "harbor") {
                    controls.place(516.4,28.5,510,28.5);
                    captain.board(true);
                } else if (title.selected === "broadway") {
                    controls.place(-242.55, 35.7, -249, 69);
                    world.camera.lookAt(-249, 9.9, 69);
                    destination = ROYAL;
                    hud.toast(touch ? "Menu · Photo mode" : "X · Photo mode", "#ffe6ac");
                } else if (title.selected === "comet") {
                    pierUI.arrive("gate");
                } else if (title.selected === "tower") {
                    towerUI.arrive("lanes");
                } else if (title.selected === "salon") {
                    controls.place(PLAZA_ENTRY.x, PLAZA_ENTRY.z + 2);
                    world.camera.lookAt(SALON_DESK.x, 3.9, SALON_DESK.z + 4);
                    hud.setZone("plaza", zoneLabel("plaza"));
                    hud.toast(touch ? "Walk up to the desk and tap Use." : "Walk up to the Photo Salon desk and press E.", "#ffdc94");
                } else if (title.selected === "taxi") {
                    controls.place(14.4, 16.6, 14.4, 18.85);
                    if (toggleDrive() && inCab()) switchTaxi();
                } else {
                    controls.place(0, 15.5, -4, 28.4);
                    if (title.selected === "dispatch") dispatch.openDispatch();
                }
            }
            document.getElementById("mobile-controls").classList.toggle("hidden", !isTouch());
            if (title.selected !== "marigold" && !isTouch() && hud.phase === "explore") controls.lock();
            await audio.unlock();
            audio.setMuted(hud.run.muted);
            audio.start();
            if (title.selected === "marigold") ship.open();
        },
        onOverlay: (open) => {
            if (open) controls?.unlock();
            controls?.setEnabled(!open);
        },
        onResume: () => {
            if (!isTouch()) controls?.lock();
        },
        onUnlockLook: () => controls?.unlock(),
        onMute: (forced) => {
            if (typeof forced === "boolean") {
                audio.setMuted(forced);
                if (!forced && !audio.usingDeck) audio.start();
                return audio.muted;
            }
            const m = audio.toggleMute();
            if (!m && !audio.usingDeck) audio.start();
            return m;
        },
        onSettings: (s) => {
            audio.setReduced(s.reduced);
            audio.setMuted(s.muted);
            controls?.setReduced(s.reduced);
            controls?.setSensitivity(s.sensitivity);
            controls?.setFov(s.fov);
            world?.setFov(s.fov);
            world?.setBloomReduced(s.reduced);
            world?.setCrowdVisible(s.crowd);
            controls?.setTipsy(s.tipsy);
            world?.setTipsy?.(s.tipsy);
            document.documentElement.classList.toggle("reduced-fx", s.reduced);
        },
        onInteract: () => tryInteract(),
        onEscape: () => closeLedger(),
        onTalkChoice: (i) => handleChoice(i),
        onFiles: (files) => {
            if (shopUI?.isOpen) { shopUI.close(); stopPreview(); }
            if (activityUI?.isOpen) activityUI.close();
            if (lifeUI?.isOpen) lifeUI.close();
            neighborhoodUI?.close();
            const n = audio.addFiles(files);
            if (n) {
                hud.toast(`${n} TRACK${n > 1 ? "S" : ""} ON THE DECK`, "#00fff7");
                hud.renderTracks(audio.playlist, audio.trackIndex, audio.usingDeck);
                hud.openDeck();
            }
        },
        onDeckPlay: (i) => {
            audio.playTrack(i == null ? Math.max(0, audio.trackIndex) : i);
            hud.renderTracks(audio.playlist, audio.trackIndex, true);
            world?.setLedMessage(audio.trackName, "GUEST AUX");
        },
        onDeckPrev: () => {
            audio.prev();
            hud.renderTracks(audio.playlist, audio.trackIndex, audio.usingDeck);
            world?.setLedMessage(audio.trackName, "GUEST AUX");
        },
        onDeckNext: () => {
            audio.next();
            hud.renderTracks(audio.playlist, audio.trackIndex, audio.usingDeck);
            world?.setLedMessage(audio.trackName, "GUEST AUX");
        },
        onHouse: () => {
            audio.houseSystem();
            audio.setHouseSet(activeSet);
            hud.renderTracks(audio.playlist, audio.trackIndex, false);
            world?.setLedMessage(activeSet.name, "HOUSE SYSTEM");
            hud.toast(`${activeSet.name} BACK ONLINE`, "#39ff14");
        },
        onLook: (look) => {
            progress = setLook(progress, look.id);
            saveProgress(progress);
            wear(look);
        },
        onStamp: () => {
            progress = stampNight(progress, {
                clock: clock.clock,
                phase: clock.phase,
                zone: hud.run.zone,
                energy,
                look: progress.look,
                set: activeSet.name,
                dare: bill.dare?.text,
                dareDone: progress.dareDone,
            });
            saveProgress(progress);
        },
    });

    activityUI = createExpansionUI({
        onClose: shopId => shopId ? openShop(shopId) : resumeStreet(),
        onCounter: (id,picks) => {
            const r=finishCounter(commerce.expansion,id,picks,dayHash(today));
            if(r.ok&&r.reward){commerce.life=credit(commerce.life,20,`${id} · nightly counter thank-you`);r.message+=" A $20 thank-you is in your wallet.";}
            return applyExpansion(r);
        },
        onSnack: id => { const r=takeSnack(commerce.expansion,id);energy=Math.min(100,energy+(r.energy||0));if(r.steady)hud.setTipsy(false);audio.playShopSound();return applyExpansion(r); },
        onDuet: rounds => applyExpansion(finishDuet(commerce.expansion,rounds)),
        onNote: index => {audio.playStreetNote(index);world?.streetLife.pulse(index);},
        onStopNotes: () => world?.streetLife.pulse(-1),
        onCamera: () => {applyExpansion({state:{...commerce.expansion,camera:true},ok:true});return commerce.expansion;},
        onClue: place => applySignal(place),
        onSignalPlay: () => {activeSet=SIGNAL_SET;audio.houseSystem();audio.setHouseSet(activeSet);world.setLedMessage(activeSet.name,"THE CITY ANSWERS");applyExpansion({state:{...commerce.expansion,signalOn:true},ok:true});},
        onNotebook: tab => openJournal(tab),
        onNavigate: id => {destination=DESTINATIONS.find(d=>d.id===id)||null;resumeStreet();},
    });
    neighborhoodUI = createNeighborhoodUI({
        onNote: i=>audio.playStreetNote(i),
        onArcadeScore: rounds=>{if(atWork('arcade'))applyNeighborhood(recordArcade(commerce,rounds));},
        onClose: resumeStreet,
        onBuy: id => {
            if(!atWork(neighborhoodVenue)||!LOCAL_VENUES.find(v=>v.id===neighborhoodVenue)?.items.some(i=>i.id===id))return;
            applyNeighborhood(buyLocal(commerce,id));
        },
        onStartRoute: () => {if(atWork('bakery'))applyNeighborhood(startRoute(commerce),true);},
        onRouteStop: (id,token) => {if(atWork(id)&&id===neighborhoodVenue)applyNeighborhood(completeRouteStop(commerce,id,token),true);},
        onNavigate: id => {destination=DESTINATIONS.find(d=>d.id===id)||null;neighborhoodUI.close();resumeStreet();},
    });
    const saveUI=createSaveUI({
        snapshot:()=>({...progress,night:{...progress.night,commerce,elapsed:clock.elapsedReal}}),
        onClose:resumeStreet,
        restorePoints:()=>store.history(),
        loadRestorePoint:id=>store.restorePoint(id),
        dbInfo:()=>store.info,
        onRestore:text=>{
            restoreBackup(text,{...progress,night:{...progress.night,commerce,elapsed:clock.elapsedReal}},localStorage);
            restoringProgress=true;
            window.location.reload();
        },
    });
    function openSave(){lifeUI?.close();shopUI?.close();activityUI?.close();neighborhoodUI?.close();stopPreview();hud.setPhase('activity');saveUI.open();}
    document.getElementById('pauseBackupBtn').addEventListener('click',openSave);
    const guideCard=document.createElement('button');guideCard.className='evening-hint';guideCard.onclick=()=>openLife();document.body.append(guideCard);
    function updateGuide(){const guide=firstEvening(commerce.life);guideCard.hidden=guide.hidden||!guide.next;guideCard.textContent=guide.next?`FIRST EVENING · ${guide.completed}/4  —  ${guide.next.title} ↗`:'';}
    updateGuide();
    lifeUI = createLifeUI({
        onBackup:openSave,
        onDiner:(action,value,token)=>atWork('diner')?applyLife(prepareDiner(commerce.life,action,value,token)):{state:commerce.life,ok:false,message:'Return to Dottie’s to prepare the tray.'},
        onClose: resumeStreet,
        onNavigate: id => {destination=DESTINATIONS.find(d=>d.id===id)||null;resumeStreet();hud.toast(destination?`Marked: ${destination.name}`:'Route cleared');},
        onStart: id => atWork(id)?applyLife(startShift(commerce.life,id,dayHash(today))):{state:commerce.life,ok:false,message:'Visit this workplace to clock in.'},
        onSubmit: (picks,token) => atWork(commerce.life.active?.job)?applyLife(submitShift(commerce.life,picks,token)):{state:commerce.life,ok:false,message:'Return to your workplace to finish this order.'},
        onBuyHome: id => applyLife(buyHome(commerce.life,id)),
        onAction: (action,id) => applyLife(updateLife(commerce.life,action,id)),
        onNote: i => audio.playStreetNote(i),
    });
    shopUI = createShopUI({
        onCareer: id => openLife('jobs',{job:id}),
        onLife: page => openLife(page),
        onFurnishing: id => {const r=applyLife(buyFurnishing(commerce.life,id));shopUI.update(commerce);shopUI.showReceipt(null,r.message);},
        onWorkshop: id => openActivity("counter",{shop:id}),
        onExportPhoto: async id => {const photo=commerce.expansion.photos.find(p=>p.id===id);if(photo)try{await downloadCard(await drawPhotoPostcard(photo),"47th-street-postcard.png");}catch{hud.toast("The postcard could not be exported. Try again.");}},
        onDeletePhoto: id => {applyExpansion({state:removePhoto(commerce.expansion,id),ok:true});shopUI.update(commerce);},
        onClose: () => { stopPreview(); hud.setPhase(hud.run.entered ? "explore" : "boot"); if (hud.run.entered && !isTouch()) controls?.lock(); },
        onSelect: (shopId,itemId) => applyPurchase(transact(commerce,shopId,itemId)),
        onPreview: (item) => { stopPreview(); audio.previewRecord(item); previewTimer=setTimeout(()=>{audio.stopPreview();shopUI.stopPreview();},8000); },
        onStopPreview: stopPreview,
        onNavigate: id => { destination=DESTINATIONS.find(d=>d.id===id)||null; hud.toast(destination?`Marked: ${destination.name}`:"Route cleared", "#b5cfad"); },
    });
    hud.wire();
    showWallet();
    document.getElementById("lifeBtn").addEventListener('click',()=>openLife());
    document.getElementById("hudWallet").addEventListener('click',()=>openLife());
    // Touch has no Esc key: the HUD menu button opens the same pause screen.
    document.getElementById("hudMenu").addEventListener('click',()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})));
    window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='l'&&!e.repeat&&hud.phase==='explore'){e.preventDefault();openLife();}});
    document.getElementById("journalBtn").addEventListener("click",()=>openJournal());
    // Graphics tier: saved, then applied by reloading (shadow maps and render targets are set at start-up).
    const qualitySelect=document.getElementById("qualitySelect");
    if(qualitySelect){
        try{qualitySelect.value=localStorage.getItem(QUALITY_KEY)||"auto";}catch{qualitySelect.value="auto";}
        const qualityURL = new URL(location.href);
        const forcedTier = qualityURL.searchParams.get("quality");
        if (["low", "medium", "high", "ultra"].includes(forcedTier)) qualitySelect.value = forcedTier;
        qualitySelect.addEventListener("change",()=>{
            saveTier(qualitySelect.value);
            progress={...progress,night:{...progress.night,commerce,elapsed:clock.elapsedReal}};saveProgress(progress);
            hud.toast(`GRAPHICS · ${qualitySelect.value.toUpperCase()} · RELOADING`,"#f2a541");
            qualityURL.searchParams.delete("quality");
            setTimeout(() => location.replace(qualityURL), 400);
        });
    }
    for(const [id,hour] of [['waitMorningBtn',7],['waitEveningBtn',22],['waitMidnightBtn',0]])document.getElementById(id)?.addEventListener('click',()=>{
        clock.waitUntil(hour);recapShown=true;persistCommerce();resumeStreet();hud.toast(hour===7?'Morning on 47th. Your keys and wallet are safe.':hour===0?'Midnight. The booths and the trains keep their own hours now.':'The lights are coming on. Welcome to another evening.');
    });
    document.getElementById("pauseJournalBtn").addEventListener("click",()=>openJournal());
    window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="j"&&!e.repeat&&hud.phase==="explore"){e.preventDefault();openJournal();}});
    hud.setBill(bill);
    hud.setAds?.({
        config: adConfig,
        sponsor: tonightSponsor(adConfig, dayHash(today)),
        rates: pricedRates(adConfig),
        classifieds: classifieds(adConfig),
        checkout: checkoutUrl(adConfig, { id: "boot-pause", name: "Visor inserts", usd: 99 }),
        till: tillUrl(adConfig),
        stripeLive: stripeLive(adConfig),
        pitch: pitchCopy(adConfig),
    });
    hud.run.setName=activeSet.name;
    hud.setProgress({
        unlocked: progress.unlocked,
        look: progress.look,
        flags: progress.night.flags,
        streak: progress.streak,
        dareDone: progress.dareDone,
    });
    hud.setRecap(buildRecap(progress, {
        clock: clock.clock, phase: clock.phase, set: activeSet.name,
        look: progress.look, energy: progress.night.energy, dare: bill.dare?.text, dareDone: progress.dareDone,
    }));
    const scotty = NPCS.find((n) => n.id === "scotty");
    if (scotty && bill.gazette) {
        scotty.nodes.start.say = `MIDTOWN GAZETTE. ${bill.gazette.headline} Five cents, or Harold's copy if you're cheap.`;
        scotty.nodes.head.say = `${bill.gazette.headline} I shouted it first.`;
    }
    audio.setReduced(hud.reducedFx);

    audio.setHouseSet(activeSet);
    audio.setNightPhase(clock.phase);

    if (!hasWebGL()) {
        titleError("Midtown needs WebGL. Enable hardware acceleration or try another browser.");
        return;
    }

    world = createWorld(canvas, adConfig);
    controls = createControls(world.camera, canvas, world.colliders);
    const storyUI = createStoryUI();
    const storyWorld = createStoryWorld(world.scene);
    const driving = createDriving({ scene: world.scene, camera: world.camera, colliders: world.colliders, city: world.city, audio, hud, avenues: world.avenues });
    world.markShadows(world.scene);
    function toggleDrive() {
        if (hud.phase !== "explore" || ride || controls.floorY >= 15) return false;
        if (driving.active) {
            const out = driving.exit();
            if (out) { controls.place(out.x, out.z, out.lookX, out.lookZ); hud.toast("BACK ON FOOT", "#e0b25a"); }
            return true;
        }
        const car = driving.nearest(world.camera.position);
        if (!car) return false;
        if (controls.sitting) controls.stand();
        driving.enter(car);
        return true;
    }
    window.addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "f" && !e.repeat && hud.phase === "explore") { if (toggleDrive()) e.preventDefault(); } });
    let trackingStory = true;
    let storyClock = 0, storyStatus = "", cutsceneT = -1, choiceOpen = false, echoHeld = false;
    const gameHour = () => (clock.seconds % 86400) / 3600;
    const storyActive = () => trackingStory && !dispatch.active;

    function storyNpcs() { return [...NPCS, ...storyWorld.people(story)]; }
    function routeStory() {
        if (!trackingStory || !story.started || story.ending) { if (destination?.id?.startsWith("story-")) destination = null; return; }
        if (destination && destination.id !== "noticeboard" && !destination.id.startsWith("story-")) return;
        destination = objectiveTarget(story, storyNpcs());
    }
    /** Applies a story reducer result: state, save, and every effect it asks for. */
    function applyStory(result) {
        if (!result) return;
        if (!result.changed) { if (result.message) hud.toast(result.message, "#f2a541"); return; }
        trackingStory = true;
        story = result.state;
        progress = { ...progress, story };
        saveProgress(progress);
        for (const fx of result.effects) {
            if (fx.type === "lines") storyUI.say(fx.lines);
            else if (fx.type === "cash") { commerce.life = credit(commerce.life, fx.amount, fx.label.slice(0, 90)); persistCommerce(); hud.toast(`+$${fx.amount} · ${fx.label.replace("Story · ", "")}`, "#bdd3b2"); }
            else if (fx.type === "echoes") hud.toast("THE VISOR IS TUNED · HOLD V TO SEE ECHOES", "#62fff5");
            else if (fx.type === "flash") { world.flashFloor(); audio.cheer?.(); }
            else if (fx.type === "signalSet") { activeSet = SIGNAL_SET; audio.houseSystem(); audio.setHouseSet(activeSet); world.setLedMessage(activeSet.name, "124 BPM · THE CITY ANSWERS"); }
            else if (fx.type === "card") { storyUI.card(fx.chapter); story = onStoryEvent(story, { type: "card", chapter: fx.chapter }).state; progress = { ...progress, story }; }
            else if (fx.type === "ending") { storyUI.ending(fx.ending === "home" ? "Home" : "The set", fx.lines); world.flashFloor(); }
            else if (fx.type === "save") store.save({ ...progress, night: { ...progress.night, commerce, elapsed: clock.elapsedReal } }, fx.label);
        }
        choiceOpen = false;
        routeStory();
    }
    function storyEvent(event) { applyStory(onStoryEvent(story, event, { hour: gameHour() })); }
    /** When the story needs a character, their usual conversation gains a first choice that carries the plot. */
    function storyTalk(npc) {
        if (!storyActive()) return false;
        const line = storyLine(story, npc.id);
        if (npc.id === "ada" || !NPCS.some((n) => n.id === npc.id)) {
            const say = line ? line.say : story.ending ? "We did it. Whatever you chose, we did it." : "The Seam opens at 12:04. The tube, the roof, the record, the train. Don't be late.";
            hud.openTalk({ id: "story-ada", faceId: "ada", name: npc.name || "ADA", role: "MERIDIAN RADIO", nodes: { start: { say, choices: [{ text: line ? line.reply : "I won't.", next: null, action: line ? `plot:talk:${npc.id}` : null }] } } });
            return true;
        }
        if (!line) return false;
        const plot = { text: `▸ ${line.reply}`, next: "__story" };
        hud.openTalk({ ...npc, nodes: { ...npc.nodes, start: { ...npc.nodes.start, choices: [plot, ...(npc.nodes.start.choices || [])] }, __story: { say: line.say, choices: [{ text: "Go on.", next: null, action: `plot:talk:${npc.id}` }] } } });
        return true;
    }
    function storyAction(action) {
        const [, kind, value] = action.split(":");
        if (kind === "talk") { storyEvent({ type: "talk", npc: value }); note({ talkId: value }); }
        else if (kind === "smalltalk") { const npc = NPCS.find((n) => n.id === value); if (npc) { hud.openTalk(npc); note({ talkId: npc.id }); } }
        else if (kind === "choice") storyEvent({ type: "choice", value });
    }
    function atPlatform(p, fy) {
        const station = STORY_PLACES.platform;
        return fy < -3 && Math.hypot(p.x - station.x, p.z - station.z) <= 12;
    }
    function offerEnding(o) {
        if (!choiceOpen) storyUI.say(o.lines);
        choiceOpen = true;
        hud.openTalk({ id: "story-choice", name: "THE 12:04", role: "UPTOWN LOCAL · TRACK 4", nodes: { start: { say: "The doors stay open. The club is playing your song upstairs.", choices: o.options.map((opt) => ({ text: opt.text, next: null, action: `plot:choice:${opt.id}` })) } } });
    }
    function storyFrame(dt, t, p, fy) {
        storyWorld.root.visible = storyActive();
        if (!storyWorld.root.visible) {
            storyUI.echo(false);
            storyUI.hideTracker();
            return;
        }
        storyClock += dt;
        const o = currentObjective(story);
        const playing = hud.phase === "explore";
        const r = storyWorld.update(playing ? dt : 0, t, { story, player: { x: p.x, z: p.z, y: fy }, echo: echoHeld && playing, reduced: hud.reducedFx, cutscene: cutsceneT >= 0 });
        storyUI.echo(echoHeld && story.echoes && playing);
        if (playing && story.started) {
            storyStatus = r.status;
            for (const ev of r.events) storyEvent(ev);
            if (r.teleport) { controls.place(r.teleport.x, r.teleport.z, r.teleport.lookX, r.teleport.lookZ); hud.toast("THE WATCHMEN WALK YOU BACK TO THE GATE", "#f2a541"); }
            if (storyClock > 0.25) {
                storyClock = 0;
                if (o && (o.kind === "reach")) storyEvent({ type: "reach", x: p.x, z: p.z, y: fy });
            }
            // A cutscene: letterbox, lines, then the story moves on.
            if (o?.kind === "cutscene") {
                if (cutsceneT < 0) { cutsceneT = 0; storyUI.letterbox(true); controls.setEnabled(false); storyUI.say(o.lines); }
                cutsceneT += dt;
                if (cutsceneT > 3 && !storyUI.speaking) { cutsceneT = -1; storyUI.letterbox(false); controls.setEnabled(true); storyEvent({ type: "cutscene", scene: o.scene }); }
            }
            // The ending: offered on the platform.
            if (o?.kind === "choice") {
                if (!atPlatform(p, fy)) choiceOpen = false;
                else if (!choiceOpen) offerEnding(o);
            }
        }
        if (playing && story.started) storyUI.setTracker(story, gameHour(), storyStatus);
        else storyUI.hideTracker();
    }
    window.addEventListener("keydown", (e) => { if (hud.phase === "explore" && e.key.toLowerCase() === "v" && !e.repeat) echoHeld = true; });
    window.addEventListener("keyup", (e) => { if (e.key.toLowerCase() === "v") echoHeld = false; });
    window.addEventListener("blur", () => { echoHeld = false; });
    hud.applySettings();
    // Native Escape exits pointer lock without a keydown in several browsers.
    controls.plc.addEventListener("lookexit", () => {
        if (hud.phase === "explore" && !ride && !controls.riding) hud.setPhase("pause");
    });
    controls.setEnabled(hud.phase === "explore");
    world.setLedMessage(activeSet.name, "DOORS OPEN");
    world.setNightPhase(clock.phase);
    world.city?.setRivoli?.(bill.gazette.headline);
    wear(getLook(progress.look));
    world.setShopState(commerce);
    hud.run.commerce = commerce;
    hud.run.style = commerce.style;

    if (navigator.xr && navigator.xr.isSessionSupported) {
        navigator.xr.isSessionSupported("immersive-vr").then((ok) => {
            if (!ok) return;
            world.enableXR();
            const vr = VRButton.createButton(world.renderer);
            vr.classList.add("vr-native");
            document.getElementById("vr-slot").appendChild(vr);
        }).catch(() => {});
    }

    bindMobile(controls, hud);

    function applyNeighborhood(result,markRoute=false){
        if(result.ok){commerce=result.state;persistCommerce();audio.playShopSound();}
        if(markRoute&&result.ok){const id=commerce.neighborhood.active?ROUTE_STOPS[commerce.neighborhood.active.stop]:'bakery';destination=DESTINATIONS.find(d=>d.id===id);}
        neighborhoodUI.refresh(commerce,result.message);return result;
    }
    function openNeighborhood(id){
        if(!atWork(id))return;
        shopUI.close();activityUI.close();lifeUI.close();stopPreview();
        neighborhoodVenue=id;const visit=visitNeighborhood(commerce,id);commerce=visit.state;persistCommerce();
        hud.run.talkNpc=null;hud.setPhase('activity');neighborhoodUI.open(id,commerce);neighborhoodUI.refresh(commerce,visit.message);
        audio.playShopSound();
    }
    function atWork(id){return hud.run.entered&&!!id&&getZone(world.camera.position.x,world.camera.position.z,controls.floorY)===id;}
    function applyLife(result){
        if(result.ok){commerce={...commerce,life:result.state};persistCommerce();audio.playShopSound();}
        return result;
    }
    function openLife(page='wallet',context={}){
        neighborhoodUI?.close();shopUI?.close();activityUI?.close();stopPreview();hud.run.talkNpc=null;hud.setPhase('activity');
        const zone=getZone(world.camera.position.x,world.camera.position.z,controls.floorY);
        lifeUI.open(commerce.life,page,{job:hud.run.entered&&JOBS.some(j=>j.id===zone)?zone:undefined,...context});
    }
    function resumeStreet(){hud.setPhase(hud.run.entered?"explore":"boot");if(hud.run.entered&&!isTouch())controls?.lock();}

    // --- the city map (M), the corner minimap and subway rides between the five stops
    const stationCandidates = SUBWAY_STATIONS.map((s) => {
        const b = boardingPoint(s);
        return { type: "prop", x: b.x, z: b.z, y: b.y || 0, aimY: s.board ? 1.55 : 1.0, reach: s.board ? 2.6 : 3.2,
            prompt: s.board ? "[E] ROUTE MAP · CHOOSE A STOP" : s.el ? "[E] UP TO THE EL · CHOOSE A STOP" : "[E] DOWN TO THE TRAINS · CHOOSE A STOP", action: `subway:${s.id}` };
    });
    let subwayRide = null, mapObjective = null, mapObjectiveAt = -1;
    const navigate = createNavigator();
    let drivingRoute = null;
    const mapUI = createMapUI({
        onWaypoint: (place) => { destination = { ...place, id: `map-${place.id}` }; hud.toast(`Marked: ${place.name}`, "#f2a541"); mapUI.close(); resumeStreet(); },
        onTravel: (id) => rideSubway(id),
        onClose: () => resumeStreet(),
    });
    function activeRoute() { return dispatch.target || taxiRoute || destination; }
    function mapState() {
        const p = driving.active ? driving.car.position : world.camera.position;
        world.camera.getWorldDirection(_dir);
        const now = performance.now();
        if (now - mapObjectiveAt > 250) { mapObjectiveAt = now; mapObjective = storyActive() && story.started && !story.ending ? objectiveTarget(story, storyNpcs()) : null; }
        const routeLock = run ? "Finish the race to mark a route."
            : taxi.on ? "Turn off the taxi light to mark a route."
            : dispatch.active ? "Put your call on hold in Midnight Dispatch to mark a route." : "";
        return { player: { x: p.x, z: p.z, dx: _dir.x, dz: _dir.z }, destination: activeRoute(), routeLock, roads: driving.active ? drivingRoute?.points : null, objective: mapObjective, pins: happenPins.length ? [...gamePins, ...happenPins] : gamePins };
    }
    function openMap(mode = "map", from = null) {
        if (subwayRide || (mode === "travel" && driving.active)) return;
        neighborhoodUI?.close(); lifeUI?.close(); activityUI?.close(); shopUI?.close(); stopPreview();
        hud.run.talkNpc = null; hud.setPhase("activity");
        mapObjectiveAt = -1;
        mapUI.open(mode, from, mapState());
    }
    /** Board, ride (a moment on the departure board), and step out at the far stop. */
    function rideSubway(id) {
        const st = SUBWAY_STATIONS.find((s) => s.id === id);
        if (!st || subwayRide) return;
        goal("underground");
        mapUI.close();
        hud.setPhase("activity");
        const card = document.getElementById("rideCard");
        document.getElementById("rideKicker").textContent = st.el ? "THIRD AVENUE EL · NEXT STOP" : `${st.line} · NEXT STOP`;
        document.getElementById("rideName").textContent = st.name;
        card.classList.remove("hidden", "leaving");
        audio.playShopSound("ticket");
        subwayRide = setTimeout(() => {
            const a = st.arrive;
            controls.sit({ x: a.x, z: a.z, y: a.y || 0, eye: 1.7, lookX: a.lookX, lookZ: a.lookZ });
            controls.stand();
            card.classList.add("leaving");
            subwayRide = setTimeout(() => {
                card.classList.add("hidden");
                card.classList.remove("leaving");
                subwayRide = null;
                resumeStreet();
                hud.toast(`${st.name.toUpperCase()} · MIND THE GAP`, "#9fd0c0");
            }, 520);
        }, 1500);
    }
    window.addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "m" && !e.repeat && hud.phase === "explore") { e.preventDefault(); openMap("map"); } });

    // --- the car radio: on as you get in (the station you left it on), R turns the dial, off as you get out
    const RADIO_KEY = "vibe.radio";
    const dial = () => audio.stations.filter(id => id !== "wblm" || commerce.starlight.song);
    let station = "swing", wasDriving = false;
    try { station = dial().includes(localStorage.getItem(RADIO_KEY)) ? localStorage.getItem(RADIO_KEY) : "swing"; } catch { /* storage blocked */ }
    function radioFrame() {
        if (driving.active === wasDriving) return;
        wasDriving = driving.active;
        audio.setRadio(driving.active ? station : null);
        if (driving.active) heardStation(station);
    }
    window.addEventListener("keydown", (e) => {
        if (e.key.toLowerCase() !== "r" || e.repeat || hud.phase !== "explore" || !driving.active) return;
        e.preventDefault();
        switchRadio();
    });
    function switchRadio() {
        if (!driving.active || hud.phase !== "explore") return;
        const list = dial();
        station = list[(list.indexOf(station) + 1) % list.length];
        heardStation(station);
        try { localStorage.setItem(RADIO_KEY, station); } catch { /* storage blocked */ }
        audio.setRadio(station);
        hud.toast(audio.stationName(station), "#f2a541");
    }

    // --- taxi fares: T in any Checker switches the roof light on, and fares hail from the kerb
    let taxi = createTaxi(), taxiRoute = null;
    const trafficSound = createTrafficSound(), soundCars = [];
    const stepper = createStepper(), hornClock = {}, lastFoot = new Vector3();
    let lastStreetSound = null, honksHeard = 0, stepsHeard = 0, thunderHeard = 0;
    // Six fares, built once and taken in turn: one waits at the kerb with an arm up while another rides in the
    // back of your cab, then stands at the kerb where you left them for a moment before going on their way.
    const fares = Array.from({ length: 6 }, (_, i) => {
        const fig = randomPedestrian(0.13 + i * 0.17, { anim: "idle", umbrella: i % 3 === 1 });
        fig.visible = false;
        fig.userData.sitHips = 0.5;
        world.scene.add(fig);
        return fig;
    });
    let nextFare = 0, waiting = null, rider = null;
    const alighted = new Map(); // figure → {t, dx, dz}: a moment at the kerb, then a walk along the pavement
    const inCab = () => driving.active && driving.car?.userData.kind === "checker";
    const free = () => { for (let i = 0; i < fares.length; i++) { const f = fares[(nextFare + i) % fares.length]; if (f !== rider && !alighted.has(f)) { nextFare = (fares.indexOf(f) + 1) % fares.length; return f; } } return fares[0]; };
    /** Out at (x, z): a moment facing (faceX, faceZ), then off along the pavement (dx, dz) until out of sight. */
    function stepOut(fig, x, z, faceX, faceZ, dx, dz) {
        world.scene.attach(fig);
        fig.position.set(x, 0, z);
        fig.rotation.set(0, Math.atan2(faceX - x, faceZ - z), 0);
        fig.userData.seated = false;
        if (fig.userData.umbrella) fig.userData.umbrella.visible = world.weather.state.umbrellasOpen;
        alighted.set(fig, { t: 0, dx, dz });
    }
    const solidAt = (x, z) => world.colliders.boxes.some((b) => b.minY < 1.7 && b.maxY > 0.3 && x > b.minX - 0.35 && x < b.maxX + 0.35 && z > b.minZ - 0.35 && z < b.maxZ + 0.35);
    function faresFrame(dt, t) {
        if (waiting?.visible) animateHuman(waiting, t, { mode: "hail" });
        if (rider) animateHuman(rider, t, { mode: "sit" });
        const cam = world.camera.position;
        for (const [fig, a] of alighted) {
            a.t += dt;
            if (a.t > 1.4) {
                // Walk on, and leave once out of sight (behind you or far off), or after a minute regardless.
                const nx = fig.position.x + a.dx * 1.3 * dt, nz = fig.position.z + a.dz * 1.3 * dt;
                if (!solidAt(nx, nz)) fig.position.set(nx, 0, nz);
                fig.rotation.y = Math.atan2(a.dx, a.dz);
                world.camera.getWorldDirection(_dir);
                const ox = fig.position.x - cam.x, oz = fig.position.z - cam.z, far = Math.hypot(ox, oz) > 35, behind = ox * _dir.x + oz * _dir.z < 0;
                if (far || behind || a.t > 60) { alighted.delete(fig); fig.visible = false; continue; }
            }
            animateHuman(fig, t, { mode: a.t > 1.4 ? "walk" : "idle" });
        }
    }
    function taxiEvents(events) {
        for (const ev of events) {
            if (ev.type === "hail") {
                waiting = free();
                waiting.position.set(ev.pickup.x, 0, ev.pickup.z);
                waiting.rotation.set(0, Math.atan2(ev.pickup.cabX - ev.pickup.x, ev.pickup.cabZ - ev.pickup.z), 0);
                waiting.visible = true;
            } else if (ev.type === "board") {
                // Into the back seat, kerb side, behind where the cabbie would sit.
                rider = waiting;
                waiting = null;
                // In the back, kerb side (the model's own rear-passenger place; the driver sits at -z).
                const car = driving.car, seat = car.userData.spec?.passengerSeat;
                car.add(rider);
                rider.userData.seated = true;
                rider.position.set(seat ? seat.x + 0.05 : -0.85, 0.02, 0.4);
                rider.rotation.set(0, Math.PI / 2, 0);
                if (rider.userData.umbrella) rider.userData.umbrella.visible = false;
                audio.playShopSound("ticket");
                hud.toast(`"${ev.line}"`, "#f5c518");
            } else if (ev.type === "drop") {
                if (rider) {
                    // Across the road is cab → kerb; they walk off along the pavement, either way.
                    const k = ev.dest.kerb, ax = k.x - k.cabX, az = k.z - k.cabZ, n = Math.hypot(ax, az) || 1, way = Math.random() < 0.5 ? 1 : -1;
                    stepOut(rider, k.x, k.z, k.x + ax, k.z + az, (-az / n) * way, (ax / n) * way);
                    rider = null;
                }
                commerce.life = credit(commerce.life, ev.pay, `Taxi fare · ${ev.dest.name}`);
                persistCommerce();
                showWallet();
                audio.playShopSound("bell");
                hud.toast(`+$${ev.pay} · fare to ${ev.dest.name} · tonight ${taxi.fares} ${taxi.fares === 1 ? "fare" : "fares"}, $${taxi.earned}`, "#bdd3b2");
                commerce = { ...commerce, games: bump(commerce.games, "fares") };
                persistCommerce();
                goal("first-fare");
                if (commerce.games.stats.fares >= 10) goal("night-shift");
            } else if (ev.type === "gave-up") {
                if (waiting) waiting.visible = false;
                waiting = null;
                hud.toast("Your fare gave up and caught another cab.", "#e0b25a");
            } else if (ev.type === "off") {
                if (waiting) waiting.visible = false;
                waiting = null;
                if (rider) {
                    // Climbing out of a stopped cab: on whichever side is clear and further from you. Out of a
                    // moving one they're simply gone at the next corner.
                    const car = rider.parent, cam = world.camera.position;
                    const spots = [1, -1].map((s) => new Vector3(0, 0, 1.7 * s).applyQuaternion(car.quaternion).add(car.position))
                        .filter((v) => !solidAt(v.x, v.z)).sort((a, b) => b.distanceTo(cam) - a.distanceTo(cam));
                    const fwd = new Vector3(1, 0, 0).applyQuaternion(car.quaternion);
                    if (Math.abs(driving.speed) < 2 && spots.length) stepOut(rider, spots[0].x, spots[0].z, spots[0].x * 2 - car.position.x, spots[0].z * 2 - car.position.z, fwd.x, fwd.z);
                    else { world.scene.attach(rider); rider.visible = false; }
                    rider = null;
                }
                taxiRoute = null;
                if (ev.hadPassenger) hud.toast("Your fare climbs out, unpaid.", "#e0b25a");
            }
        }
    }
    window.addEventListener("keydown", (e) => {
        if (e.key.toLowerCase() !== "t" || e.repeat || hud.phase !== "explore" || !inCab()) return;
        e.preventDefault();
        switchTaxi();
    });
    function switchTaxi() {
        if (!inCab() || run || hud.phase !== "explore") return;
        const r = toggleTaxi(taxi, driving.car.position);
        taxi = r.state;
        taxiEvents(r.events);
        hud.toast(taxi.on ? "ROOF LIGHT ON · FARES ARE HAILING" : "ROOF LIGHT OFF", "#f5c518");
    }
    function taxiFrame(dt, t) {
        if (taxi.on && !inCab()) { const r = toggleTaxi(taxi, world.camera.position); taxi = r.state; taxiEvents(r.events); }
        if (!taxi.on) return "";
        const r = stepTaxi(taxi, { pos: driving.car.position, speed: Math.abs(driving.speed), dt });
        taxi = r.state;
        taxiEvents(r.events);
        const said = rideChatter(taxi, { pos: driving.car.position, dt });
        if (said) hud.toast(`"${said}"`, "#f5c518");
        const pos = driving.car.position;
        const kerb = taxi.fare?.dest?.kerb || taxi.fare?.pickup;
        world.camera.getWorldDirection(_dir);
        drivingRoute = navigate(pos, _dir, kerb);
        taxiRoute = taxiTarget(taxi, pos, drivingRoute?.metres);
        return taxiRoute?.hud || "";
    }

    // --- the night's games: Midnight Runs (street races), Floor Fever (the dance floor) and the Lost 45s
    const gamesUI = createGamesUI();
    const runsWorld = buildRunsWorld(world.scene);
    const recordsWorld = buildLost45s(world.scene);
    recordsWorld.setFound(commerce.games.records);
    const MEDAL_NAME = ["NO MEDAL", "BRONZE", "SILVER", "GOLD"], MEDAL_COLOR = ["#8d8676", "#c98a52", "#cfd3d6", "#f2c14a"];
    const pay = (amount, why) => { if (amount > 0) commerce.life = credit(commerce.life, amount, why); };
    let run = null, fever = null, recordCall = 4, gamePins = [], routeBeforeRun = null, happenPins = [];
    /** After anything in commerce.games changes: the map's pins and the pause screen's line. */
    function showGames() {
        const g = commerce.games;
        gamePins = [
            ...COURSES.map((c) => ({ kind: "flag", x: c.start.x, z: c.start.z, name: c.name })),
            ...RECORDS.map((r) => (g.records.includes(r.id) ? { kind: "record", x: r.x, z: r.z, name: r.title } : { kind: "zone", ...searchZone(r) })),
        ];
        const medals = COURSES.map((c) => `${c.name} ${g.runs[c.id] ? `${raceClock(g.runs[c.id].best)} ${MEDAL_NAME[g.runs[c.id].medal].toLowerCase()}` : "—"}`).join("  ·  ");
        document.getElementById("ledgerCount").textContent = g.ledger.length + " / " + GOALS.length;
        const line = document.getElementById("pauseGames");
        if (line) line.textContent = `RUNS: ${medals}.  FLOOR FEVER: ${g.fever.grade ? `grade ${g.fever.grade}, ${g.fever.best.toLocaleString("en-US")} points` : "—"}.  LOST 45s: ${g.records.length} of ${RECORDS.length}.  LEDGER: ${g.ledger.length} of ${GOALS.length}.  HAPPENINGS: ${g.stats.happenings}.`;
    }
    showGames();

    // Midnight Runs: stop at a flag in any car and press E.
    const flagNear = () => (driving.active && !run ? COURSES.find((c) => nearStart(c, driving.car.position, driving.speed)) || null : null);
    function startRun(course) {
        if (chase) { hud.toast("SHAKE MULDOON FIRST", "#ff8a7a"); return; }
        if (taxi.on) {
            if (taxi.stage === "ride") { hud.toast("DROP YOUR FARE FIRST", "#e0b25a"); return; }
            const r = toggleTaxi(taxi, driving.car.position);
            taxi = r.state;
            taxiEvents(r.events);
        }
        run = createRun(course, commerce.games.runs[course.id] || null);
        routeBeforeRun = destination?.id === "run-gate" ? null : destination; // the gates borrow the wayfinder
        driving.setHeld(true);
        gamesUI.closeCard();
        gamesUI.runStart(course);
        gamesUI.count(3);
        audio.chime([440], { dur: 0.22, level: 0.09, type: "triangle" });
    }
    function endRun(message) {
        run = null;
        heatCool = Math.max(heatCool, 10); // the run's off the books right up to the line and a little past it
        driving.setHeld(false);
        gamesUI.runEnd();
        if (destination?.id === "run-gate") destination = routeBeforeRun;
        routeBeforeRun = null;
        if (message) hud.toast(message, "#e0b25a");
    }
    function finishRun(course, ev) {
        const before = run.best, res = recordRun(commerce.games, course.id, { time: ev.time, splits: run.splits, ghost: run.ghost });
        commerce = { ...commerce, games: res.games };
        pay(res.reward, `Midnight Run · ${course.name}`);
        persistCommerce();
        showGames();
        const m = medalTimes(course), next = ev.medal === 2 ? m.gold : ev.medal === 1 ? m.silver : m.bronze;
        gamesUI.card({
            kicker: `MIDNIGHT RUN  ·  ${course.name.toUpperCase()}`, title: raceClock(ev.time), color: MEDAL_COLOR[ev.medal], ms: 9000,
            lines: [
                { text: `${MEDAL_NAME[ev.medal]}  ·  ${res.best ? (before ? `NEW BEST, ${(before.best - ev.time).toFixed(2)} FASTER` : "YOUR FIRST TIME ON THE BOARD") : `YOUR BEST IS ${raceClock(res.games.runs[course.id].best)}`}`, cls: "strong" },
                res.reward ? `+$${res.reward} for the medal` : null,
                ev.medal < 3 ? `${MEDAL_NAME[ev.medal + 1][0]}${MEDAL_NAME[ev.medal + 1].slice(1).toLowerCase()} is ${raceClock(next)}` : null,
                { text: "Back to the flag to go again. Your best run rides with you as a ghost.", cls: "foot" },
            ],
        });
        if (ev.medal >= 1) goal("podium");
        if (COURSES.every((c) => commerce.games.runs[c.id]?.medal === 3)) goal("gold-standard");
        audio.chime(ev.medal === 3 ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : ev.medal === 2 ? [523.25, 659.25, 783.99, 1046.5] : ev.medal === 1 ? [523.25, 659.25, 783.99] : [392, 329.63], { gap: 0.1, dur: 0.7, level: 0.09 });
        endRun();
    }
    function runFrame(dt) {
        if (!run) return;
        if (!driving.active) { endRun("RUN ABANDONED"); return; }
        const course = courseById(run.course), car = driving.car;
        const r = stepRun(run, { pos: { x: car.position.x, z: car.position.z, yaw: car.rotation.y }, dt });
        run = r.state;
        for (const ev of r.events) {
            if (ev.type === "tick") { gamesUI.count(ev.n); audio.chime([440], { dur: 0.22, level: 0.09, type: "triangle" }); }
            else if (ev.type === "go") { driving.setHeld(false); gamesUI.count("GO"); audio.chime([880], { dur: 0.5, level: 0.1, type: "triangle" }); }
            else if (ev.type === "gate") { gamesUI.gateDelta(ev.delta); if (ev.index < course.gates.length - 1) audio.chime([987.77, 1318.5], { gap: 0.06, dur: 0.3, level: 0.05 }); }
            else if (ev.type === "finish") { finishRun(course, ev); return; }
        }
        gamesUI.runClock(run.t, run.next, course.gates.length);
        const [gx, gz] = course.gates[run.next];
        destination = { id: "run-gate", name: run.next === course.gates.length - 1 ? "FINISH" : `GATE ${run.next + 1}`, x: gx, z: gz, y: 0 };
        if (run.t > 600) endRun("RUN TIMED OUT");
    }

    // Floor Fever: G on the dance floor. The arrows (or A S W D) are the four lanes; your feet stay put.
    const LANE_KEYS = { arrowleft: 0, a: 0, arrowdown: 1, s: 1, arrowup: 2, w: 2, arrowright: 3, d: 3 };
    const GRADE_COLOR = { S: "#f2c14a", A: "#a6d99c", B: "#5fd6e8", C: "#cfd3d6", D: "#8d8676" };
    const onTheFloor = () => !driving.active && !ride && !controls.sitting && onDanceFloor(world.camera.position.x, world.camera.position.z, controls.floorY);
    const feverUI = createFeverUI({ onLane: (lane) => feverTap(lane) });
    function startFever() {
        if (fever || hud.phase !== "explore" || !onTheFloor()) return;
        if (chase) { hud.toast("SHAKE MULDOON FIRST", "#ff8a7a"); return; }
        // On the club's own beat when the house groove is playing; otherwise the game keeps time itself.
        const bc = audio.beatClock(), beatLen = bc ? bc.beatLen : 60 / (audio.bpm || 120);
        const now = bc ? () => audio.context.currentTime - bc.latency : () => performance.now() / 1000;
        const t0 = bc ? bc.nextBar : now() + beatLen;
        const notes = Fever.schedule(Fever.makeChart((dayHash(today) + commerce.games.fever.rounds * 7919) >>> 0), { t0, beatLen, swing: bc ? bc.swing : 0.54 });
        fever = { round: Fever.createRound(notes), now, t0, beatLen, first: notes[0].time, last: notes[notes.length - 1].time };
        controls.setFrozen(true);
        gamesUI.closeCard();
        feverUI.show();
    }
    function stopFever(message) {
        fever = null;
        controls.setFrozen(false);
        feverUI.hide();
        if (message) hud.toast(message, "#e0b25a");
    }
    function feverTap(lane) {
        if (!fever) return;
        const now = fever.now(), h = Fever.hit(fever.round, lane, now);
        feverUI.tap(lane, h.result, now);
        if (!h.result) return;
        fever.round = h.state;
        audio.feverHit(h.result);
        world.pulseKick();
        energy = Math.min(100, energy + 1.2);
        if (fever.round.combo % 25 === 0) { audio.cheer(); world.flashFloor(); }
    }
    function finishFever() {
        const round = fever.round, g = Fever.grade(round), res = recordFever(commerce.games, { score: round.score, grade: g });
        commerce = { ...commerce, games: res.games };
        pay(res.reward, `Floor Fever · grade ${g}`);
        persistCommerce();
        showGames();
        stopFever();
        gamesUI.card({
            kicker: "FLOOR FEVER", title: `GRADE ${g}`, color: GRADE_COLOR[g], ms: 9000,
            lines: [
                { text: `${Math.round(round.score).toLocaleString("en-US")} POINTS${res.best ? "  ·  NEW BEST" : ""}`, cls: "strong" },
                `${round.counts.perfect} perfect · ${round.counts.great} great · ${round.counts.good} good · ${round.counts.miss} missed`,
                `Longest combo ${round.maxCombo}`,
                res.reward ? `+$${res.reward} from the house` : null,
                { text: "G to go again", cls: "foot" },
            ],
        });
        audio.chime(g === "S" ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : g === "A" ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99], { gap: 0.1, dur: 0.7, level: 0.09 });
        if (g === "S" || g === "A") { audio.cheer(); world.flashFloor(); }
        goal("floor-fever");
        if (g === "S") goal("sensational");
    }
    function feverFrame() {
        if (!fever) return;
        if (hud.phase !== "explore" || !onTheFloor()) { stopFever("FLOOR FEVER STOPPED"); return; }
        const now = fever.now(), sw = Fever.sweep(fever.round, now);
        if (sw.missed) { fever.round = sw.state; feverUI.miss(now); }
        feverUI.draw({ now, round: fever.round, t0: fever.t0, beatLen: fever.beatLen, first: fever.first, last: fever.last, reduced: hud.reducedFx });
        if (Fever.finished(fever.round) && now > fever.last + 0.9) finishFever();
    }
    window.addEventListener("keydown", (e) => {
        const k = e.key.toLowerCase();
        if (fever) {
            if (k in LANE_KEYS) { e.preventDefault(); if (!e.repeat) feverTap(LANE_KEYS[k]); }
            return;
        }
        if (k === "g" && !e.repeat && hud.phase === "explore" && onTheFloor()) { e.preventDefault(); startFever(); }
    });
    const feverButton = document.getElementById("mobileFever");
    feverButton?.addEventListener("click", startFever);

    // The Lost 45s: walk (or drive) over one to pick it up; an unfound one nearby plays a few notes of itself.
    function recordsFrame(dt, t, pos, outdoors, onGround) {
        recordsWorld.update(dt, t);
        if (hud.phase !== "explore") return;
        const rec = onGround ? pickUp(commerce.games.records, pos, { driving: driving.active }) : null;
        if (rec) {
            const res = collectRecord(commerce.games, rec.id), n = res.games.records.length;
            commerce = { ...commerce, games: res.games };
            pay(res.reward, `Lost 45 · ${rec.title}`);
            persistCommerce();
            showGames();
            recordsWorld.setFound(res.games.records);
            gamesUI.card({
                kicker: `LOST 45  ·  ${n} OF ${RECORDS.length}`, title: rec.title, color: "#e9b44c", ms: 8000,
                lines: [
                    { text: rec.artist, cls: "strong" },
                    `Rex pays $${RECORD_PAY} for it${res.complete ? `, and $${COLLECTION_PAY} more for the full set` : ""}`,
                    res.complete ? "That's all ten. Rex is speechless." : { text: `${RECORDS.length - n} still out there. The map (M) circles where to look.`, cls: "foot" },
                ],
            });
            audio.chime([523.25, 659.25, 783.99, 1046.5], { gap: 0.09, dur: 0.8, level: 0.09 });
            goal("crate-digger");
            if (res.complete) goal("whole-set");
            return;
        }
        recordCall -= dt;
        if (recordCall > 0) return;
        recordCall = 5 + Math.random() * 3;
        const near = outdoors ? within(commerce.games.records, pos) : null;
        if (!near) return;
        const i = RECORDS.indexOf(near), scale = [523.25, 587.33, 659.25, 783.99, 880];
        audio.chime([scale[i % 5], scale[(i * 2 + 2) % 5], scale[(i * 3 + 4) % 5]], { gap: 0.17, dur: 0.6, level: 0.06, at: near });
    }

    // The Night Ledger: sixteen goals (ledger.js), each ticked once for $10.
    function goal(id) {
        if (commerce.games.ledger.includes(id)) return;
        const r = tickGoal(commerce.games, id);
        if (!r.fresh) return;
        commerce = { ...commerce, games: r.games };
        pay(r.reward, `Night Ledger · ${r.goal.name}`);
        persistCommerce();
        showGames();
        gamesUI.stamp({ name: r.goal.name, reward: r.reward, complete: r.complete });
        audio.chime([659.25, 987.77], { gap: 0.08, dur: 0.5, level: 0.06 });
    }
    const heard = new Set();
    function heardStation(id) { heard.add(id); if (heard.size >= 3) goal("dial-twister"); }
    let stormSec = 0, skidSec = 0, owlSec = null, owlNight = false, caughtUp = false;
    /** Goals a save from before the ledger had already earned (records found, medals won, a Fever grade). */
    function catchUpLedger() {
        const g = commerce.games;
        if (g.records.length) goal("crate-digger");
        if (g.records.length >= RECORDS.length) goal("whole-set");
        if (COURSES.some((c) => g.runs[c.id]?.medal >= 1)) goal("podium");
        if (COURSES.every((c) => g.runs[c.id]?.medal === 3)) goal("gold-standard");
        if (g.fever.rounds > 0) goal("floor-fever");
        if (g.fever.grade === "S") goal("sensational");
    }
    function ledgerFrame(dt) {
        if (hud.phase !== "explore" || !hud.run.entered) return;
        if (!caughtUp) { caughtUp = true; catchUpLedger(); }
        const done = commerce.games.ledger;
        if (driving.active && world.weather.state.rain > 0.8 && (stormSec += dt) >= 30) goal("storm-chaser");
        if (driving.active && driving.skid > 0.5 && (skidSec += dt) >= 5) goal("burn-rubber");
        if (!done.includes("night-owl")) {
            // Stay out until dawn: the night has to run out on its own. WAIT UNTIL MORNING (or sleeping) doesn't count.
            const sec = clock.seconds, dawn = daylightAt(sec).label === "DAWN";
            if (owlSec !== null && sec - owlSec > 600) owlNight = false;
            else if (!dawn) owlNight = true;
            else if (owlNight) goal("night-owl");
            owlSec = sec;
        }
        if (commerce.life.wallet >= 500) goal("high-roller");
    }
    document.getElementById("pauseLedgerBtn")?.addEventListener("click", () => gamesUI.openLedger(GOALS, commerce.games.ledger));
    /** Esc with the ledger open closes just the ledger (the HUD asks before leaving the pause screen). */
    function closeLedger() {
        try { if (!gamesUI.ledgerOpen) return false; } catch { return false; } // not built yet
        gamesUI.closeLedger();
        return true;
    }

    // Heat: speed past a patrol car, or crash near one, and Muldoon comes after you (heat.js).
    const cruiser = buildCruiser(world.scene, world.colliders);
    let chase = null, heatCool = 0;
    function startChase(why) {
        const car = driving.car, h = new Vector3(1, 0, 0).applyQuaternion(car.quaternion);
        chase = createChase({ x: car.position.x, z: car.position.z }, { x: h.x, z: h.z }, why);
        gamesUI.heatStart(why);
        hud.toast(why === "crash" ? "A PATROL CAR SAW THAT CRASH  ·  LOSE HIM OR PULL OVER" : "SPEEDING PAST A PATROL CAR  ·  LOSE HIM OR PULL OVER", "#ff8a7a");
    }
    function endChase(how) {
        chase = null;
        heatCool = 30;
        gamesUI.heatEnd();
        audio.siren(null);
        if (how === "caught") {
            const fine = Math.min(FINE, commerce.life.wallet);
            if (fine > 0) { const r = spend(commerce.life, fine, "Ticket · Officer Muldoon"); if (r.ok) commerce.life = r.state; }
            commerce = { ...commerce, games: bump(commerce.games, "tickets") };
            persistCommerce();
            gamesUI.card({ kicker: "PULLED OVER", title: "OFFICER MULDOON", color: "#e2483a", ms: 8000, lines: [
                { text: "“License, registration, and an explanation I haven't heard before.”", cls: "strong" },
                fine ? `A ticket for $${fine}` : "Your wallet's empty, so he lets you off with a warning.",
                { text: "Patrol cars sit outside the club and on 45th Street. Take it easy past them.", cls: "foot" },
            ] });
            audio.chime([392, 329.63, 261.63], { gap: 0.16, dur: 0.6, level: 0.07, type: "triangle" });
            goal("red-handed");
        } else {
            commerce = { ...commerce, games: bump(commerce.games, "chasesLost") };
            persistCommerce();
            gamesUI.card({ kicker: how === "gaveup" ? "HE GAVE UP" : "CLEAN GETAWAY", title: "YOU LOST HIM", color: "#a6d99c", ms: 6000, lines: [
                how === "gaveup" ? "Muldoon's gone back to his coffee." : "The siren fades somewhere behind you.",
            ] });
            audio.chime([523.25, 659.25, 783.99], { gap: 0.1, dur: 0.6, level: 0.07 });
            goal("shake-a-tail");
        }
    }
    const traps = [];
    function heatFrame(dt, t, impact = 0) {
        heatCool -= dt;
        if (!chase && heatCool <= 0 && driving.active && hud.phase === "explore") {
            traps.length = 0;
            for (const p of driving.patrols) if (p !== driving.car && p.visible) traps.push(p.position);
            const c = driving.car.position, hit = drawsHeat({ x: c.x, z: c.z, speed: driving.speed, crash: impact, racing: !!run, traps });
            if (hit) startChase(hit.why);
        }
        if (chase && hud.phase === "explore") {
            const pos = driving.active ? driving.car.position : world.camera.position;
            const r = stepChase(chase, { player: { x: pos.x, z: pos.z, v: driving.active ? driving.speed : 0 }, dt });
            chase = r.state;
            const ev = r.events[0];
            if (ev) endChase(ev.type === "caught" ? "caught" : ev.gaveUp ? "gaveup" : "lost");
            else {
                gamesUI.heatUpdate(Math.hypot(pos.x - chase.cop.x, pos.z - chase.cop.z), chase.far / LOSE_TIME, LOSE_RANGE);
                audio.siren(chase.cop);
            }
        } else audio.siren(null); // no chase, or one frozen behind a menu or a subway ride: quiet
        cruiser.update(dt, t, chase, { reduced: hud.reducedFx });
    }

    // Street happenings (happenings.js): a lost dog, the Gazette's scoop, Sid's rush crate. One at a time.
    let happen = createHappenings(dayHash(today)), routeBeforeJob = null, barkIn = 1.5, finder = null, finderIn = 0;
    const happenWorld = buildHappeningsWorld(world.scene, world.colliders), _hd = new Vector3();
    const dispatch = createDispatch({
        world, hud, audio, controls, driving, resumeStreet, seed: dayHash(today),
        busy: () => !!(run || fever || chase || taxi.on || ride || cutsceneT >= 0),
        read: () => commerce.games.dispatch,
        save(record, reward) {
            commerce.games = { ...commerce.games, dispatch: record };
            pay(reward, "Midnight Dispatch");
            persistCommerce();
        },
    });
    const pierUI = createPierUI({
        hud,world,controls,audio,resume:resumeStreet, touch:isTouch(),read:()=>commerce.pier,
        save(state){commerce.pier=state;persistCommerce();},
        locked:()=>driving.active || ride ? "Leave the vehicle to enter Comet Pier." :
            controls.airborne ? "Land before travelling." : mapState().routeLock
    });
    const towerUI = createTowerUI({
        hud, world, audio, controls, pass: () => commerce.starlight, resume: resumeStreet, touch: isTouch(),
        save(action) {
            const result = updatePass(commerce.starlight, action);
            commerce.starlight = result.pass;
            if (result.pay) pay(result.pay, "Starlight Pass");
            persistCommerce();
            return result.pay;
        },
    });
    function openElevator() {
        const locked = driving.active || ride ? "Leave your vehicle to visit the Plaza." :
            controls.airborne ? "Land first to ride the elevator." : mapState().routeLock;
        towerUI.directory(locked);
    }
    document.getElementById("pauseTowerBtn").onclick = openElevator;
    document.getElementById("towerLift").onclick = openElevator;
    window.addEventListener("keydown", e => {
        if (hud.phase !== "explore" || controls.floorY < 15 || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.key.toLowerCase() === "b") {
            e.preventDefault();
            openElevator();
        }
    });
    let salonFromPause = false;
    function leaveSalon() {
        if (salonFromPause) hud.setPhase("pause");
        else resumeStreet();
    }
    function endAssignment() {
        commerce.exhibition = { ...commerce.exhibition, active: false };
        if (destination?.id?.startsWith("salon-")) destination = null;
        persistCommerce();
        routeStory();
    }
    const salon = createExhibitionUI({
        close: leaveSalon,
        route(subject) {
            if (subject !== null) {
                commerce.exhibition = { ...commerce.exhibition, active: true };
                commerce.expansion = { ...commerce.expansion, camera: true };
                persistCommerce();
            }
            destination = exhibitionRoute(commerce.exhibition,subject);
            resumeStreet();
            hud.toast(subject === null ? "Belmont Plaza · Enter under the red canopy." :
                "Camera ready · " + destination.name, "#ffdc94");
        },
        pause() {
            endAssignment();
            resumeStreet();
            hud.toast("Assignment paused. Your prints stay at the Plaza.");
        },
        claim() {
            const {show, pay: fee} = openShow(commerce.exhibition);
            commerce.exhibition = show;
            pay(fee, "Belmont Photo Salon");
            endAssignment();
            resumeStreet();
            if (fee) {
                audio.playShopSound("ticket");
                hud.toast("Opening night · +$" + fee + " · Your photographs are on view in both galleries.", "#ffdc94");
            }
        },
    });
    function visitSalon(atDesk) {
        salonFromPause = hud.phase === "pause";
        const {routeLock} = mapState();
        hud.setPhase("activity");
        salon.open(commerce.exhibition,atDesk,routeLock);
    }
    document.getElementById("pauseSalonBtn").onclick = () => visitSalon(false);
    document.getElementById("pauseDispatchBtn").onclick = () => dispatch.openDispatch();
    document.getElementById("pauseMapBtn").onclick = () => openMap();
    document.getElementById("pauseStoryBtn").onclick = () => {
        if (dispatch.active) { hud.toast("Put your call on hold in Midnight Dispatch first."); return; }
        if (run || taxi.on) { hud.toast("Finish your drive or turn off the taxi light first."); return; }
        if (story.ending) { hud.toast("The 12:04 is complete. The city is yours."); return; }
        trackingStory = true;
        destination = null;
        resumeStreet();
        if (!story.started) storyEvent({ type: "start" });
        else routeStory();
    };
    function checkpoint() {
        if (!hud.run.entered || restoringProgress || !isCurrent()) return;
        progress = { ...progress, night: { ...progress.night, commerce, elapsed: clock.elapsedReal } };
        saveProgress(progress);
    }
    window.addEventListener("pagehide", event => {
        checkpoint();
        if (!event.persisted) {
            world.renderer.setAnimationLoop(null);
            world.dispose();
        }
    });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) return;
        checkpoint();
        if (hud.phase === "explore") hud.setPhase("pause");
    });
    document.getElementById("pauseTitleBtn").onclick = () => {
        checkpoint();
        const url = new URL(location.href);
        url.searchParams.delete("start");
        location.replace(url);
    };
    const dogCollide = (p, prev) => resolveMovement({ x: p.x, y: 0.5, z: p.z }, { x: prev.x, y: 0.5, z: prev.z }, world.colliders);
    /** Points the wayfinder at the job (or gives the route back when target is null). */
    function jobRoute(target) {
        if (run) {
            // A Midnight Run holds the wayfinder (gate to gate); the job's route waits behind it, in routeBeforeRun.
            if (target) { if (routeBeforeRun?.id !== "job") routeBeforeJob = routeBeforeRun; routeBeforeRun = { id: "job", name: target.name, x: target.x, z: target.z, y: 0 }; }
            else if (routeBeforeRun?.id === "job") { routeBeforeRun = routeBeforeJob; routeBeforeJob = null; }
            return;
        }
        if (!target) { if (destination?.id === "job") destination = routeBeforeJob; routeBeforeJob = null; return; }
        if (destination?.id !== "job") routeBeforeJob = destination;
        destination = { id: "job", name: target.name, x: target.x, z: target.z, y: 0 };
    }
    const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    /** Hands tonight's late edition (if you sold the Gazette a scoop tonight) to the paper at the newsstand. */
    function refreshLateEdition() {
        const le = commerce.games.lateEdition, s = le && le.day === today ? SCOOPS.find((q) => q.id === le.scoop) : null;
        const photo = s && le.photo ? commerce.expansion.photos.find((p) => p.id === le.photo) : null;
        hud.run.lateEdition = s ? { headline: s.title, image: photo?.image || "", caption: `${s.line} Photograph by our own correspondent${le.clock ? `, ${le.clock}` : ""}.` } : null;
    }
    refreshLateEdition();
    function happeningEvent(ev) {
        const job = ev.job, o = job?.kind === "dog" ? ownerOf(job) : null;
        if (ev.type === "offer") {
            audio.chime([1318.5, 1046.5, 1318.5, 1046.5], { gap: 0.07, dur: 0.12, level: 0.05, type: "triangle" });
            if (job.kind === "dog") {
                gamesUI.card({ kicker: "STREET HAPPENING · LOST DOG", title: `${o.dog.toUpperCase()}'S SLIPPED HER LEAD`, color: "#f2a541", ms: 7000, lines: [
                    { text: `${o.owner} is calling for her on ${o.where}.`, cls: "strong" }, "Go and ask her, on foot; the way is marked.",
                ] });
            } else if (job.kind === "scoop") {
                const s = scoopOf(job), lines = [{ text: s.line, cls: "strong" }, "Photograph it before the other papers get there (C). Three minutes."];
                if (!commerce.expansion.camera) { applyExpansion({ state: { ...commerce.expansion, camera: true }, ok: true }); lines.push({ text: "A copy boy brought you a press camera. Press C to take a picture.", cls: "foot" }); }
                gamesUI.card({ kicker: "THE GAZETTE · NIGHT DESK", title: s.title, color: "#f2a541", ms: 7000, lines });
            } else if (job.kind === "tourists") {
                const v = touristsOf(job), l = landmarkOf(job);
                gamesUI.card({ kicker: "STREET HAPPENING · LOST TOURISTS", title: `${v.who.toUpperCase()}, FROM ${v.from.toUpperCase()}`, color: "#f2a541", ms: 7000, lines: [
                    { text: `They're lost on ${v.where} and they want ${l.name}.`, cls: "strong" }, "Go and ask them, on foot, then walk them there. They can't keep up with a sprint.",
                ] });
            } else if (job.kind === "thief") {
                gamesUI.card({ kicker: "STREET HAPPENING", title: "STOP, THIEF!", color: "#ff8a7a", ms: 5000, lines: [
                    { text: "A pickpocket just took a lady's purse. He's running for it.", cls: "strong" }, "Run him down on foot: hold Shift to sprint. He tires before you do.",
                ] });
                audio.chime([1567.98, 1318.51, 1567.98, 1318.51, 1567.98], { gap: 0.05, dur: 0.1, level: 0.06, type: "square" });
            } else {
                const p = rushOf(job);
                gamesUI.card({ kicker: "SID · THE CLUB", title: "A CRATE OF 45s, ON THE DOUBLE", color: "#f2a541", ms: 7000, lines: [
                    { text: `Pick it up at ${p.name}: stop there in any car.`, cls: "strong" }, `Par to the club's back door is ${mmss(p.par)}. Easy on the crate.`,
                ] });
            }
            jobRoute(jobTarget(job));
        } else if (ev.type === "start" && job.kind === "tourists") {
            const v = touristsOf(job), l = landmarkOf(job);
            hud.toast(`${v.who.toUpperCase()} ARE WITH YOU · WALK THEM TO ${l.name.toUpperCase()} · NOT TOO FAST`, "#f2c14a");
            jobRoute(jobTarget(job));
        } else if (job?.kind === "tourists" && (ev.type === "wait" || ev.type === "rejoin" || ev.type === "lag")) {
            const v = touristsOf(job);
            hud.toast(ev.type === "lag" ? `WAIT UP! ${v.who.toUpperCase()} ARE FALLING BEHIND` : ev.type === "rejoin" ? `${v.who.toUpperCase()} FALL IN BEHIND YOU AGAIN` : ev.why === "car" ? `${v.who.toUpperCase()} WOULD RATHER WALK · THEY'LL WAIT HERE` : `${v.who.toUpperCase()} WAIT AT THE BOTTOM OF THE STAIRS`, ev.type === "rejoin" ? "#a6d99c" : "#f2c14a");
            jobRoute(jobTarget(ev.type === "rejoin" ? { ...job, waiting: false } : job));
        } else if (ev.type === "start") {
            if (job.kind === "dog") hud.toast(`${o.dog.toUpperCase()} RAN OFF ROUND THE CORNER · SEARCH THE CIRCLE ON THE MAP · LISTEN FOR HER`, "#f2c14a");
            else { hud.toast(`CRATE LOADED · PAR ${mmss(rushOf(job).par)} · GO`, "#f2c14a"); audio.chime([523.25, 783.99], { gap: 0.08, dur: 0.3, level: 0.07 }); }
            jobRoute(jobTarget(job));
            barkIn = 0.8;
        } else if (ev.type === "found" || ev.type === "rejoin") {
            hud.toast(ev.type === "found" ? `${o.dog.toUpperCase()}! SHE'S WITH YOU · WALK HER HOME TO ${o.owner.toUpperCase()}` : `${o.dog.toUpperCase()} TROTS BACK TO YOU`, "#a6d99c");
            audio.bark(job.dog, { glad: true });
            jobRoute(jobTarget({ ...job, dog: { ...job.dog, with: true } }));
        } else if (ev.type === "wait") {
            hud.toast(ev.why === "car" ? `${o.dog.toUpperCase()} WON'T GET IN A STRANGER'S CAR · SHE'LL WAIT HERE` : `${o.dog.toUpperCase()} WAITS AT THE BOTTOM OF THE STAIRS`, "#f2c14a");
            jobRoute(jobTarget(job));
        } else if (ev.type === "knock") {
            hud.toast(`THE CRATE TOOK A KNOCK · ${ev.knocks} OF 3`, "#ff8a7a");
        } else if (ev.type === "done") {
            pay(ev.reward, `Street happening · ${KIND_NAME[ev.kind].toLowerCase()}`);
            commerce = { ...commerce, games: bump(commerce.games, "happenings") };
            persistCommerce();
            happenWorld.finished({ kind: ev.kind, job, ok: true });
            jobRoute(null);
            if (ev.kind === "dog") {
                audio.bark({ x: o.x, z: o.z }, { glad: true });
                gamesUI.card({ kicker: "LOST DOG · FOUND", title: `${o.dog.toUpperCase()} IS HOME`, color: "#a6d99c", ms: 7000, lines: [
                    { text: `“Oh, you bad girl. Thank you, honey. Here, for your trouble.”`, cls: "strong" }, `+$${ev.reward - (ev.bonus || 0)} from ${o.owner}`,
                ] });
                goal("good-dog");
            } else if (ev.kind === "scoop") {
                const words = ev.quality > 0.8 ? "Sharp, close and dead centre." : ev.quality > 0.5 ? "A good clear shot." : "Grainy, but it's the only one they've got.";
                gamesUI.card({ kicker: "THE GAZETTE · LATE EDITION", title: "FRONT PAGE", color: "#a6d99c", ms: 7000, lines: [
                    { text: `${scoopOf(job).title}. ${words}`, cls: "strong" }, `+$${ev.reward - (ev.bonus || 0)} for the photograph`,
                    { text: "It leads the late edition: read it at the Gazette rack on 47th Street.", cls: "foot" },
                ] });
                refreshLateEdition();
                goal("front-page");
            } else if (ev.kind === "tourists") {
                const v = touristsOf(job), l = landmarkOf(job);
                gamesUI.card({ kicker: "LOST TOURISTS · FOUND THEIR WAY", title: l.name.toUpperCase(), color: "#a6d99c", ms: 7000, lines: [
                    { text: `“Well, would you look at that. Wait till they hear about this in ${v.from.split(",")[0]}.”`, cls: "strong" },
                    `+$${ev.reward - (ev.bonus || 0)} from ${v.who}${ev.tip ? `, a $${ev.tip} tip included` : ""}`,
                ] });
                goal("tour-guide");
            } else if (ev.kind === "thief") {
                gamesUI.card({ kicker: "STOP, THIEF! · COLLARED", title: "GOT HIM", color: "#a6d99c", ms: 7000, lines: [
                    { text: "The purse goes back to its owner, and the pickpocket goes to Officer Muldoon.", cls: "strong" }, `+$${ev.reward - (ev.bonus || 0)} reward`,
                ] });
                goal("collared");
            } else {
                const under = ev.time <= ev.par;
                gamesUI.card({ kicker: "SID · THE CLUB", title: mmss(ev.time), color: under ? "#a6d99c" : "#e0b25a", ms: 7000, lines: [
                    { text: under ? `${Math.floor(ev.par - ev.time)} s inside par. “Now that's service.”` : `Over par. “Better late than never, I guess.”`, cls: "strong" },
                    `+$${ev.reward - (ev.bonus || 0)}${job.knocks ? ` · ${job.knocks} ${job.knocks === 1 ? "knock" : "knocks"} off` : ""}`,
                ] });
                if (under) goal("special-delivery");
            }
            audio.chime([523.25, 659.25, 783.99, 1046.5], { gap: 0.09, dur: 0.6, level: 0.08 });
            if (ev.bonus) hud.toast(`ON A ROLL · ${happen.streak} IN A ROW · +$${ev.bonus} MORE`, "#f2c14a");
            if (commerce.games.stats.happenings >= 5) goal("odd-jobs");
            showGames();
        } else if (ev.type === "fail" || ev.type === "expire") {
            happenWorld.finished({ kind: ev.kind, job, ok: false });
            jobRoute(null);
            if (ev.type === "expire") { hud.toast(job.kind === "dog" ? `${o.owner.toUpperCase()} FOUND SOMEONE ELSE TO HELP` : job.kind === "tourists" ? `${touristsOf(job).who.toUpperCase()} FOUND SOMEONE ELSE TO ASK` : "SID SENT SOMEONE ELSE FOR THE CRATE", "#8d8676"); return; }
            const title = ev.kind === "dog" ? `${o.dog.toUpperCase()} FOUND HER OWN WAY HOME` : ev.kind === "scoop" ? "THE OTHER PAPERS GOT IT"
                : ev.kind === "tourists" ? `${touristsOf(job).who.toUpperCase()} ASKED A POLICEMAN INSTEAD` : ev.kind === "thief" ? "HE GOT AWAY"
                : ev.why === "smashed" ? "THE RECORDS ARE IN PIECES" : "SID SENT SOMEONE ELSE";
            gamesUI.card({ kicker: KIND_NAME[ev.kind], title, color: "#8d8676", ms: 6000, lines: ["Another one will turn up before long."] });
            audio.chime([392, 329.63], { gap: 0.14, dur: 0.5, level: 0.06, type: "triangle" });
        }
    }
    function happeningsFrame(dt, t, impact, outdoors = true) {
        if (!hud.run.entered) return;
        dispatch.update(dt, t);
        if (dispatch.target) {
            gamesUI.viewfinder(null);
            gamesUI.job(dispatch.line);
            happenPins = [];
            return;
        }
        const explore = hud.phase === "explore";
        if (explore) {
            const pos = driving.active ? driving.car.position : world.camera.position;
            world.camera.getWorldDirection(_hd);
            const r = stepHappenings(happen, {
                dt, impact, collide: dogCollide, busy: !!run || !!fever || !!chase || taxi.on,
                player: { x: pos.x, z: pos.z, floorY: driving.active ? 0 : controls.floorY, driving: driving.active, speed: driving.active ? driving.speed : 0, heading: { x: _hd.x, z: _hd.z }, outdoors },
            });
            happen = r.state;
            for (const ev of r.events) happeningEvent(ev);
            const job = happen.job;
            // The thief keeps running: the wayfinder follows him, not the spot where he snatched the purse.
            if (job?.kind === "thief" && destination?.id === "job") { destination.x = job.thief.x; destination.z = job.thief.z; }
            // The scoop's viewfinder: within 70 m of the scene, a live read of how a photograph would frame it.
            if (job?.kind === "scoop" && commerce.expansion.camera) {
                const s = scoopOf(job), eye = world.camera.position, d = Math.hypot(s.aim.x - eye.x, s.aim.z - eye.z);
                if (d < 70) {
                    if ((finderIn -= dt) <= 0) { finderIn = 0.2; finder = scoopFrame(s); }
                    const f = finder?.frame;
                    gamesUI.viewfinder(finder?.blocked ? { state: "blocked", text: "SOMETHING'S IN THE WAY" } : f?.dist > 45 ? { state: "far", text: `GET CLOSER · ${Math.round(f.dist)} M` } : f?.inFrame ? { state: "in", text: `IN FRAME · PRESS C · ${Math.round(f.dist)} M` } : { state: "aim", text: "AIM AT THE SCENE" });
                } else gamesUI.viewfinder(null);
            } else gamesUI.viewfinder(null);
            // A lost dog barks every few seconds, from wherever she is.
            if (job?.kind === "dog" && job.phase === "live" && !job.dog.with && (barkIn -= dt) <= 0) { barkIn = 3.2 + Math.random() * 1.4; audio.bark(job.dog); }
        }
        happenWorld.update(dt, t, happen.job, { car: driving.active ? driving.car : null, reduced: hud.reducedFx });
        happenPins = jobPins(happen.job);
        gamesUI.job(explore ? jobLine(happen.job, happen.streak) : null);
        if (!explore) gamesUI.viewfinder(null);
    }
    /** How the camera frames the scoop right now: {frame, blocked, walls} (walls: what's in the way). */
    function scoopFrame(s) {
        const eye = world.camera.position;
        world.camera.getWorldDirection(_hd);
        // Only walls and buildings hide it: you shoot over cars, railings and stands (boxes under 2.2 m tall).
        const walls = world.colliders.boxes.filter((b) => !happenWorld.ownsBox(b) && (b.maxY ?? 99) - Math.max(controls.floorY || 0, b.minY ?? 0) > 2.2 && blockedSegment(eye, s.aim, [b]));
        const blocked = walls.length > 0;
        return { blocked, walls, frame: frameSubject({ x: eye.x, y: eye.y, z: eye.z, forward: { x: _hd.x, y: _hd.y, z: _hd.z }, fov: world.camera.fov, aspect: world.camera.aspect }, s.aim, { blocked }) };
    }
    /** A photograph was just taken: if the scoop's on and it's in the picture, the Gazette pays (and runs it). */
    function scoopPhoto(photo) {
        if (dispatch.target) return;
        const job = happen.job;
        if (job?.kind !== "scoop") return;
        const { frame, blocked } = scoopFrame(scoopOf(job));
        const r = shootScoop(happen, frame);
        happen = r.state;
        if (r.events.length) commerce = { ...commerce, games: { ...commerce.games, lateEdition: { scoop: job.id, day: today, photo: photo?.id || null, clock: clock.clock, quality: frame.quality } } };
        if (!r.events.length) hud.toast(blocked ? "SOMETHING'S IN THE WAY · THE GAZETTE NEEDS THE SCENE ITSELF" : frame.dist > 45 ? "TOO FAR OFF · GET CLOSER" : "NOT IN THE PICTURE · AIM AT THE SCENE", "#f2c14a");
        for (const ev of r.events) happeningEvent(ev);
    }
    document.getElementById("hudMap").addEventListener("click", () => { if (hud.phase === "explore") openMap("map"); });
    function applyExpansion(result){
        if(result.state){commerce={...commerce,expansion:result.state};persistCommerce();note(result.events||{});}
        return result;
    }
    function applySignal(place){
        const result=followSignal(commerce.expansion,place);
        if(result.ok && result.state.signalOn){activeSet=SIGNAL_SET;audio.houseSystem();audio.setHouseSet(activeSet);world.setLedMessage(activeSet.name,"THE CITY ANSWERS");world.flashFloor();}
        applyExpansion(result);return result;
    }
    function openActivity(type,context={}){
        neighborhoodUI?.close();lifeUI?.close();shopUI.close();stopPreview();hud.run.talkNpc=null;hud.setPhase("activity");
        activityUI.open(type,commerce.expansion,{seed:dayHash(today),...context});
    }
    function openStreet(place){
        if(["payphone","signal-sleeve","lostproperty"].includes(place)){const result=applySignal(place);openActivity("signal",{story:result});}
        else openActivity(place);
    }
    function requestPhoto(){
        if(hud.phase!=="explore")return;
        if(!commerce.expansion.camera){destination=DESTINATIONS.find(p=>p.id==="camera");hud.toast("Borrow a camera at the 47th Camera Club. The way is marked.");return;}
        pendingPhoto=true;
    }
    document.getElementById("cameraCapture").addEventListener("click",requestPhoto);
    window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="c"&&!e.repeat&&hud.phase==="explore"){e.preventDefault();requestPhoto();}});

    function stopPreview() { clearTimeout(previewTimer); audio.stopPreview(); }
    function showWallet() {
        document.getElementById("lifeBtn").textContent=`LIFE [L] · ${money(commerce.life.wallet)}`;
        document.getElementById("hudCash").textContent=money(commerce.life.wallet);
        document.body.classList.toggle("on-assignment",commerce.exhibition.active);
        const count = Object.keys(commerce.exhibition.prints).length + " / 6";
        document.getElementById("salonCount").textContent = count;
        const balance = commerce.pier.tickets + (commerce.pier.tickets===1?" ticket":" tickets");
        document.getElementById("pauseTickets").textContent = balance;
        document.getElementById("pierBalance").textContent = balance;
        const stamps = countStamps(commerce.starlight) + " / 3";
        document.getElementById("towerCount").textContent = stamps;
        document.getElementById("liftStamps").textContent = stamps;
    }
    function persistCommerce() {
        updateGuide();
        showWallet();
        progress={...progress,night:{...progress.night,commerce,elapsed:clock.elapsedReal}};
        hud.run.commerce=commerce;
        hud.run.style=commerce.style;
        hud.run.setName=activeSet.name;
        world?.setShopState(commerce);
        note({force:true});
    }
    function openJournal(section="pockets") {
        if(section==="life"){openLife();return;}
        neighborhoodUI?.close();
        lifeUI?.close();
        activityUI?.close();
        stopPreview(); hud.run.talkNpc=null; hud.setPhase("journal");
        shopUI.openJournal(commerce,getErrands(commerce),hud.run.zone,section);
    }
    function openShop(id) {
        neighborhoodUI?.close();
        lifeUI?.close();
        const shop=SHOPS_CATALOG.find(s=>s.id===id); if(!shop)return;
        stopPreview(); hud.run.talkNpc=null; hud.setPhase("shop");
        shopUI.openShop(shop,commerce,{clock:clock.clock,featuredIndex:dayHash(today)%3});
        audio.playShopSound();
    }
    function finishShopping() { shopUI.close();stopPreview();hud.setPhase("explore");if(!isTouch())controls.lock(); }
    function applyPurchase(result) {
        if(!result.ok){ shopUI.showReceipt(result.item,result.message);hud.toast(result.message,"#d7bd93");return; }
        commerce=result.state; persistCommerce(); note(result.events||{});
        if(result.reward) energy=Math.min(100,energy+(result.item?.energy||0));
        if(result.item?.steady)hud.setTipsy(false);
        audio.playShopSound(result.effect); world.showPurchase(result);
        shopUI.update(commerce);shopUI.showReceipt(result.item,result.message);
        if(["haircut","ticket","coffee","pie"].includes(result.effect)) {
            finishShopping();
            const id=result.effect==="haircut"?"barber-chair":result.effect==="ticket"?"rivoli-bench":"diner-counter";
            const seat=SIT_SPOTS.find(s=>s.id===id); controls.sit(seat);
            if(result.effect==="ticket"){world.city.playFilm(result.item.id);commerce=addLead(commerce,"diner");persistCommerce();}
            hud.toast(result.message,result.item.color);
        }
    }
    const shopActions={vinyl:"records",tonic:"pharmacy",rose:"florist",gin:"liquor",haircut:"barber",ticket:"rivoli",coffee:"diner",pie:"diner"};
    function commerceAction(action) {
        if(shopActions[action]){openShop(shopActions[action]);return true;}
        if(action?.startsWith("deliver-")){
            const recipient=action.slice(8), result=deliver(commerce,recipient);
            if(!result.ok){commerce=addLead(commerce,({rexa:"record",velma:"flowers",marco:"gin",frank:"ice"})[recipient]);persistCommerce();}
            else {
                commerce=result.state;
                if(recipient==="rexa") activeSet=result.item.set;
                persistCommerce();note(result.events);world.showPurchase(result);audio.playShopSound();
                if(recipient==="rexa") { activeSet=result.item.set;audio.houseSystem();audio.setHouseSet(activeSet);world.setLedMessage(activeSet.name,"SID SENT YOU");world.flashFloor();hud.renderTracks(audio.playlist,audio.trackIndex,false); }
                if(recipient==="velma")audio.boostJazz();
            }
            hud.closeTalk();hud.toast(result.message,result.item?.color||"#d6bd91");return true;
        }
        if(action==="lead-ice") {commerce=addLead(commerce,"ice");persistCommerce();hud.closeTalk();hud.toast("Marked in your notebook: Astoria east stairs → 2F → the 4B machine.","#91c8db");return true;}
        if(action==="ice"){
            const result=collectIce(commerce);if(result.ok){commerce=result.state;persistCommerce();note(result.events);world.showPurchase(result);audio.playShopSound();}
            hud.toast(result.message,"#91c8db");return true;
        }
        if(action==="midnight-story") {
            commerce=addLead(commerce,"diner");
            const late=["peak","lastcall","close"].includes(clock.phase);
            if(late&&!commerce.completed.includes("midnight-story")) {commerce.completed.push("midnight-story");commerce.log.push("Dottie saved the booth. Even the city needs somewhere to sit.");note({flags:{midnightStory:true}});}
            persistCommerce();hud.closeTalk();
            const npc={id:"dottie-story",name:"DOTTIE",role:late?"THE MIDNIGHT BOOTH":"A TABLE FOR LATER",nodes:{start:{say:late?"The woman in the picture? She sat right there. Ordered two coffees. Waited for someone wearing your visor. Left before the second one went cold. I kept the booth. Sit. Your pie's warmer than the plot.":"After midnight, sweetheart. The booth keeps better hours than the cinema. Come back when the club drops the heavy one.",choices:[{text:late?"I'll take the booth.":"I'll be back.",next:null,action:late?"story-seat":null}]}}};hud.openTalk(npc);return true;
        }
        if(action==="story-seat"){hud.closeTalk();controls.sit(SIT_SPOTS.find(s=>s.id==="diner-booth"));return true;}
        return false;
    }
    const candidates=[
        SALON_DESK,
        ...pierTargets, ...towerTargets, ...royalDoors,
        ...EAST_COUNTERS.map(p=>({...p,type:"neighborhood",aimY:1.45,reach:2.8,prompt:`[E] ${p.name.toUpperCase()}`})),
        ...LIFE_PROPS,
        POSTER_KIOSK,
        ...boardProps(adConfig),
        ...STREET_PROPS,
        ...NPCS.map(n=>({...n,type:"npc",ref:n,aimY:n.kind==="cat"?.4:1.5,reach:3.1,prompt:`[E] TALK TO ${n.name}`})),
        ...PROPS.map(p=>({...p,type:"prop",aimY:1.05,reach:p.r||2.4})),
        ...[...SIT_SPOTS,...world.district.seats,...SALON_SEATS,...pierSeats,...clubSeats,...towerSeats].map(s=>({...s,type:"seat",ref:s,aimY:.62,reach:2.15})),
        {id:"cube",type:"cube",x:world.cube.position.x,z:world.cube.position.z,y:0,aimY:.5,reach:1.8,prompt:"[E] TOUCH THE CUBE"},
    ];
    function interactionTarget() {
        world.camera.getWorldDirection(_dir);
        const plot = storyActive();
        if (plot && choiceOpen && atPlatform(world.camera.position, controls.floorY)) {
            return { type: "ending", prompt: "[E] THE 12:04 · CHOOSE YOUR ENDING" };
        }
        const extra = plot ? [...storyWorld.candidates(story), ...storyWorld.people(story).map(n => ({
            ...n, type: "npc", ref: n, aimY: 1.5, reach: 3.1, prompt: `[E] TALK TO ${n.name}`
        }))] : [];
        return selectInteraction({position:world.camera.position,forward:_dir,floorY:controls.floorY,
            candidates:[...extra,...stationCandidates,...(cubeFound.done?candidates.filter(c=>c.type!=="cube"):candidates)],boxes:world.colliders.boxes,touch:isTouch()});
    }
    document.getElementById("mobileInteract").addEventListener("click",tryInteract);
    const touch = isTouch();
    if (touch) document.querySelector("#cameraCapture span").textContent = "Take photo";
    const mobile = id => document.getElementById("mobile" + id);
    function holdButton(id, setHeld) {
        const button = mobile(id);
        button.addEventListener("pointerdown", e => {
            button.setPointerCapture(e.pointerId);
            setHeld(true);
        });
        const release = () => setHeld(false);
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, release);
        window.addEventListener("blur", release);
    }
    holdButton("Dance", held => controls.setDance(held));
    holdButton("Sprint", held => controls.setSprint(held));
    holdButton("Brake", held => driving.setBrake(held));
    holdButton("Echo", held => { echoHeld = held; });
    mobile("Drive").onclick = toggleDrive;
    mobile("Taxi").onclick = switchTaxi;
    mobile("View").onclick = () => driving.changeView();
    mobile("Radio").onclick = switchRadio;
    function touchActions(onFloor) {
        const car = driving.active;
        mobile("Drive").hidden = !car && !driving.nearest(world.camera.position);
        const driveText = car ? "Exit" : "Drive";
        if (mobile("Drive").textContent !== driveText) mobile("Drive").textContent = driveText;
        mobile("Taxi").hidden = !inCab() || !!run;
        mobile("Taxi").classList.toggle("active", taxi.on);
        mobile("Sprint").hidden = car;
        mobile("Echo").hidden = car || !story.echoes || !storyActive();
        mobile("Dance").hidden = car || !onFloor;
        mobile("Brake").hidden = mobile("View").hidden = mobile("Radio").hidden = !car;
        mobile("Interact").hidden = car && !flagNear();
    }

    function startRide() {
        if (ride) return;
        const startX = world.camera.position.x;
        ride = { t: 0, startX, endX: startX > 0 ? -28 : 8 };
        controls.setRiding(true);
        controls.unlock();
        hud.setRide(true);
        audio.horn();
        hud.toast("CHECKER CAB — hold on to your visor", "#f5c518");
    }

    function handleAction(action) {
        if (!action) return;
        if (action.startsWith("plot:")) { queueMicrotask(() => storyAction(action)); return; }
        if(action.startsWith("life-")){openLife(action.slice(5),action==="life-club"?{job:"club"}:{});return;}
        if(action.startsWith("street-")){openStreet(action.slice(7));return;}
        if(action.startsWith("subway:")){openMap("travel",action.slice(7));return;}
        if(action==="rent-board"){hud.openAds?.();return;}
        if(action.startsWith("ad-open:")){
            const url=action.slice(8);
            if(url) window.open(url,"_blank","noopener,noreferrer");
            return;
        }
        if (commerceAction(action)) return;
        if (action === "drop") {
            world.flashFloor();
            world.shiftLasers();
            audio.cheer();
            energy = Math.min(100, energy + 18);
        } else if (action === "drink-cyan") {
            world.setVibeColor("#00fff7");
            hud.toast("NEON SOUR — visor goes cyan", "#00fff7");
        } else if (action === "drink-mag") {
            world.setVibeColor("#ff00ff");
            hud.toast("MAGENTA STATIC", "#ff00ff");
        } else if (action === "tipsy") {
            hud.setTipsy(true);
            hud.toast("DRUNK — the room has a second opinion", "#ffb703");
            note({ flags: { drunk: true } });
        } else if (action === "drink-lime") {
            world.setVibeColor("#39ff14");
            hud.toast("MYSTERIOUS WATER", "#39ff14");
        } else if (action === "dance") {
            hud.toast("HOLD SPACE ON THE TILES", "#39ff14");
        } else if (action === "open-deck") {
            hud.openDeck();
        } else if (action === "jazz") {
            audio.boostJazz();
            hud.toast("VELMA TAKES THE BRIDGE", "#e0b25a");
            note({ flags: { jazz: true } });
        } else if (action === "juke") {
            audio.boostJazz();
            hud.toast("JUKEBOX — a nickel well spent", "#e0b25a");
            note({ flags: { jazz: true } });
        } else if (action === "paper") {
            refreshLateEdition();
            hud.openPaper();
            note({ flags: { paper: true } });
        } else if (action === "phone") {
            openStreet("payphone");
        } else if (action === "hail-cab") {
            startRide();
            note({ flags: { cab: true } });
        } else if (action === "guest") {
            hud.toast("NOVA WROTE YOU IN — don't make her regret the handwriting", "#c77dff");
            note({ flags: { guest: true } });
        } else if (action === "booth") {
            hud.stampCard();
            note({ flags: { booth: true } });
        } else if (action === "coat") {
            hud.toast("The coat check is a rumor. Your jacket is a theory.", "#e0b25a");
        } else if (action === "subway") {
            controls.place(-22.4, 27.15, -22.4, 29.4);
            hud.toast("DOWNTOWN — hold the rail", "#39ff14");
            note({ flags: { subway: true } });
        } else if (action === "token") {
            hud.toast("TOKEN ACCEPTED — the tunnel keeps its hours", "#39ff14");
            note({ flags: { token: true } });
        } else if (action && action.startsWith("enter-")) {
            const dest = {
                "enter-records": [-33.2, 33.5, 37.2],
                "enter-pharmacy": [-21.8, 33.5, 37.2],
                "enter-florist": [-12.2, 33.5, 37.1],
                "enter-rivoli": [6.0, 33.6, 37.4],
                "enter-liquor": [24.6, 33.5, 37.1],
                "enter-barber": [35.8, 33.5, 36.9],
            }[action];
            if (dest) {
                controls.place(dest[0], dest[1], dest[0], dest[2]);
                hud.toast("YOU'RE IN", "#ffe7a8");
            }
        } else if (action === "pet-cat") {
            hud.toast("SOCKS APPROVES — alley reputation +1", "#d8d0c4");
            if (!progress.night.flags.cat) energy = Math.min(100, energy + 8);
            note({ flags: { cat: true } });

        }
    }

    function handleChoice(i) {
        const npc = hud.talkNpc;
        const result = applyChoice(npc, hud.talkNode, i);
        if (commerceAction(result.action)) return;
        if (result.action === "open-deck") {
            handleAction(result.action);
            return;
        }
        handleAction(result.action);
        if (result.closed) hud.closeTalk();
        else hud.setTalkNode(result.nodeId);
    }

    function tryInteract() {
        if (hud.phase !== "explore" || fever) return;
        if (driving.active) { const flag = flagNear(); if (flag) startRun(flag); return; }
        if (controls.sitting) {
            controls.stand();
            hud.toast("BACK ON YOUR FEET", "#e0b25a");
            return;
        }
        if (dispatch.answer()) return;
        const target=interactionTarget();
        if (target?.type === "marigold") {
            if(mapState().routeLock){hud.toast(mapState().routeLock);return;}
            if (destination?.id === "marigold" || destination?.id === "map-marigold") destination = null;
            ship.open();
            return;
        }
        if (target?.type === "harbor") {
            if(mapState().routeLock){hud.toast(mapState().routeLock);return;}
            captain.board();
            return;
        }
        if (target?.type === "royal") {
            if (destination?.id === "royal" || destination?.id === "map-royal") destination = null;
            royal.open();
            return;
        }
        if (target?.type === "comet") { pierUI.open(target.action); return; }
        if (target?.type === "lift") { openElevator(); return; }
        if (target?.type === "tower") { towerUI.open(target.floor); return; }
        if (target?.type === "exhibition") { visitSalon(true); return; }
        if (target?.type === "ending") { offerEnding(currentObjective(story)); return; }
        if(target?.type==="story"){storyEvent({type:"interact",prop:target.prop});return;}
        if(!target&&driving.nearest(world.camera.position,2.6)){toggleDrive();return;}
        if(target?.type==="neighborhood"){openNeighborhood(target.id);return;}
        if(target?.type==="npc") {
            const npc=target.ref;
            if(storyTalk(npc)){note({talkId:npc.id});return;}
            if(npc.id==="frank"){commerce=addLead(commerce,"ice");persistCommerce();}
            if(npc.id==="velma"){commerce=addLead(commerce,"flowers");persistCommerce();}
            if(npc.id==="marco"){commerce=addLead(commerce,"gin");persistCommerce();}
            hud.openTalk(npc);note({talkId:npc.id});return;
        }
        if(target?.type==="prop"){handleAction(target.action);return;}
        const seat=target?.type==="seat"?{spot:target.ref}:null;
        if (seat) {
            if(seat.spot.id==="barber-chair"){openShop("barber");return;}
            if(seat.spot.id==="rivoli-bench"&&!commerce.film){openShop("rivoli");return;}
            if(seat.spot.id==="listen-booth"){openShop("records");return;}
            controls.sit(seat.spot);
            if (seat.spot.id?.startsWith("comet-seat")) {
                hud.toast("COMET PIER · NORTH RIVER", "#ffdb94");
            } else if (seat.spot.id?.startsWith("tower-")) {
                hud.toast("BELMONT PLAZA · ENJOY THE VIEW", "#ffdb94");
            } else if ((seat.spot.y || 0) >= 4) {
                hud.toast("THE LOUNGE HAS YOU NOW", "#e0b25a");
                note({ flags: { sat: true } });
            } else if ((seat.spot.id || "").startsWith("diner")) {
                hud.toast("COUNTER'S HONEST. YOU'RE NOT.", "#ff6b6b");
            } else if (seat.spot.id.startsWith("salon-seat-")) {
                hud.toast("BELMONT PLAZA · PHOTO SALON","#ffdc94");
            } else if (seat.spot.id === "hotel-lobby") {
                hud.toast("THE CARPETS WILL GOSSIP", "#d4c4a8");
            } else if (seat.spot.id === "barber-chair") {
                hud.toast("MIDNIGHT IS NOT A HAIRSTYLE", "#ff3355");
            } else if (seat.spot.id === "rivoli-bench") {
                hud.toast("DON'T CLAP ON ONE", "#ffe7a8");
            } else if (seat.spot.id === "suite-bed") {
                hud.toast("BETWEEN GUESTS", "#d4c4a8");
            } else if (seat.spot.id === "subway-bench") {
                hud.toast("SOON. ALWAYS SOON.", "#39ff14");
            } else {
                hud.toast("THE STOOL HAS YOU NOW", "#00fff7");
            }
            return;
        }
        if (target?.type === "cube") {
            cubeFound.done = true;
            hud.toast("FORBIDDEN GEOMETRY — the floor likes you more now", "#fff700");
            world.flashFloor();
            energy = Math.min(100, energy + 25);
            note({ flags: { cube: true }, energyPeak: energy });
        }
    }

    // Local-only inspection API for repeatable scene and browser regression checks.
    if (["127.0.0.1","localhost"].includes(location.hostname) && new URLSearchParams(location.search).has("inspect")) {
        window.__vibeInspect = {
            place(x,z,lookX,lookZ,y=0) {controls.sit({x,z,y,eye:1.7,lookX,lookZ});controls.stand();},
            advance(seconds){clock.tick(seconds);},
            waitUntil(hour){clock.waitUntil(hour);},
            look(x,y,z){world.camera.lookAt(x,y,z);},
            get world(){return world;},
            boat(){return captain.snapshot();},
            ship(){return ship.snapshot();},
            traffic(){return world.city.traffic.map((c)=>({x:c.position.x,z:c.position.z,dir:c.userData.moving}));},
            steps(){return stepsHeard;},
            weather(){const s=world.weather.state;return {rain:s.rain,wet:s.wet,storm:s.storm,label:s.label,flash:s.flash,umbrellas:s.umbrellasOpen,thunder:thunderHeard,rainVisible:world.weather.rain.visible,drops:world.weather.rain.geometry.drawRange.count/2,rings:world.weather.ripples.count};},
            streetSound(){return {voices:(lastStreetSound?.voices||[]).map((v)=>v&&{id:v.id,d:Math.round(v.d),v:v.v,own:v.own}),honks:honksHeard,audio:audio.trafficState?.()};},
            airborne(){return !!controls.airborne;},
            actors(){return [...world.city.peds,...world.district.peds,world.streetLife.musician].map(person=>{
                const u=person.userData.umbrella,j=person.userData.joints;
                person.updateWorldMatrix(true,true);
                return {position:person.getWorldPosition(new Vector3()).toArray(),umbrella:!!u,
                    gripError:u?u.getWorldPosition(new Vector3()).distanceTo(j.lHand.getWorldPosition(new Vector3())):null,
                    upright:u?new Vector3(0,1,0).applyQuaternion(u.getWorldQuaternion(new Quaternion())).y:null};
            });},
            db(){return store.stats();},
            storyStart(){storyEvent({type:"start"});return story;},
            drive(){return {active:driving.active,speed:driving.speed,car:driving.car?{x:driving.car.position.x,z:driving.car.position.z,kind:driving.car.userData.kind}:null};},
            toggleDrive(){return toggleDrive();},
            map(){return mapUI.debug();},
            openMap(mode="map",from=null){openMap(mode,from);return mapUI.debug();},
            closeMap(){mapUI.close(true);return mapUI.debug();},
            mapPick(x,y){const hit=mapUI.pick(x,y);return hit?{type:hit.type,name:hit.item.name,id:hit.item.id}:null;},
            ride(id){rideSubway(id);},
            moveCar(x,z,yaw){if(driving.car){driving.car.position.set(x,0,z);if(yaw!=null)driving.car.rotation.y=yaw;}return !!driving.car;},
            radio(){return {station:audio.radio,track:audio.trackName,bpm:audio.bpm};},
            games(){const g=commerce.games;return {run:run&&{course:run.course,countdown:run.countdown,t:run.t,next:run.next,ghostShown:runsWorld.ghost.visible,gateShown:runsWorld.gates[0].visible},
                fever:fever&&{now:fever.now(),first:fever.first,last:fever.last,score:fever.round.score,combo:fever.round.combo,onBeat:!!audio.beatClock(),notes:fever.round.notes.map(n=>[n.lane,+n.time.toFixed(4),n.result])},
                saved:{runs:Object.fromEntries(Object.entries(g.runs).map(([k,v])=>[k,{best:v.best,medal:v.medal,splits:v.splits.length,ghost:v.ghost.length/3}])),fever:g.fever,records:g.records},
                card:gamesUI.cardOpen?gamesUI.root.querySelector(".game-card").textContent:"",stamps:[...gamesUI.root.querySelectorAll(".ledger-stamp strong")].map(s=>s.textContent),frozen:controls.frozen,pins:gamePins.length,
                chase:chase&&{why:chase.why,phase:chase.phase,cop:chase.cop,far:chase.far,shown:cruiser.car.visible},ledger:g.ledger,stats:g.stats};},
            startHeat(why="speeding"){if(driving.active&&!chase)startChase(why);return !!chase;},
            happenings(){const j=happen.job;return {job:j&&{kind:j.kind,id:j.id,phase:j.phase,t:j.t,dog:j.dog,knocks:j.knocks,to:j.to,group:j.group,waiting:j.waiting,lag:j.lag,thief:j.thief&&{x:j.thief.x,z:j.thief.z},gap:j.gap},streak:happen.streak,n:happen.n,wait:happen.wait,done:happen.done,line:jobLine(j),bar:!gamesUI.root.querySelector('.job-bar').hidden,barText:gamesUI.root.querySelector('.job-bar').textContent,dest:destination?.id==="job"?destination.name:null,destAt:destination?.id==="job"?[destination.x,destination.z]:null,pins:happenPins.map(p=>p.kind),roof:!!driving.car?.children.some(c=>c.userData?.crate),camera:!!commerce.expansion.camera};},
            lateEdition(){return {run:hud.run.lateEdition&&{...hud.run.lateEdition,image:!!hud.run.lateEdition.image},saved:commerce.games.lateEdition,finder:gamesUI.root.querySelector('.viewfinder').hidden?null:gamesUI.root.querySelector('.viewfinder').dataset.state};},
            scoopCheck(){const j=happen.job;if(j?.kind!=="scoop")return null;const c=scoopFrame(scoopOf(j));return {frame:c.frame,blocked:c.blocked,walls:c.walls.map(w=>({...w})),eye:{...world.camera.position}};},
            offerHappening(kind,place=null){world.camera.getWorldDirection(_hd);const pp=driving.active?driving.car.position:world.camera.position;const r=offerNow(happen,kind,place,{x:pp.x,z:pp.z,floorY:controls.floorY,heading:{x:_hd.x,z:_hd.z},outdoors:true});happen=r.state;r.events.forEach(happeningEvent);return {kind:happen.job.kind,id:happen.job.id};},
            skid(){return {skid:driving.skid,marks:driving.skids.count,speed:driving.speed};},
            taxi(){return {on:taxi.on,stage:taxi.stage,fares:taxi.fares,earned:taxi.earned,fare:taxi.fare?{pickup:taxi.fare.pickup,dest:taxi.fare.dest?.name,kerb:taxi.fare.dest?.kerb}:null,npc:!!waiting?.visible,rider:!!rider,riderInCab:!!rider&&rider.parent===driving.car,alighted:alighted.size};},
            get destination(){return activeRoute();},
            navigation(){return drivingRoute;},
            dispatch(){return dispatch.debug();},
            openDispatch(){dispatch.openDispatch();},
            storyEvent(ev){storyEvent(ev);return story;},
            storySet(data){applyStory({changed:true,state:normalizeStory(data),effects:[]});return story;},
            snapshot(){return {story,db:store.info,homes:Object.fromEntries([...world.lifeWorld.doors].map(([id,door])=>[id,{locked:door.visible,furnishings:[...world.lifeWorld.decor.get(id)].filter(([,g])=>g.visible).map(([key])=>key)}])),commerce,progress,daylight:world.daylight,clock:clock.clock,elapsed:clock.elapsedReal,phase:hud.phase,night:clock.phase,zone:hud.run.zone,sitting:controls.sitting,airborne:!!controls.airborne,energy,filmVersion:world.city.film.material.map.version,audio:{preview:audio.previewing,muted:audio.muted,usingDeck:audio.usingDeck,bpm:audio.bpm},position:{x:world.camera.position.x,y:world.camera.position.y,z:world.camera.position.z},target:interactionTarget()?.id,set:activeSet,render:world.renderer.info.render,memory:world.renderer.info.memory};},
        };
    }

    canvas.addEventListener("click", () => {
        if (hud.phase === "explore" && !controls.isLocked && !isTouch() && !controls.riding) controls.lock();
        if (hud.phase === "explore") tryInteract();
    });

    const royal = createRoyal({ world, hud, audio, resume: resumeStreet });
    const viewfinder = createViewfinder({ world, hud, controls, resume: resumeStreet });
    const ship = createShip({
        world, hud, audio, controls, resume: resumeStreet, touch: isTouch(),
        read: () => commerce.marigold,
        save(state, reward) {
            commerce.marigold = state;
            if (reward) commerce.life = credit(commerce.life, reward, "Marigold · Case closed");
            persistCommerce();
        },
    });
    const captain=createCaptain({
        world,hud,controls,audio,viewfinder,resume:resumeStreet,touch:isTouch(),
        read:()=>commerce.harbor,
        save(state,tickets){
            commerce.harbor=state;
            commerce.pier.tickets=Math.min(9999999,commerce.pier.tickets+tickets);
            persistCommerce();
        },
    });
    title.ready();
    let last = performance.now(), lastPaint = -Infinity, frozenMs = 0;
    world.renderer.setAnimationLoop((now) => {
        // The poster is opaque. Once the warm-up passes have run, leave the GPU
        // idle while the player is choosing a start. The live view still animates.
        if (!hud.run.entered && !title.live && hud.phase === "boot" && !world.renderer.xr.isPresenting && world.warmed) return;
        if (viewfinder.active || royal.active || ship.active) {
            const shipDt = Math.min(0.05, (now - last) / 1000);
            frozenMs += now - last;
            last = now;
            if (ship.active) ship.render(shipDt);
            else if (royal.active) royal.render();
            else viewfinder.render();
            return;
        }
        world.renderer.info.reset();
        const t = (now - frozenMs) * 0.001;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const xr = world.renderer.xr.isPresenting;
        const bass = audio.getBass();
        const mid = audio.getMid();
        if (audio.consumeKick()) {
            hud.flashStrobe();
            world.pulseKick();
        }

        if (ride && hud.phase === "explore") {
            // A real Checker carries you down 47th: rear seat, kerb side, looking up the street.
            ride.t += dt;
            const u = Math.min(1, ride.t / 4.6);
            const ease = u < 0.5 ? 2 * u * u : -1 + (4 - 2 * u) * u;
            const dir = Math.sign(ride.endX - ride.startX) || 1;
            const lane = dir > 0 ? 21.35 : 24.55;
            const x = ride.startX + (ride.endX - ride.startX) * ease;
            const cab = world.city.rideCab;
            if (cab) {
                const moved = Math.abs(x - cab.position.x);
                cab.visible = true;
                cab.position.set(x, 0, lane);
                cab.rotation.y = dir > 0 ? 0 : Math.PI;
                animateVehicle(cab, moved, { braking: u > 0.78 });
            }
            world.camera.position.set(x - dir * 0.55, 1.24, lane + dir * 0.38);
            world.camera.lookAt(x + dir * 10, 1.15, lane);
            if (u >= 1) {
                const z = 16.2;
                if (cab) cab.visible = false;
                controls.setRiding(false);
                controls.place(ride.endX, z, ride.endX, 10);
                hud.setRide(false);
                hud.toast("END OF THE LINE — 47TH STREET", "#f5c518");
                ride = null;
                if (!isTouch() && hud.phase === "explore") controls.lock();
            }
        }

        // Before ENTER the camera belongs to the title shot, not the player.
        const attract = !hud.run.entered && !xr;
        if (attract) attractShot(world.camera, t, hud.reducedFx);
        world.setHandsVisible(hud.run.hands && !attract && !driving.active && !towerUI.bowling && !pierUI.riding && !captain.active);
        let move;
        if (attract) move = { dancing: false };
        else if (driving.active) { if (hud.phase === "explore") driving.update(dt, { stick: controls.stickInput, night: 1 - world.daylight.daylight, wet: world.weather.state.wet, rain: world.weather.state.rain }); move = { dancing: false }; }
        else if (pierUI.riding || captain.active) move = { dancing: false };
        else move = controls.update(dt, audio.bpm, xr);
        pierUI.tick(dt,t);
        captain.tick(dt,t);
        const p = world.camera.position;
        if (controls.floorY < 15 && !ride && !driving.active && hud.phase === "explore" && !controls.airborne && !controls.sitting) {
            const struck = hitByCar(p, world.city.traffic) || world.avenues.hit(p);
            if (struck && controls.knock(struck)) {
                audio.horn();
                hud.toast("THE CHECKER DOESN'T YIELD", "#f5c518");
            }
        }
        const fy = driving.active ? 0 : controls.floorY;
        const onFloor = onDanceFloor(p.x, p.z, fy);
        if (move.dancing && onFloor) energy = Math.min(100, energy + dt * 22);
        else energy = Math.max(0, energy - dt * 7);

        clock.tick(hud.phase === "explore" ? dt : 0);
        const phase = clock.phase;
        if (phase !== lastPhase) {
            lastPhase = phase;
            const copy = PHASE_COPY[phase];
            audio.setNightPhase(phase);
            world.setNightPhase(phase);
            world.setLedMessage(activeSet.name, copy.led);
            hud.toast(copy.toast, phase === "peak" ? "#ff00ff" : "#ffb703");
            if (phase === "peak" && !peaked) {
                peaked = true;
                world.flashFloor();
                world.shiftLasers();
                audio.cheer();
                audio.boostJazz();
            }
            if (phase === "lastcall" || phase === "close") note({ phase, flags: { lastcall: true }, energyPeak: energy });
            if (phase === "close" && !recapShown) {
                recapShown = true;
                note({ phase, flags: { afterhours: true }, energyPeak: energy });
                hud.openRecap();
            }
        }
        if (phase === "peak" && onFloor && !progress.night.flags.peakFloor) {
            note({ flags: { peakFloor: true } });
        }

        const zone = attract ? lastZone : captain.active ? "pier" : getZone(p.x, p.z, fy);
        const broadcast = towerUI.update(dt,zone);
        pierUI.sound(zone,driving.active || captain.active);
        audio.setZone(zone,broadcast.playing || towerUI.editing || zone==="comet" || zone==="palace");
        hud.setZone(zone, zoneLabel(zone));
        hud.setNight({ clock: clock.clock, phase, copy: PHASE_COPY[phase], daylight: daylightAt(clock.seconds).label, weather: world.weather.state.label });
        if (zone !== lastZone) {
            lastZone = zone;
            if (commerce.exhibition.active && SUBJECTS.some(s=>s.zone===zone) && !commerce.exhibition.prints[zone])
                hud.toast("Photo Salon · " + (touch ? "Tap Take photo" : "Press C") + " to frame this room.", "#ffdc94");
            if (SHOPS_CATALOG.some(s=>s.id===zone))audio.playShopSound();
            note({ zone, energyPeak: energy });
        } else if (energy > (progress.night.energy || 0) + 4) {
            note({ energyPeak: energy });
        }

        world.camera.getWorldDirection(_dir);
        audio.setListener(p.x, p.y, p.z, _dir.x, _dir.y, _dir.z);
        world.update(dt, t, {
            atSea: captain.active, pierTheme:commerce.pier.theme, broadcast, bass, mid, bpm: audio.bpm, reduced: hud.reducedFx, energy,
            talkId: hud.talkNpc && (hud.talkNpc.faceId || hud.talkNpc.id),
            clock: clock.clock,
            seconds: attract ? TITLE_SECONDS : captain.seconds ?? clock.seconds,
            weatherSeed: dayHash(today),
            floorY: captain.active ? -1.4 : driving.active ? 0 : fy,
            phase,
            dancing: move.dancing && onFloor, moving: move.moving, title: attract,
            // Avenue cars stop for you on foot, or for the car you're driving.
            trafficObstacles: [
                ...(chase ? [{ x: chase.cop.x, z: chase.cop.z, r: 3.4, w: 1.1 }] : []),
                ...(happen.job?.kind === "thief" ? [{ x: happen.job.thief.x, z: happen.job.thief.z, r: 0.7, w: 0.45 }] : []),
                ...(driving.active ? [{ x: driving.car.position.x, z: driving.car.position.z, r: 3.4, w: 1.1 }]
                    : fy < 0.5 && fy > -0.5 ? [{ x: p.x, z: p.z, r: 0.7, w: 0.45 }] : []),
                ...(!driving.active && driving.lastCar ? [{ x: driving.lastCar.position.x, z: driving.lastCar.position.z, r: 3.4, w: 1.1 }] : []),
            ],
        });
        // The street: engines of the nearest cars, yours included, and the odd horn.
        soundCars.length = 0;
        if (driving.active) soundCars.push({ id: "you", x: driving.car.position.x, z: driving.car.position.z, v: driving.speed, kind: driving.car.userData.kind, own: true });
        world.city.traffic.forEach((c, i) => { const sim = c.userData.sim; soundCars.push({ id: "47-" + i, x: c.position.x, z: c.position.z, v: sim.v, kind: c.userData.kind, held: sim.held }); });
        for (const sim of world.avenues.fleet.cars) if (sim.mesh) soundCars.push({ id: "av-" + sim.id, x: sim.mesh.position.x, z: sim.mesh.position.z, v: sim.v, kind: sim.kind, held: sim.held });
        const outdoors = isOutside(p.x, p.z, p.y);
        lastStreetSound = stepTrafficSound(trafficSound, soundCars, p, dt, { outside: outdoors });
        if (lastStreetSound.honks.length) honksHeard += lastStreetSound.honks.length;
        audio.setTraffic(lastStreetSound, { outside: outdoors });
        // Your feet, and the city further off: the El wherever its train is, ships on the river.
        const onFoot = !attract && !ride && !driving.active && !controls.sitting && !controls.airborne && hud.phase === "explore";
        const moved = onFoot ? Math.hypot(p.x - lastFoot.x, p.z - lastFoot.z) : 0;
        lastFoot.copy(p);
        const foot = stepFoot(stepper, moved, { sprint: moved / Math.max(dt, 1e-3) > 4.7 });
        if (foot) { audio.footstep(surfaceFor(zone, outdoors, { danceFloor: onDanceFloor(p.x, p.z, fy) }), { side: foot.side, run: moved / Math.max(dt, 1e-3) > 4.7, wet: world.weather.state.wet }); stepsHeard++; }
        audio.setCity({ outside: outdoors, el: elRumble(world.openWorld.train.position.z, p), horn: riverHorn(hornClock, dt, p, { outside: outdoors }), night: 1 - world.daylight.daylight });
        audio.setWeather(world.weather.state.rain);
        for (const strike of world.weather.state.strikes) { audio.thunder(strike); thunderHeard++; }
        if (hud.phase === "explore") runFrame(dt);
        const impact = driving.active ? driving.takeImpact() : 0; // one crash, seen by the chase and Sid's crate alike
        heatFrame(dt, t, impact);
        happeningsFrame(dt, t, impact, outdoors);
        ledgerFrame(dt);
        feverFrame();
        runsWorld.update(dt, t, run);
        recordsFrame(dt, t, driving.active ? driving.car.position : p, outdoors, driving.active || Math.abs(fy) < 0.6);
        if (feverButton) feverButton.hidden = !(hud.phase === "explore" && onFloor && !fever && !driving.active);
        if (touch && hud.phase === "explore") touchActions(onFloor);
        if (hud.phase === "explore") {
            const seen = world.city?.ads?.lastSeen || [];
            for (const id of seen) {
                const before = boardsRead(adViews);
                adViews = recordView(adViews, id);
                if (before < 5 && boardsRead(adViews) >= 5) note({ flags: { billboards: true } });
            }
        }
        storyFrame(dt, t, driving.active ? driving.car.position : p, fy);
        hud.setTelemetry({
            bpm: audio.bpm,
            track: audio.trackName,
            energy,
            bass,
            clock: clock.clock,
        });

        radioFrame();
        if (!driving.active && taxi.on) taxiFrame(dt, t); // out of the cab: the roof light goes off
        if (hud.phase === "explore" && driving.active) {
            const fare = taxiFrame(dt, t), flag = flagNear();
            hud.setDash(driving.speed, audio.stationName(station), taxi.on);
            const exit = touch ? "Tap Exit to get out" : "[F] GET OUT";
            // In a race the line is the race; at a flag, the offer; on a fare, the fare; otherwise what the car can do.
            hud.setInteract(run ? `${courseById(run.course).name.toUpperCase()}  ·  ${touch ? "EXIT" : "[F]"} GIVE UP`
                : flag ? `[E] RACE ${flag.name.toUpperCase()}  ·  GOLD ${raceClock(medalTimes(flag).gold)}${commerce.games.runs[flag.id] ? `  ·  YOUR BEST ${raceClock(commerce.games.runs[flag.id].best)}` : ""}`
                : taxi.on ? (touch ? fare : `${exit}  ·  ${fare}  ·  [T] LIGHT OFF`)
                : touch ? exit : `${exit}  ·  [Q] VIEW  ·  [R] RADIO${inCab() ? "  ·  [T] TAXI LIGHT" : ""}`, true);
        } else if (hud.phase === "explore" && !ride) {
            if (fever) hud.setInteract("", false);
            else if (controls.sitting) hud.setInteract("[E] STAND UP  ·  WASD TO GET UP", true);
            else if (dispatch.prompt) hud.setInteract(dispatch.prompt, true);
            else {
                const target=interactionTarget();
                if(target)hud.setInteract(target.prompt,true);
                else {
                    const seenId=(world.city?.ads?.lastSeen||[])[0];
                    const seen=seenId&&filledSlots(adConfig).find(s=>s.id===seenId);
                    const nearCar=driving.nearest(p,2.6);
                    if(nearCar) hud.setInteract(`[F] DRIVE THE ${(nearCar.userData.kind==="checker"?"CHECKER":nearCar.userData.kind||"CAR").toUpperCase()}`,true);
                    else if(seen) hud.setInteract(seen.creative.kind==="available"?`[LOOK] TO LET · ${seen.creative.brand}`:`[LOOK] ${seen.creative.brand} — ${seen.creative.line}`,true);
                    else if (onFloor) hud.setInteract("SPACE TO DANCE  ·  [G] FLOOR FEVER", true);
                    else {
                        const flagHere = fy < 0.6 && fy > -0.6 ? COURSES.find((c) => Math.hypot(p.x - c.start.x, p.z - c.start.z) < 8) : null;
                        hud.setInteract(flagHere ? `MIDNIGHT RUN  ·  ${flagHere.name.toUpperCase()}  ·  COME BACK IN A CAR` : "", !!flagHere);
                    }
                }
            }
        }

        faresFrame(dt, t); // after taxiFrame, so a fare who just boarded or got out is drawn in their new pose
        if(hud.phase!=="explore")hud.setInteract("",false);
        const marker=document.getElementById("wayfinder");
        const route = activeRoute();
        marker.hidden = !route || hud.phase !== "explore" || fy >= 15;
        if (!marker.hidden) {
            world.camera.getWorldDirection(_dir);
            const position = driving.active ? driving.car.position : p;
            const guidance = (!driving.active && salonWaypoint(position, route, zone)) || neighborhoodWaypoint(position, route);
            let target = guidance?.target || route, hint = guidance?.hint || "";
            if (route.y < -2 && fy > -2) { target = { x: -22.4, z: 26.6 }; hint = "Subway stairs ↓"; }
            if (route.y > 2 && fy < 2) {
                const hotel = route.id === "ice" || route.id.startsWith("home-") || route.x > 16.5;
                target = hotel ? { x: 37, z: 9.5 } : { x: 14.6, z: 9.7 };
                hint = hotel ? "Astoria east stairs → 2F" : "Club east stairs → lounge";
            }
            // Races supply their own exact gates. For other drives follow the
            // connected streets, and leave the last few metres to the pedestrian.
            if (!taxi.on) drivingRoute = driving.active && !run ? navigate(position, _dir, route) : null;
            if (drivingRoute) { target = drivingRoute.target; hint = drivingRoute.hint; }
            hud.setRoute(route.name, position, _dir, target, hint, drivingRoute?.metres);
        } else if (!route) drivingRoute = null;
        if(hud.phase==="explore")mapUI.updateMini(mapState());
        world.doors.update(dt,world.camera.position,controls.floorY,hud.reducedFx);
        if(restoringProgress)return;
        savedAt+=dt;
        if (savedAt > 10 && hud.run.entered) { savedAt = 0; checkpoint(); }
        if (attract && !xr) world.warmUp();
        // Menus still update (time, interactions, saves), but the 3D scene
        // behind them only needs an occasional refresh. Never throttle XR.
        if (!xr && !towerUI.bowling && !pierUI.riding && !captain.active && hud.phase !== "explore" && !attract && !pendingPhoto && now - lastPaint < 250) return;
        lastPaint = now;
        towerUI.draw(dt);
        pierUI.lens();
        captain.lens();
        if (xr) world.renderer.render(world.scene, world.camera);
        else world.composer.render();
        document.getElementById("cameraCapture").hidden = !commerce.expansion.camera || hud.phase!=="explore";
        if(pendingPhoto){
            pendingPhoto=false;
            try {
                const show = commerce.exhibition;
                const subject = show.active && SUBJECTS.find(s => s.zone === zone);
                let proof;
                const image = world.captureFrame(source => {
                    if (subject) proof = proofPrint(source);
                    return framePhoto(source);
                });
                const photo = { id:String(Date.now()), image, title:zoneLabel(zone), clock:clock.clock };
                const result = addPhoto(commerce.expansion,photo,zone);
                if (subject && proof && result.ok) {
                    commerce.exhibition = hangPrint(show,zone,proof);
                    const n = Object.keys(commerce.exhibition.prints).length;
                    if (destination?.id?.startsWith("salon-")) destination = exhibitionRoute(commerce.exhibition);
                    if (show.paid) commerce.exhibition.active = false;
                    result.message = show.paid ? subject.title + " · Print replaced in the gallery."
                        : n === 6 ? "Six prints ready · Return to the Photo Salon desk at the Belmont Plaza."
                        : subject.title + " · " + n + " / 6 on the wall at the Plaza";
                }
                applyExpansion(result);
                audio.playShopSound("ticket");
                hud.toast(result.message,"#bdd3b2");
                scoopPhoto(photo);
            } catch {hud.toast("That frame didn’t develop. Try another photograph.");}
        }
    });
}

boot().catch(error => {
    console.error("Midtown could not start", error);
    titleError("The city couldn’t load. Check your connection and try again.");
});
