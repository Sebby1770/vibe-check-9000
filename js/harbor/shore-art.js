import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";

// 16 bays x 16 floors per tile. Keep the three parts of the facade in
// separate channels so daylight can replace room light with reflected sky.
function masonry(type) {
    const map = artwork(512, 768, (g, w, h, random) => {
        function paint(x, y, w, h, stone, glass = 0, bulb = 0) {
            g.fillStyle = `rgb(${stone},${glass},${bulb})`;
            g.fillRect(x, y, w, h);
        }
        paint(0, 0, w, h, 130);
        for (let y = 0; y < h; y += 48) {
            const row = random();
            for (let x = 0; x < w; x += 32) {
                const level = 140 + Math.floor(30 * random());
                const lamp = random() < 0.24 + row * 0.52 ? Math.floor(60 + 195 * random()) : 0;
                const gleam = Math.floor(72 + 110 * random());
                if (type === 2) {
                    // Dark brick, double-height sash windows, projecting stone sills.
                    for (let j = 0; j < 16; j++)
                        for (let k = 0; k < 4; k++)
                            paint(x + k * 8 + (j % 2) * 4, y + j * 3, 7, 2, level + Math.floor(random() * 42));
                    paint(x + 3, y + 5, 26, 39, 45);
                    paint(x + 4, y + 4, 24, 38, 203);
                    paint(x + 5, y + 5, 22, 36, 0, gleam, lamp);
                    for (let i = 0; i < 3; i++) paint(x + 5, y + 13 + i * 9, 22, 1, 42);
                    for (let i = 0; i < 2; i++) paint(x + 12 + i * 7, y + 5, 1, 36, 44);
                    paint(x + 3, y + 41, 26, 2, 245);
                } else {
                    const left = type === 0 ? 8 : 2;
                    paint(x, y, 32, 48, level);
                    paint(x + left - 2, y, 36 - left * 2, 48, 54);
                    paint(x + left - 1, y + 7, 34 - left * 2, 34, 23);
                    paint(x + left, y + 9, 32 - left * 2, 29, 0, gleam, lamp);
                    paint(x + left, y + 8, 32 - left * 2, 3, 12, gleam * 0.3, lamp * 0.35);
                    paint(x + left, y + 23, 32 - left * 2, 1, 45);
                    paint(x + 15, y + 9, 1, 29, 59);
                    if (type === 0) {
                        paint(x + 1, y, 2, 48, 217);
                        paint(x + 27, y, 3, 48, 102);
                    } else {
                        paint(x, y + 2, 32, 4, 192);
                        paint(x, y + 6, 32, 1, 49);
                        paint(x, y + 42, 32, 4, 114);
                    }
                }
                if (lamp && random() < 0.42) {
                    const dropped = Math.floor(random() * 18);
                    paint(x + 8, y + 10, 16, dropped, 16, 40, lamp * 0.38);
                }
            }
        }
    });
    // The image holds material parameters, not display colours.
    map.colorSpace = THREE.NoColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return map;
}

export function facade(type, daylight) {
    return new THREE.ShaderMaterial({
        name: "North River • masonry",
        uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), facade: { value: masonry(type) }, daylight },
        vertexColors: true,
        fog: true,
        vertexShader: `
            varying vec3 wall;
            varying vec2 tile;
            varying float elevation;
            varying float face;
            #include <fog_pars_vertex>
            void main(){
                wall=color;
                tile=uv;
                elevation=position.y;
                vec3 outward=mat3(modelMatrix)*normal;
                face=.68+.32*dot(outward,normalize(vec3(.54,.18,.65)));
                vec4 mvPosition = modelViewMatrix * vec4(position,1.);
                gl_Position = projectionMatrix * mvPosition;
                #include <fog_vertex>
            }
        `,
        fragmentShader: `
            varying vec3 wall;
            varying vec2 tile;
            varying float elevation;
            varying float face;
            uniform float daylight;
            uniform sampler2D facade;
            #include <fog_pars_fragment>
            void main(){
                vec3 pattern=texture2D(facade,tile).rgb;
                vec3 sky=mix(vec3(.018,.038,.067),vec3(.19,.31,.43),daylight);
                float height=smoothstep(2.,55.,elevation);
                vec3 stone=wall*mix(vec3(.094,.119,.165),vec3(1.35,1.35,1.30),daylight);
                vec3 base=(stone*pattern.r+sky*pattern.g)*face*(.61+.53*height);
                // Older tungsten offices and cooler white fluorescent floors.
                float cool=smoothstep(.97,1.46,wall.b/(wall.r+.001));
                vec3 light=mix(vec3(1.,.36,.09),vec3(1.,.82,.52),step(.72,pattern.b));
                light=mix(light,vec3(.46,.77,1.),cool*.86);
                float strength=pattern.b*mix(1.85,.04,daylight)*(1.-.40*cool);
                gl_FragColor=vec4(base+light*strength,1.);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
                #include <fog_fragment>
            }
        `,
    });
}

// Painted signs share a single backing and use individual rows of one sheet.
export const signs = [
    ["BLUEBIRD", "MOTOR WORKS", "#62fff1"],
    ["HUDSON", "COLD STORAGE", "#ff7955"],
    ["RIVERSIDE", "HOTEL", "#ffbd67"],
    ["CANARY", "SUGAR REFINING CO.", "#ffdb68"],
    ["MERIDIAN", "BROADCASTING", "#86dbff"],
    ["NORTH RIVER", "FERRY TERMINAL", "#f89e75"],
    ["THE EMERALD", "S U P P E R   C L U B", "#69ffd5"],
    ["ORION", "COFFEE & SPICES", "#ffa25c"],
];
export function lettering() {
    return artwork(768, 192 * signs.length, (g, w, h) => {
        signs.forEach(([name, tag, c], i) => {
            g.save();
            g.translate(0, 192 * i);
            g.fillStyle = i % 2 ? "#38202a" : "#122432";
            g.fillRect(0, 0, w, 192);
            g.strokeStyle = c;
            g.lineWidth = 3;
            g.strokeRect(8, 8, w - 16, 176);
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillStyle = c;
            g.shadowColor = c;
            g.shadowBlur = 12;
            g.font = `bold 96px "${i === 2 || i === 6 ? "Limelight" : "Big Shoulders Display"}", sans-serif`;
            g.fillText(name, w / 2, 70, w - 42);
            g.fillStyle = "#fff3bb";
            g.shadowBlur = 5;
            g.font = 'bold 37px "Barlow Condensed",sans-serif';
            g.fillText(tag, w / 2, 148, w - 96);
            g.fillStyle = c;
            for (const x of [46, 722]) {
                g.beginPath();
                g.moveTo(x, 128);
                g.lineTo(x + 15, 147);
                g.lineTo(x, 166);
                g.lineTo(x - 15, 147);
                g.fill();
            }
            g.restore();
        });
    });
}
