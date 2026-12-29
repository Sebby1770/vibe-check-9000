import {houseLamps} from "./interiors/lamplight.js";
import { buildParkResidences } from './park-residences.js';
import { ENTRY } from "./openworld/belmont-layout.js";
import { createRiver } from "./harbor/water.js";
import { buildPier } from "./pier/park.js";
import { buildTower, towerFurniture } from "./tower/building.js";
import { buildBelmont } from "./openworld/belmont.js";
import { buildOpenWorld } from "./openworld/openworld.js";
import { buildStationFixtures } from "./openworld/kiosks.js";
import { buildDoors } from "./doors.js";
import { buildClubQueue } from "./club-queue.js";
import { buildAvenues } from "./openworld/avenues.js";
import { buildStreetLights } from "./render/street-lights.js";
import { buildWeather } from "./render/weather.js";
import { setNightLights } from "./vehicles/night-lights.js";
import { buildBlockLoop } from './block-loop.js';
import { buildDistrict } from './district.js';
import { buildLifeWorld } from './life-world.js';
import { CLUB_SCENES } from './life.js';
import { buildStreetLife } from "./street-life.js";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { makeHand, poseHands } from "./hands.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { cloudDeck } from "./render/clouds.js";
import { createSky } from "./render/sky.js";
import { createEnvironment } from "./render/environment.js";
import { createSunShadow, markShadows } from "./render/shadows.js";
import { createOptics } from "./render/optics.js";
import { createGradePass } from "./render/grade.js";
import { upgradeMaterials, addRoadMarkings, addStreetReflections } from "./render/materials.js";
import { buildClub } from "./club.js";
import { buildCity, updateCity } from "./city.js";
import { animateHuman, setPersonDetail } from "./human.js";
import { buildColliders, getFloorY, getZone, isOutside } from "./zones.js";
import { ROOMS, interiorColliders } from "./interiors/index.js";
import { makeCubeEnv, makeDuskSky, paintSky } from "./kit.js";
import {daylightAt} from './daylight.js';
import { phaseLook } from "./night.js";
import { createShopActivities } from "./shop-activities.js";
import { detectQuality, lowTier } from "./quality.js";

const _color = new THREE.Color();
const _vibe = new THREE.Color("#ff00ff");
const _haze = new THREE.Color(0xc6d2db);

export function createWorld(canvas, adConfig) {
    const quality = detectQuality();
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        powerPreference: "high-performance",
        alpha: false,
    });
    renderer.info.autoReset = false;
    // Software GL (SwiftShader, llvmpipe) cannot keep up with shadows and heavy shaders: use the low tier.
    try {
        const gl = renderer.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info");
        const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
        if (quality.auto && /swiftshader|llvmpipe|software|basic render/i.test(gpu)) Object.assign(quality, lowTier(), { software: true });
        quality.gpu = gpu;
    } catch { /* no debug info: keep the detected tier */ }
    // People use the sheen material except on the Low tier.
    setPersonDetail(quality.low ? "low" : "high");
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0xc47858, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xc47862, 0.012);
    scene.background = new THREE.Color(0xc47858);
    const env = makeCubeEnv();
    scene.environment = env;

    const dusk = makeDuskSky(280);
    scene.add(dusk.sky, dusk.sun, dusk.glow, dusk.sunLight);
    const sky = createSky(scene, dusk, 300);
    // Shadow maps must be configured before the first render compiles any program.
    const sunShadow = createSunShadow(renderer, dusk.sunLight, scene, quality);
    const ibl = createEnvironment(renderer, sky, dusk, quality.envSize);
    const moon=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:0xdde6ee,fog:false,transparent:true,depthWrite:false}));
    scene.add(moon);
    const clouds = cloudDeck(scene,dusk,moon);
    let daylight=daylightAt(22*3600),skyTick=1;


    const camera = new THREE.PerspectiveCamera(82, window.innerWidth / window.innerHeight, 0.08, 420);
    camera.position.set(0, 1.7, 8);
    scene.add(camera);

    // Multisample the scene itself: canvas AA does not reach composer targets.
    const target = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, { type: THREE.HalfFloatType });
    target.samples = renderer.capabilities.isWebGL2 ? Math.min(quality.samples, renderer.capabilities.maxSamples) : 0;
    target.depthTexture = new THREE.DepthTexture(target.width, target.height);
    const composer = new EffectComposer(renderer, target);
    // Three's cloned target still shares the original depth texture's Source.
    // Give the second buffer its own allocation. Sampling the same attachment
    // we are writing would be a WebGL feedback loop when MSAA is off.
    composer.renderTarget2.depthTexture = new THREE.DepthTexture(target.width, target.height);
    composer.addPass(new RenderPass(scene, camera));
    const optics = createOptics(camera,quality);
    composer.addPass(optics);
    let gtao = null;
    if (quality.gtao) {
        gtao = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
        gtao.blendIntensity = 0.85;
        gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.6, thickness: 1.4, distanceFallOff: 1, scale: 1, samples: 12, screenSpaceRadius: false });
        gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
        composer.addPass(gtao);
    }
    const bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth * quality.bloomScale, window.innerHeight * quality.bloomScale),
        0.22,
        0.4,
        0.78,
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const smaa = quality.smaa ? new SMAAPass(window.innerWidth * quality.pixelRatio, window.innerHeight * quality.pixelRatio) : null;
    if (smaa) composer.addPass(smaa);
    const grade = createGradePass();
    grade.uniforms.uAspect.value = window.innerWidth / window.innerHeight;
    composer.addPass(grade);
    composer.setPixelRatio(quality.pixelRatio);
    bloom.setSize(window.innerWidth * quality.bloomScale, window.innerHeight * quality.bloomScale);
    let bloomKick = 0;
    let baseFov = 82;

    const _rainFog = new THREE.Color(0x4c5a76);
    const hemi = new THREE.HemisphereLight(0xffc090, 0x4a3048, 1.15);
    scene.add(hemi);

    const club = buildClub(scene, env);
    const city = buildCity(scene, adConfig);
    const district = buildDistrict(scene);
    const blockLoop = buildBlockLoop(scene);
    const residences = buildParkResidences(scene);
    const openWorld = buildOpenWorld(scene, quality);
    const stationFixtures = buildStationFixtures(scene);
    const doors = buildDoors(scene);
    const clubQueue = buildClubQueue(scene);
    const avenues = buildAvenues(scene);
    const streetLights = buildStreetLights(scene, { low: quality.low });
    const weather = buildWeather(scene, { low: quality.low });
    // The facade kit is fine detail: the Low tier goes without it.
    if (quality.low) for (const m of city.facadeKit?.meshes || []) m.visible = false;
    const belmont = buildBelmont(scene,quality);
    const pier = buildPier(scene,quality);
    const renderRiver = createRiver(openWorld.river,quality);
    let riverView = null;
    const tower = buildTower(scene,belmont,quality);
    const colliders = buildColliders([...interiorColliders(), ...towerFurniture()]);
    const streetLife = buildStreetLife(scene);
    const lifeWorld = buildLifeWorld(scene,colliders);
    let clubScene=CLUB_SCENES[0];
    const sceneColor=new THREE.Color(clubScene.color),sceneAccent=new THREE.Color(clubScene.accent);
    const activities = createShopActivities(scene,camera);
    upgradeMaterials(scene);
    weather.prepare(); // after the upgrade (it sets the asphalt's roughness maps), before shaders compile
    addRoadMarkings(scene);
    const reflections = addStreetReflections(scene, city);
    markShadows(scene);
    const clubEnv = ibl.club;
    scene.environment = clubEnv;

    // Render-time culling: people who can't be seen are hidden for the draw only and restored right
    // after, so raycasts, the sign audit and gameplay always see the whole scene.
    const clubRooms = new Set(["club", "lounge"]);
    const clubPeople = [
        ...club.dancers, ...(club.barCrowd || []), ...(club.loungeCrowd || []),
        ...club.namedPeople.filter((n) => clubRooms.has(getZone(n.x, n.z, n.y))).map((n) => n.obj),
    ];
    const streetPeople = [...(city.peds || []), ...(district.peds || [])];
    const allPeople = [...clubPeople, ...streetPeople, ...(city.shopCrowd || []), ...(city.subwayCrowd || []),
        ...club.namedPeople.filter((n) => !clubRooms.has(getZone(n.x, n.z, n.y))).map((n) => n.obj)];
    // The shop rows have solid backs. Test the complete front (including
    // windows and doors) so pedestrians and furniture remain visible across
    // the street without drawing them from the alley or neighbouring rooms.
    const roomViews = ROOMS.map(({ zone, rect }) => {
        const north = rect.minZ > 20;
        const z = north ? rect.minZ : rect.maxZ;
        return { zone, north, z, meshes: [], opening: new THREE.Box3(
            new THREE.Vector3(rect.minX - 1, -.4, z - 1.5),
            new THREE.Vector3(rect.maxX + 1, zone === "suite" ? 9 : 5, z + 1.5),
        ) };
    });
    const interiors = [];
    scene.traverse(o => {
        if (o.userData.interiorDetail) interiors.push(o);
        const id = o.userData.shopInterior || o.userData.room;
        if (id && !o.isLight) roomViews.find(view => view.zone === id)?.meshes.push(o);
    });
    // Cull at the highest possible group. Keep shared lights in both rooms
    // so moving through an entrance never changes the shader light count.
    function outsideBranches(visible) {
        const branches = [];
        function keep(o) {
            if (visible.has(o) || o.isLight) return true;
            const hidden = o.children.filter(child => !keep(child));
            if (hidden.length === o.children.length) return false;
            branches.push(...hidden);
            return true;
        }
        keep(scene);
        return branches;
    }
    const surface = outsideBranches(new Set([camera, city.under.root, stationFixtures, ...city.subwayCrowd,
        ...club.namedPeople.filter(n => n.y < -1).map(n => n.obj)]));
    const stageProps = [club.floor, club.ball, club.secretCube, ...club.lasers.map(l => l.pivot)];
    const clubDoors = doors.doors.filter(d => d.id === "club" || d.id === "club-back");
    const beyondStudio = outsideBranches(new Set([camera, tower.levels]));
    const beyondPlaza = outsideBranches(new Set([camera, belmont.root]));
    // From the garden, draw the skyline and streets without their ground-level
    // actors and interiors. Keep the whole tower branch for lazy rooms and fireworks.
    const fixtures = houseLamps(scene);
    function streetDetailsBelowRoof() {
        const skyline = new Set([camera, fixtures.group, tower.levels, pier.root, blockLoop, residences, dusk.sky, dusk.sun, dusk.glow,
            sky.sky, sky.stars, clouds.sky, moon, streetLights.pools, weather.rain, weather.ripples]);
        const pedestrians = new Set([...openWorld.walkers, ...openWorld.groups]);
        for (const child of openWorld.root.children) if (!pedestrians.has(child)) skyline.add(child);

        // On 47th and in the east district, buildings and props share a parent.
        // Use the existing batch bounds and unit-box scales to keep upper floors,
        // wide street slabs, and the instanced window grids without scanning vertices.
        for (const root of [city.root, district.root]) {
            for (const o of root.children) {
                if (!o.isMesh) continue;
                const structure = o.geometry.type === "BoxGeometry" && Math.max(o.scale.x, o.scale.y, o.scale.z) >= 8;
                if (structure || o.isInstancedMesh || o.position.y >= 8 || o.geometry.boundingBox?.max.y >= 8) skyline.add(o);
            }
        }
        for (const { mesh, slot } of city.ads.boards) if (slot.y >= 8) skyline.add(mesh);
        return outsideBranches(skyline);
    }
    let belowRoof;
    // Include the entire swing of both door leaves in the visibility test.
    const entrance = new THREE.Box3(
        new THREE.Vector3(ENTRY.x - 2.4, -.1, ENTRY.z - .5),
        new THREE.Vector3(ENTRY.x + 2.4, 3.4, ENTRY.z + 2.4),
    );
    const frustum = new THREE.Frustum(), viewProjection = new THREE.Matrix4();
    const hiddenNow = [];
    let titleShot = false;
    function hideForRender(list, test) {
        for (const o of list) if (o.visible && (!test || test(o))) { o.visible = false; hiddenNow.push(o); }
    }
    function cullForRender() {
        const p = camera.position;
        const zone = getZone(p.x, p.z, p.y - 1.7);
        hideForRender(interiors, o => {
            const {x,y,z,range} = o.userData.interiorDetail;
            return (p.x-x)**2 + (p.y-y)**2 + (p.z-z)**2 > range**2;
        });
        if (zone === "roof" || zone === "comet" || zone === "palace" || zone === "boatclub" || riverView) {
            belowRoof ??= streetDetailsBelowRoof();
            hideForRender(belowRoof);
            return;
        }
        if (zone === "lanes" || zone === "studio") hideForRender(beyondStudio);
        if (zone === "subway" && p.y < -2.92) hideForRender(surface);
        if (zone === "plaza" && !isOutside(p.x,p.z,p.y) && !renderer.xr.isPresenting) {
            camera.updateMatrixWorld();
            viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
            frustum.setFromProjectionMatrix(viewProjection);
            if (!frustum.intersectsBox(entrance)) hideForRender(beyondPlaza);
        }

        const inClub = clubRooms.has(zone);
        if (!renderer.xr.isPresenting) {
            camera.updateMatrixWorld();
            viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
            frustum.setFromProjectionMatrix(viewProjection);
            for (const view of roomViews) {
                if (view.zone === zone || (["suite","hotel"].includes(zone) && ["suite","hotel"].includes(view.zone))) continue;
                if (inClub || (view.north ? p.z > view.z + 1 : p.z < view.z - 1) || !frustum.intersectsBox(view.opening)
                    || view.opening.distanceToPoint(p) > (quality.low ? 42 : 68)) hideForRender(view.meshes);
            }
            // The alley has an open fire escape. Keep the club intact from
            // behind, and while either pair of main doors is swinging.
            if (!inClub && p.z > 12.8 && clubDoors.every(d => d.open < .002)) {
                hideForRender(stageProps);
                hideForRender(clubPeople);
                hideForRender(club.world.children, o => o.userData.interiorDetail);
            }
        }
        const atClubDoor = Math.abs(p.x) < 18 && p.z > 6 && p.z < 34 && p.y < 3;
        if (!inClub && !atClubDoor) hideForRender(clubPeople);
        if (inClub) hideForRender(streetPeople);
        // The title camera sits over the far pavement, right in the path of a line of
        // umbrellas. Keep that lane out of the shot, retaining the crosswalk traffic.
        if (titleShot) hideForRender(city.peds, (ped) => ped.userData.path.z > 28);
        if (zone !== "subway" && p.y > -1) hideForRender(city.subwayCrowd || []);
        const far = quality.drawDistance * 0.3;
        hideForRender(allPeople, (o) => Math.abs(o.position.x - p.x) + Math.abs(o.position.z - p.z) > far);
    }
    const renderComposer = composer.render.bind(composer);
    composer.render = (delta) => {
        cullForRender();
        try {
            renderRiver(renderer,scene,camera,riverView,[weather.rain,weather.ripples,...camera.children]);
            renderComposer(delta);
        }
        finally { for (const o of hiddenNow) o.visible = true; hiddenNow.length = 0; }
    };

    const leftHand = makeHand(-1);
    const rightHand = makeHand(1);
    camera.add(leftHand, rightHand);
    let floorFlash = 0;
    let crowdOn = true;
    let vibeHex = "#ff00ff";
    let ledTick = 0;
    let drunk = false;
    let nightPhase = "doors";

    function applyCrowd() {
        const close = nightPhase === "close";
        const thin = nightPhase === "lastcall" || close;
        club.dancers.forEach((d, i) => { d.visible = crowdOn && !close && (!thin || i % 2 === 1); });
        (club.barCrowd || []).forEach((p, i) => { p.visible = crowdOn && (!close || i % 2 === 0); });
        (club.loungeCrowd || []).forEach((p, i) => { p.visible = crowdOn && (!close || i % 3 !== 0); });
        club.syncContactShadows();
        district.peds.forEach((p,i)=>{p.visible=crowdOn&&(!close||i%2===0);});
        (city.peds || []).forEach((p, i) => { p.visible = crowdOn && (!close || i % 2 === 0); });
        (city.shopCrowd || []).forEach((p, i) => { p.visible = crowdOn && (!close || i % 2 === 0); });
        (city.subwayCrowd || []).forEach((p, i) => { p.visible = crowdOn && (!close || i % 2 === 0); });
    }

    function applySky() {
        paintSky(dusk,daylight.stops);
        scene.background.setHex(daylight.clear);
        renderer.setClearColor(daylight.clear,1);
    }

    function setVibeColor(hex) {
        vibeHex = hex || "#ff00ff";
        _vibe.set(vibeHex);
        club.vibe.copy(_vibe);
        club.lights.spot.color.copy(_vibe);
    }

    function resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(quality.pixelRatio);
        renderer.setSize(w, h);
        composer.setPixelRatio(quality.pixelRatio);
        composer.setSize(w, h);
        bloom.setSize(w * quality.bloomScale, h * quality.bloomScale);
        grade.uniforms.uAspect.value = w / h;
    }
    window.addEventListener("resize", resize);
    // Warm every shader while the title card is up, so the first steps outside don't stall.
    let warm = "compiling", warmBatches = null;
    Promise.resolve(renderer.compileAsync?.(scene, camera)).catch(() => {}).then(() => { warm = "ready"; });
    const WARM_FRAMES = 4;
    /** Under the title card, after the shaders compile, over a few frames: the whole city drawn from high above
        with a share of the hidden chunks and objects shown each frame, so the GPU has every buffer, texture and
        draw state before you go anywhere (otherwise the first look down a new street stalls for a second or two
        while they upload), without one long hitch on the title. main.js draws the real frame straight after, in
        the same task, so these frames are never seen. */
    function warmUp() {
        if (warm !== "ready") return false;
        if (!warmBatches) {
            // Never anything holding a light: a light coming into view would change the light count, and every lit
            // material would recompile (twice) for a frame nobody sees.
            // Each hidden branch goes up whole (with everything hidden inside it), so nothing is left unseen
            // because its parent was down that frame; branches are dealt out across the frames in turn.
            const branches = [];
            (function walk(o) {
                for (const c of o.children) {
                    if (c.visible || c.isLight) { walk(c); continue; }
                    if (c.getObjectByProperty("isLight", true)) continue;
                    const group = [];
                    c.traverse((d) => { if (!d.visible) group.push(d); });
                    branches.push(group);
                }
            })(scene);
            warmBatches = Array.from({ length: WARM_FRAMES }, () => []);
            branches.forEach((g, i) => warmBatches[i % WARM_FRAMES].push(...g));
        }
        const batch = warmBatches.shift();
        if (!warmBatches.length) warm = "done";
        // Each object goes back exactly as it is now (the game may have shown it since the list was made).
        const was = batch.map((o) => o.visible);
        for (const o of batch) o.visible = true;
        const pos = camera.position.clone(), quat = camera.quaternion.clone(), { fov, near, far } = camera;
        camera.position.set(55, 900, 50);
        camera.lookAt(55, 0, 49.9);
        Object.assign(camera, { fov: 80, near: 1, far: 3000 });
        camera.updateProjectionMatrix();
        try { composer.render(); }
        finally {
            batch.forEach((o, i) => { o.visible = was[i]; });
            camera.position.copy(pos);
            camera.quaternion.copy(quat);
            Object.assign(camera, { fov, near, far });
            camera.updateProjectionMatrix();
        }
        return true;
    }

    return {
        renderer,
        tower,pier,grade,optics,
        composer,
        scene,
        camera,
        colliders,
        cube: club.secretCube,
        npcs: club.namedPeople,
        city,
        club,
        openWorld,
        doors,
        clubQueue,
        avenues,
        streetLights,
        weather,
        streetLife,
        district,
        lifeWorld,
        get daylight(){return {...daylight,sunVisible:dusk.sun.visible,moonVisible:moon.visible};},
        quality,
        /** Flags shadow casting/receiving on objects added after the world was built. */
        markShadows,

        setShopState(state) {
            belmont.setPrints(state.exhibition.prints);
            activities.setState(state);
            city.setShopState?.(state);
            streetLife.setState(state.expansion);
            lifeWorld.setState(state.life);
            clubScene = CLUB_SCENES.find(s => s.id === state.life.scene) || CLUB_SCENES[0];
            sceneColor.set(clubScene.color);
            sceneAccent.set(clubScene.accent);
        },
        showPurchase(result) { activities.show(result); },
        captureFrame(readCanvas) {
            const visibility=camera.children.map(child=>[child,child.visible]);
            try {visibility.forEach(([child])=>child.visible=false);composer.render();return readCanvas(renderer.domElement);}
            finally {visibility.forEach(([child,visible])=>child.visible=visible);}
        },
        setCrowdVisible(v) {
            crowdOn = !!v;
            applyCrowd();
        },
        setFov(fov) {
            baseFov = fov;
            camera.fov = fov;
            camera.updateProjectionMatrix();
        },
        setBloomReduced(v) { bloom.strength = v ? 0.08 : 0.52; },
        setTipsy(v) {
            drunk = !!v;
            scene.fog.density = v ? 0.02 : 0.012;
            renderer.toneMappingExposure = v ? 1.28 : 1.08;
        },
        setCuffs(left, right) {
            const lc = leftHand.children[1]?.material;
            const rc = rightHand.children[1]?.material;
            if (lc && left) { lc.emissive.set(left); lc.emissiveIntensity = 0.9; }
            if (rc && right) { rc.emissive.set(right); rc.emissiveIntensity = 0.9; }
        },
        setNightPhase(phase) {
            nightPhase = phase || "doors";
            applyCrowd();
            applySky();
        },
        flashFloor() { floorFlash = 0.22; bloomKick = 0.18; },
        pulseKick() { bloomKick = 0.12; },
        shiftLasers() {
            for (const l of club.lasers) l.mat.color.setHSL(Math.random(), 1, 0.55);
        },
        setVibeColor,
        setLedMessage(title, sub) {
            club.setLed(title, sub);
            city.setMarquee?.(title, sub);
        },
        enableXR() { renderer.xr.enabled = true; },
        setHandsVisible(v) { leftHand.visible = rightHand.visible = !!v; },

        update(dt, t, ctx) {
            titleShot = !!ctx.title;
            const bass = ctx.bass || 0;
            const mid = ctx.mid || 0;
            const bpm = ctx.bpm || 128;
            const reduced = !!ctx.reduced;
            const energy = ctx.energy || 0;
            const p = camera.position;
            const zone = ctx.atSea ? "pier" : getZone(p.x, p.z, p.y - 1.7);
            const outside = isOutside(p.x, p.z, p.y);

            streetLife.update(t, reduced, p);
            district.update(t,reduced,p,daylight.daylight);
            daylight=daylightAt(ctx.seconds??22*3600);
            skyTick+=dt;if(skyTick>.2){applySky();skyTick=0;}
            const look={...phaseLook(nightPhase),...daylight};
            const skyBase = zone === "roof" ? ctx.floorY : 0;
            dusk.sky.position.set(p.x,skyBase,p.z);
            dusk.sun.position.set(p.x+look.sunX,skyBase+look.sunY,p.z+look.sunZ);
            dusk.glow.position.copy(dusk.sun.position);
            dusk.sun.material.opacity=look.sunOp;dusk.glow.material.opacity=look.sunOp*.13;
            dusk.sunLight.position.set(p.x+look.sunX,Math.max(10,look.sunY),p.z+look.sunZ);
            dusk.sunLight.target.position.set(p.x,0,p.z);dusk.sunLight.target.updateMatrixWorld();
            dusk.sunLight.color.setHex(look.sunColor);
            moon.position.set(p.x+look.moonX,skyBase+look.moonY,p.z+look.moonZ);
            moon.visible=outside&&look.moonY>0&&look.moonOp>.05;moon.material.opacity=look.moonOp;
            sky.update(p, look, outside);
            if (outside) ibl.update(look);
            scene.environment = outside ? ibl.outdoor : (zone === "club" || zone === "lounge") ? clubEnv : ibl.room;
            sunShadow.update(p, look, { outside, strength: look.sunInt });
            lifeWorld.setDaylight?.(look.daylight);
            dusk.sky.visible = true;
            dusk.sun.visible = outside && look.sunOp > 0.05;
            dusk.glow.visible = outside && look.sunOp > 0.05;
            if (outside) {
                // By day the haze takes the colour of the physical sky's horizon.
                scene.fog.color.setHex(look.fogOut).lerp(_haze, sky.mix * 0.55);
                scene.fog.density = reduced ? 0.006 : look.fogOutD;
                hemi.color.setHex(look.hemi);
                hemi.groundColor.setHex(look.hemiGround);
                hemi.intensity = look.hemiOut;
                dusk.sunLight.intensity = look.sunInt;
                renderer.setClearColor(look.clear, 1);
                renderer.toneMappingExposure = reduced ? 1.0 : look.exposeOut;
            } else if (zone === "lounge") {
                scene.fog.color.set(0x3a2018);
                scene.fog.density = 0.016;
                hemi.color.set(0xffd0a0);
                hemi.groundColor.set(0x2a1018);
                hemi.intensity = 1.15 * (nightPhase === "close" ? 0.75 : 1);
                dusk.sunLight.intensity = 0.25 * look.sunInt;
                renderer.toneMappingExposure = 1.05;
            } else if (zone === "subway") {
                scene.fog.color.set(0x14120c);
                scene.fog.density = 0.045;
                hemi.color.set(0xffefdf);
                hemi.groundColor.set(0x636c76);
                hemi.intensity = 1.38;
                dusk.sunLight.intensity = 0;
                dusk.sun.visible = false;
                dusk.glow.visible = false;
                renderer.toneMappingExposure = .98;
                renderer.setClearColor(0x0c0a08, 1);
            } else if (zone === "suite" || zone === "mercerrow") {
                scene.fog.color.set(0x2a2018);
                scene.fog.density = 0.02;
                hemi.color.set(0xffd0a0);
                hemi.groundColor.set(0x837564);
                hemi.intensity = 1.5;
                dusk.sunLight.intensity = 0.2 * look.sunInt;
                renderer.toneMappingExposure = 1.0;
            } else if (zone === "diner" || zone === "hotel") {
                scene.fog.color.set(0x2a1810);
                scene.fog.density = 0.006;
                hemi.color.set(0xffefcf);
                hemi.groundColor.set(0x837663);
                hemi.intensity = 1.65;
                dusk.sunLight.intensity = 0.15 * look.sunInt;
                renderer.toneMappingExposure = 1.0;
            } else if (zone === "lanes" || zone === "studio" || zone === "palace" || zone === "boatclub") {
                scene.fog.color.setHex(zone === "lanes" ? 0x431c30 : 0x232034);
                scene.fog.density = .009;
                hemi.color.setHex(zone === "lanes" ? 0xffefd8 : 0xffdeb9);
                hemi.groundColor.setHex(0x8a8297);
                hemi.intensity = 1.44;
                dusk.sunLight.intensity = 0;
                renderer.toneMappingExposure = 1.04;
            } else if (zone === "plaza") {
                scene.fog.color.set(0x283f50);
                scene.fog.density = .012;
                hemi.color.set(0xffe0bc);
                hemi.groundColor.set(0x7b8197);
                hemi.intensity = 1.25;
                dusk.sunLight.intensity = .05 * look.sunInt;
                renderer.toneMappingExposure = 1.08;
            } else if (zone === "meridian") {
                scene.fog.color.set(0x172f34);
                scene.fog.density = .014;
                hemi.color.set(0xd6e8ff);
                hemi.groundColor.set(0x575052);
                hemi.intensity = .88;
                dusk.sunLight.intensity = .04 * look.sunInt;
                renderer.toneMappingExposure = .94;
            } else if (["records","pharmacy","florist","rivoli","liquor","barber","books","bakery","arcade"].includes(zone)) {
                const shopFog = {
                    books:0x1b3037,bakery:0x39271c,arcade:0x201d35,
                    records: 0x241028, pharmacy: 0x102820, florist: 0x281018,
                    rivoli: 0x2a1810, liquor: 0x24180c, barber: 0x201818,
                }[zone];
                scene.fog.color.setHex(shopFog);
                scene.fog.density = 0.02;
                hemi.color.set(0xffd0a0);
                hemi.groundColor.set(0x756a59);
                hemi.intensity = 1.45;
                dusk.sunLight.intensity = 0.12 * look.sunInt;
                renderer.toneMappingExposure = 1.02;
            } else {
                scene.fog.color.copy(_vibe).multiplyScalar(0.12);
                scene.fog.density = 0.026 * (nightPhase === "close" ? 1.35 : 1);
                hemi.color.set(0x8877cc);
                hemi.groundColor.set(0x180010);
                hemi.intensity = 1.15;
                dusk.sunLight.intensity = 0.05;
                renderer.toneMappingExposure = nightPhase === "peak" ? 1.12 : 1.0;
            }
            if (drunk && !reduced) {
                scene.fog.density *= 1.45;
                renderer.toneMappingExposure += 0.16;
            }
            // The weather (render/weather.js): rain thickens the haze out in the street, and lightning lights the
            // whole city for an instant (dimly through the windows when you're indoors).
            // floorY is where your feet are (the road when you drive: the chase camera sits well above it).
            const wx = weather.update(dt, t, { position: p, outside, floorY: ctx.floorY ?? p.y - 1.7, seconds: ctx.seconds ?? 22 * 3600, seed: ctx.weatherSeed ?? 0, reduced });
            clouds.update(p,dt,look,wx,reduced,outside);
            if (outside) {
                scene.fog.density *= 1 + wx.rain * 0.72;
                scene.fog.color.lerp(_rainFog, wx.rain * (1 - look.daylight) * .64);
                hemi.intensity += .29 * (1 - look.daylight);
                dusk.sunLight.intensity *= 1 - .69 * wx.rain;
            }
            sky.stars.material.opacity *= 1 - wx.rain;
            if (wx.flash) hemi.intensity += wx.flash * (outside ? 2.4 : zone === "subway" ? 0 : 0.5);

            const harborView = p.x > 369 && p.z > -248 && p.z < 190 && !["palace","boatclub","meridian"].includes(zone);
            riverView = harborView ? { daylight:look.daylight,t,reduced } : null;
            const far = harborView ? 560 : 420;
            if(camera.far!==far){
                camera.far=far;
                camera.updateProjectionMatrix();
                clouds.sky.scale.setScalar(harborView?1.64:1);
                dusk.sky.scale.setScalar(harborView?1.66:1);
                sky.sky.scale.setScalar(harborView?490:300);
                sky.stars.scale.setScalar(harborView?1.52:1);
            }
            if(zone==="comet"||zone==="pier"){
                scene.fog.density = harborView ? .0018 + wx.rain*.00048 : scene.fog.density*.42;
                hemi.intensity = Math.max(hemi.intensity,1.04);
            }
            if (zone === "roof") {
                scene.fog.density *= .52;
                hemi.intensity = Math.max(hemi.intensity, 1.16);
            }
            const nightMul = look.clubMul;
            club.lights.spot.intensity = (380 + bass * 160) * nightMul;
            club.lights.booth.intensity = (25 + bass * 11) * nightMul;
            club.lights.bar.intensity = 19 * (nightPhase === "close" ? 0.55 : 1);
            club.lights.lounge.intensity = (37 + Math.sin(t * 1.5) * 4) * (nightPhase === "close" ? 0.62 : 1);
            if (club.lights.loungeWarm) club.lights.loungeWarm.intensity = (32 + Math.sin(t * 1.1) * 5) * (nightPhase === "close" ? 0.7 : 1);
            if (club.lights.windowDusk) club.lights.windowDusk.intensity = 8 + daylight.daylight*22;
            const sweep = t * 0.25;
            club.lights.spotTarget.position.set(Math.sin(sweep) * 5.5, 0, Math.cos(sweep * 0.7) * 4);

            club.ball.rotation.y += dt * (reduced ? 0.15 : 0.45);
            club.secretCube.rotation.y += dt * 0.8;
            club.secretCube.rotation.x += dt * 0.4;
            club.secretCube.position.y = 0.42 + Math.sin(t * 2.2) * 0.06;

            for (const person of club.namedPeople) {
                const talking = ctx.talkId === person.id;
                if (talking && person.npc.kind !== "cat") {
                    const dx = p.x - person.obj.position.x;
                    const dz = p.z - person.obj.position.z;
                    person.obj.rotation.y = Math.atan2(dx, dz);
                } else if (person.id === "rexa" || person.id === "velma") {
                    person.obj.rotation.y = person.npc.facing || 0;
                }
                animateHuman(person.obj, t, {
                    mode: person.npc.anim || "idle",
                    bpm,
                    talking,
                });
            }
            if (crowdOn) {
                if (!outside) {
                    for (const d of club.dancers) if (d.visible) animateHuman(d, t, { mode: d.userData.mode || "dance", bpm });
                    for (const person of club.barCrowd || []) if (person.visible) animateHuman(person, t, { mode: person.userData.mode || "idle", bpm });
                    for (const person of club.loungeCrowd || []) if (person.visible) animateHuman(person, t, { mode: person.userData.mode || "idle", bpm: 96 });
                }
                clubQueue.update(t, p);
                for (const ped of city.peds) {
                    if (!ped.visible) continue;
                    if (Math.hypot(p.x - ped.position.x, p.z - ped.position.z) > 36) continue;
                    animateHuman(ped, t, { mode: "walk", bpm: 96 });
                }
                const shopSide = zone === "records" || zone === "pharmacy" || zone === "florist" || zone === "rivoli" || zone === "liquor" || zone === "barber" || (outside && p.z > 28);
                for (const person of city.shopCrowd || []) {
                    // Interior NPCs carry userData.room (their zone); diner/hotel ones only animate while you're in that room.
                    const room = person.userData.room;
                    const near = room === "diner" || room === "hotel" || room === "suite" ? room === zone : shopSide;
                    if (near && person.visible) animateHuman(person, t, { mode: person.userData.mode || "idle", bpm: 96 });
                }
                if (zone === "subway") {
                    for (const person of city.subwayCrowd || []) {
                        if (person.visible) animateHuman(person, t, { mode: person.userData.mode || "idle", bpm: 88 });
                    }
                }
            }

            const dancing = !!ctx.dancing;
            const beat = t * ((bpm || 128) / 60) * Math.PI * 2;
            poseHands(leftHand, rightHand, camera, dt, t, beat, dancing && !reduced, ctx.moving && !reduced);

            const laserSpeed = reduced ? 0.25 : 1;
            for (let i = 0; i < club.lasers.length; i++) {
                const L = club.lasers[i];
                L.mat.color.copy(i%2?sceneAccent:sceneColor);
                L.pivot.rotation.z = Math.sin(t * 0.7 * laserSpeed + L.phase) * 0.85;
                L.pivot.rotation.x = Math.cos(t * 0.55 * laserSpeed + L.phase * 1.3) * 0.7;
                L.mat.opacity = outside ? 0 : (reduced ? .012 : .038 + bass * .052) * look.laser;
            }
            for (let i = 0; i < club.washes.length; i++) {
                club.washes[i].opacity = outside ? 0.08 : (0.28 + bass * 0.45 + Math.sin(t * 6 + i) * 0.12) * look.laser;
                club.washes[i].color.copy(i % 2 ? sceneColor : sceneAccent);
            }
            club.updateLighting(dt, t, { bass, reduced, sceneColor, sceneAccent, zone, daylight: daylight.daylight });
            if (floorFlash > 0) floorFlash -= dt;
            if (zone === "club") {
                const FLOOR_N = 16;
                const FLOOR_COUNT = 256;
                for (let i = 0; i < FLOOR_COUNT; i++) {
                    const col = i % FLOOR_N;
                    const row = Math.floor(i / FLOOR_N);
                    const radius = Math.hypot(col-7.5, row-7.5);
                    const wave = .5 + .5 * Math.cos(radius * 1.12 - t * (reduced ? .28 : 2.1));
                    const pulse = .085 + .14 * ((row+col)%2) + wave * (.2 + (reduced ? 0 : .42 * bass));
                    _color.copy(sceneColor).lerp(sceneAccent, .06+.74*wave*wave);
                    _color.multiplyScalar(floorFlash > 0 && !reduced ? 1.1 : pulse*look.floor);
                    _color.b += .032;
                    club.floor.setColorAt(i, _color);
                }
                club.floor.instanceColor.needsUpdate = true;
            }

            if (bloomKick > 0) bloomKick -= dt;
            const drunkPulse = drunk && !reduced ? 0.22 + Math.sin(t * 1.3) * 0.08 : 0;
            bloom.threshold = outside ? 0.78 + sky.mix * 0.17 : 0.78;
            bloom.strength = reduced ? 0.05 : (outside ? 0.2 : zone === "club" ? 0.28 : 0.12) + (zone === "club" ? bass * 0.14 + bloomKick : 0) + drunkPulse;
            const drunkFov = drunk && !reduced ? Math.sin(t * 0.7) * 4 + Math.sin(t * 1.9) * 1.6 : 0;
            const targetFov = ctx.title ? 62 : baseFov + (reduced ? 0 : bass * 2.4 + bloomKick * 8) + drunkFov;
            if (Math.abs(camera.fov - targetFov) > 0.05) {
                camera.fov += (targetFov - camera.fov) * 0.18;
                camera.updateProjectionMatrix();
            }

            if (zone === "club" || zone === "lounge") {
                const pos = club.pGeo.attributes.position.array;
                for (let i = 0; i < pos.length / 3; i++) {
                    pos[i * 3 + 1] += club.pVel[i] * dt * (reduced ? 0.4 : 1);
                    pos[i * 3] += Math.sin(t * 0.4 + i) * dt * 0.08;
                    if (pos[i * 3 + 1] > 4.0) {
                        pos[i * 3 + 1] = 0.1;
                        pos[i * 3] = (Math.random() - 0.5) * 30;
                        pos[i * 3 + 2] = (Math.random() - 0.5) * 24;
                    }
                }
                club.pGeo.attributes.position.needsUpdate = true;
            }

            ledTick += dt;
            if (ledTick > 0.1) {
                club.drawLed(t, bass, ctx.clock);
                ledTick = 0;
            }

            pier.update(p,dt,{t,seconds:ctx.seconds,reduced,crowdOn,daylight:daylight.daylight,theme:ctx.pierTheme??0});
            tower.update(zone,p,{dt,t,seconds:ctx.seconds,reduced,crowdOn,daylight:daylight.daylight, ...ctx.broadcast});
            belmont.update(dt, t, p, zone === "plaza" && !outside, reduced, crowdOn, ctx.seconds ?? 22 * 3600);
            updateCity(city, dt, t, { outside, reduced, lampMul: look.lamp, rain: wx.rain, zone, position:p, camera });
            avenues.update(dt, t, { position: p, outside, obstacles: ctx.trafficObstacles || [] });
            streetLights.update(dt, t, { position: p, lampMul: look.lamp, outside, reduced });
            setNightLights(look.lamp);
            openWorld.update(dt, t, { seconds: ctx.seconds, position: p, lampMul: look.lamp, drawDistance: quality.drawDistance, reduced });
            fixtures.update(outside ? null : zone);
            optics.update(zone, outside, wx, look.daylight, t, reduced);
            reflections.update(look.daylight, outside, wx.wet * (optics.enabled && !quality.low ? .62 : 1), reduced ? 0 : t, reduced ? 0 : wx.rain);
            grade.uniforms.uTime.value = t;
            grade.setLook({ zone, outside, daylight: look.daylight, reduced, grain: quality.grain });
            if (gtao) gtao.enabled = !reduced;
            activities.update(dt,t,reduced,club.namedPeople);

            club.particles.visible = zone === "club" || zone === "lounge";
        },

        resize,
        get warmed() { return warm === "done"; },
        warmUp,
        dispose() { renderer.dispose(); },
        getFloorY,
        getZone,
    };
}
