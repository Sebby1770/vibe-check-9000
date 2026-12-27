import * as THREE from "three";
const tau = Math.PI * 2;
const randomSource = () => {
    let seed = 19541112;
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
};
function paint(w, h, fn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d"), w, h, randomSource());
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}
function disc(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
}
function line(g, x, y, u, v, c, width = 1) {
    g.strokeStyle = c;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
}
function text(g, title, x, y, size, color, width = 1000, family = "Georgia") {
    g.textAlign = "center";
    g.font = "bold " + size + "px " + family;
    g.fillStyle = color;
    g.fillText(title, x, y, width);
}
function pool(g, x, y, r, c) {
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, c);
    glow.addColorStop(1, c.slice(0, 7) + "00");
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// Paint a cylindrical waterfront. The river samples this same strip with a
// time-dependent offset for each wave crest, keeping the reflected lights aligned.
function harbor(g, w, h, rnd) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    for (const [u, c] of [
        [0, "#04091b"],
        [0.54, "#091733"],
        [0.77, "#183466"],
        [0.93, "#bc6870"],
        [1, "#ed9862"],
    ])
        sky.addColorStop(u, c);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) disc(g, rnd() * w, h - rnd() * 540, 0.2 + rnd() * 0.82, "#edfeffb0");
    for (let i = 0; i < 65; i++) {
        const x = rnd() * w,
            y = h - rnd() * 440;
        line(g, x - 2, y, x + 2, y, "#ffe8bf90");
        line(g, x, y - 3, x, y + 3, "#ffe8bf90");
    }
    g.save();
    g.translate(1670, h - 198);
    g.scale(0.52, 1);
    pool(g, 0, 0, 142, "#9cecff77");
    disc(g, 0, 0, 34, "#fff3cc");
    for (const [x, y, s] of [
        [-7, 19, 9],
        [14, 1, 6],
        [-18, 4, 5],
        [10, 15, 3],
        [9, -19, 6],
    ])
        disc(g, x, y, s, "#e6bea04f");
    g.restore();
    for (let i = 0; i < 74; i++) {
        g.save();
        g.translate(rnd() * w, h - 84 - rnd() * 190);
        g.scale(5, 0.26);
        pool(g, 0, 0, 18 + rnd() * 35, "#ac9fbd26");
        g.restore();
    }
    function tower(x, base, b, height, c, light, rate) {
        const y = base - height;
        g.fillStyle = c;
        g.fillRect(x, y, b, height);
        g.fillStyle = "#050c2a75";
        g.fillRect(x, y, b * 0.27, height);
        g.fillStyle = "#04021780";
        g.fillRect(x, y, b, 3);
        let step = 4 + rnd() * 2;
        for (let i = x + 2; i < x + b - 3; i += step) {
            g.fillStyle = "#ffc9740c";
            g.fillRect(i, y + 1, 2, height - 1);
            for (let j = y + 5; j < base - 2; j += 6) {
                const n = rnd();
                if (n > rate) continue;
                g.fillStyle = n < 0.09 ? "#ffe6ad" : light;
                g.fillRect(i, j, 2.25, 2.9);
            }
        }
    }
    for (let layer = 0; layer < 2; layer++)
        for (let x = -5; x < w;) {
            const b = 13 + rnd() * 35,
                y = h - 21 - layer * 5;
            tower(
                x,
                y,
                b,
                30 + rnd() ** 2 * (layer ? 115 : 175),
                layer ? "#1e2949" : "#404169",
                layer ? "#ffcd86bc" : "#ecbaa46f",
                0.32,
            );
            x += b * 0.8;
        }
    function crown(x, height, b, col) {
        let base = h - 41;
        pool(g, x, base - height, 110, col + "48");
        for (const [k, f] of [
            [1, 0.63],
            [0.72, 0.18],
            [0.5, 0.11],
            [0.29, 0.08],
        ]) {
            const d = b * k,
                l = height * f;
            tower(x - d / 2, base, d, l, "#111b34", "#f9bd70", 0.68);
            for (const s of [-1, 1])
                for (let j = 0; j < 2; j++) {
                    line(g, x + s * (d / 2 - j * 4), base - l, x + s * (d / 2 - j * 4), base - l + l * 0.73, col, 1.6);
                }
            base -= l;
            line(g, x - d / 2, base, x + d / 2, base, col, 2.7);
        }
        line(g, x, base, x, base - 33, col, 2);
        disc(g, x, base - 34, 2.4, "#ff5544");
        pool(g, x, base - 34, 10, "#ff3926a0");
    }
    for (const [x, h, b, c] of [
        [250, 206, 80, "#29eaea"],
        [987, 224, 69, "#ffc367"],
        [1430, 175, 88, "#bbd6ff"],
        [1815, 143, 58, "#49eddf"],
        [2010, 138, 65, "#ee9b57"],
        [2100, 180, 70, "#ffd48a"],
        [2476, 127, 55, "#51e3ec"],
        [2780, 209, 70, "#ffe5b0"],
        [3150, 191, 74, "#51e3ec"],
        [3580, 175, 82, "#ffa45f"],
    ])
        crown(x, h, b, c);
    for (let x = -7; x < w;) {
        const b = 24 + 67 * rnd();
        tower(x, h - 7, b, 24 + rnd() ** 2 * 75, "#10172c", "#ffa356", 0.45);
        x += b * 0.87;
    }
    // Suspension bridge across the western channel.
    const y = h - 53;
    for (let x = 2180; x < 2850; x++) {
        const f = (x - 2360) / 309,
            cy =
                f < 0
                    ? y - 137 * ((x - 2180) / 180) ** 1.65
                    : f > 1
                      ? y - 137 * ((2850 - x) / 181) ** 1.65
                      : y - 15 - 122 * (2 * f - 1) ** 2;
        if (cy < h - 3 && x % 14 === 0) line(g, x, cy, x, y, "#101c30", 2);
        if (x % 5 === 0) disc(g, x, cy, 1.65, "#ffdb99");
    }
    for (const x of [2360, 2669]) {
        for (const sign of [-1, 1]) {
            line(g, x + sign * 15, y - 143, x + sign * 15, h, "#0c1226", 10);
            line(g, x + sign * 15 - 3, y - 143, x + sign * 15 - 3, y - 57, "#fbad70", 2);
        }
        for (let i = 0; i < 7; i++) {
            const p = y - 132 + i * 17;
            line(g, x - 14, p, x + 14, p + 17, "#07132a", 3);
            line(g, x + 14, p, x - 14, p + 17, "#07132a", 3);
        }
        disc(g, x, y - 144, 3, "#ff473a");
        pool(g, x, y - 144, 12, "#ff6b2688");
    }
    line(g, 2180, y, 2920, y, "#0b172b", 10);
    for (let x = 2230; x < 2920; x += 13) disc(g, x, y - 4, 1.7, "#ffd990");
    g.fillStyle = "#0c1221";
    g.fillRect(0, h - 13, w, 13);
    for (let x = 0; x < w; x += 10 + rnd() * 20) {
        const c = rnd() > 0.7 ? "#73e8ff" : "#ffa462";
        disc(g, x, h - 8, 2, c);
        pool(g, x, h - 8, 11, c + "8b");
    }
}
export function nightWatch(scene, quality) {
    const sky = paint(quality.low ? 2048 : 4096, quality.low ? 512 : 1024, (g) => {
        if (quality.low) g.scale(0.5, 0.5);
        harbor(g, 4096, 1024, randomSource());
    });
    sky.wrapS = THREE.MirroredRepeatWrapping;
    const clock = { value: 0 };
    const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { sky: { value: sky }, clock },
        vertexShader: `
 varying vec3 ray;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   ray=p.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;
 }`,
        fragmentShader: `
 varying vec3 ray;
 uniform sampler2D sky;
 uniform float clock;
 float wave(vec2 uv){
    vec3 p=fract(uv.xyx*vec3(.1031,.104,.0973));
    p+=dot(p,p.yzx+33.0);return fract((p.x+p.y)*p.z);
 }
 float noise(vec2 p){
  vec2 q=floor(p),s=fract(p);s=s*s*(3.-2.*s);
  return mix(mix(wave(q),wave(q+vec2(1.,0.)),s.x),mix(wave(q+vec2(0.,1.)),wave(q+1.),s.x),s.y);
 }
 void main(){
  vec3 d=normalize(ray);
  float x=.5+.215*atan(d.x,-d.z),y=1.48*d.y+.044;
  vec3 col=texture2D(sky,vec2(x,clamp(y,0.,1.))).rgb*1.58;
  if(y<0.){
    float v=-y;
    vec2 uv=vec2(x*157.,sqrt(v)*300.);
    float n=noise(uv+vec2(clock*.52,-clock*1.5));
    float n2=noise(uv*vec2(1.5,2.2)+vec2(-clock,clock*.7));
    vec2 address=vec2(x+.009*(n-.5),max(.004,v*(n2*1.6+.17)+.04*(n-.5)));
    vec3 reflection=texture2D(sky,address,-3.5).rgb;
    col=vec3(.003,.019,.049)*(.36+n)+reflection*(.55+.77*n)*(1.-smoothstep(.06,.55,v));
  }
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
 `,
    });
    const panorama = new THREE.Mesh(new THREE.SphereGeometry(210, 32, 20), mat);
    panorama.renderOrder = -1;
    scene.add(panorama);
    const tide = (t) => (clock.value = t);
    tide.dispose = () => sky.dispose();
    return tide;
}
export function bridgeArt() {
    const label = (title, bg = "#192129", fg = "#ffd684") =>
        paint(512, 96, (g, w, h) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.strokeStyle = fg;
            g.lineWidth = 3;
            g.strokeRect(5, 5, w - 10, h - 10);
            text(g, title, 256, 69, 62, fg, 463, "Arial");
        });
    const floor = paint(1024, 1024, (g, w, h, r) => {
        for (let x = 0; x < w; x += 32) {
            g.fillStyle = ["#855035", "#995331", "#ac6b3e", "#915635"][Math.floor(r() * 4)];
            g.fillRect(x, 0, 31, h);
            for (let j = 0; j < 300; j++) {
                g.fillStyle = j % 2 ? "#130f141e" : "#fdb56511";
                g.fillRect(x + 31 * r(), h * r(), 0.65, 120 * r());
            }
            for (let z = (x * 43) % 200; z < h; z += 256) line(g, x, z, x + 31, z, "#361f24", 1.5);
        }
        const v = g.createRadialGradient(512, 448, 32, 512, 512, 594);
        v.addColorStop(0, "#27132011");
        v.addColorStop(1, "#271320bd");
        g.fillStyle = v;
        g.fillRect(0, 0, w, h);
        for (const x of [184, 840]) {
            pool(g, x, 320, 230, "#ffd08866");
            pool(g, x, 672, 320, "#faa16240");
        }
        g.translate(w * 0.5, 749);
        for (let i = 0; i < 32; i++) {
            line(g, 0, -139, 0, -132, i % 4 ? "#dca360" : "#fff0b9", 2);
            if (i % 4 === 0) {
                g.beginPath();
                g.moveTo(-10, -17);
                g.lineTo(0, -125);
                g.lineTo(11, -17);
                g.fillStyle = "#f8cd81";
                g.fill();
            }
            g.rotate(tau / 32);
        }
        for (const r of [131, 142, 152]) {
            g.beginPath();
            g.arc(0, 0, r, 0, tau);
            g.strokeStyle = "#ffc875";
            g.lineWidth = 1.9;
            g.stroke();
        }
    });
    const map = paint(1024, 676, (g, w, h, r) => {
        g.fillStyle = "#bdd4bf";
        g.fillRect(0, 0, w, h);
        for (const shore of [0, 1]) {
            g.save();
            g.translate(shore * w, shore * h);
            if (shore) g.rotate(Math.PI);
            g.beginPath();
            g.moveTo(0, 0);
            for (let y = -10; y <= h + 8; y += 6) g.lineTo(270 + y * 0.124 + Math.sin(y * 0.015) * 56 + 15 * r(), y);
            g.lineTo(0, h);
            g.closePath();
            g.fillStyle = "#f2d399";
            g.fill();
            g.strokeStyle = "#614729";
            g.lineWidth = 4;
            g.stroke();
            g.clip();
            g.rotate(-0.21);
            for (let i = -60; i < 760; i += 11) line(g, -190, i, 430, i, "#965a3688", 2);
            for (let i = -160; i < 400; i += 28) line(g, i, 0, i, 800, "#965a3666", 4);
            g.restore();
        }
        g.strokeStyle = "#415a6377";
        g.lineWidth = 1;
        for (let i = 0; i < w; i += 60) {
            line(g, i, 0, i, h, "#40556355");
            line(g, 0, i, w, i, "#40556355");
        }
        for (let i = 0; i < 360; i++) text(g, (3 + ~~(r() * 52)).toString(), r() * w, r() * h, 11, "#23353597");
        g.save();
        g.translate(740, 436);
        for (let i = 0; i < 36; i++) {
            line(g, 0, 0, 0, -(i % 3 ? 91 : 133), "#273a4980", 1.4);
            g.rotate(tau / 36);
        }
        for (let i = 1; i <= 3; i++) {
            g.beginPath();
            g.arc(0, 0, 31 * i, 0, tau);
            g.stroke();
        }
        g.restore();
        g.setLineDash([14, 7]);
        line(g, 560, 676, 423, 400, "#ab2d27", 5);
        line(g, 423, 400, 512, 164, "#ab2d27", 5);
        g.fillStyle = "#ffdfa6";
        g.fillRect(25, 26, 362, 116);
        g.strokeStyle = "#162334";
        g.setLineDash([]);
        g.lineWidth = 3;
        g.strokeRect(29, 30, 354, 108);
        text(g, "NEW YORK HARBOR", 205, 81, 32, "#162334");
        text(g, "S   •   S      M A R I G O L D", 205, 118, 19, "#162334");
    });
    const gauge = paint(256, 256, (g, w, h) => {
        disc(g, 128, 128, 127, "#422721");
        disc(g, 128, 128, 120, "#ffd47e");
        disc(g, 128, 128, 111, "#ffeca8");
        g.translate(128, 128);
        g.rotate(-2.25);
        for (let j = 0; j <= 40; j++) {
            line(g, 0, -102, 0, j % 5 ? -94 : -80, "#232f33", j % 5 ? 2 : 5);
            g.rotate(0.1125);
        }
        g.resetTransform();
        text(g, "R P M", 128, 183, 23, "#46291d");
        line(g, 107, 160, 181, 47, "#cd2614", 6);
        disc(g, 128, 128, 12, "#222832");
    });
    const order = paint(512, 512, (g, w, h) => {
        disc(g, 256, 256, 256, "#51351e");
        disc(g, 256, 256, 245, "#fce6b5");
        disc(g, 256, 256, 217, "#151939");
        disc(g, 256, 256, 95, "#f3d5a1");
        g.translate(256, 256);
        for (let i = -4; i <= 4; i++) {
            g.save();
            g.rotate((i * tau) / 10);
            g.beginPath();
            g.moveTo(0, 0);
            g.arc(0, 0, 216, -0.31 - Math.PI / 2, 0.31 - Math.PI / 2);
            g.fillStyle = i === 0 ? "#27303a" : i < 0 ? "#a82a27" : "#045844";
            g.fill();
            line(g, 0, -237, 0, -218, "#452816", 5);
            text(g, ["STOP", "SLOW", "HALF", "FULL", "STAND"][Math.abs(i)], 0, -157, 25, "#ffe4a7", 78, "Arial");
            g.restore();
        }
        disc(g, 0, 0, 121, "#e2c49e");
        disc(g, 0, 0, 108, "#ffedc2");
        text(g, "AHEAD", 62, 6, 20, "#05463b");
        text(g, "ASTERN", -61, 6, 19, "#8c2c22");
        text(g, "1954", 0, 184, 29, "#fff4c7");
    });
    const radar = paint(512, 512, (g, w, h, r) => {
        g.fillStyle = "#032a25";
        g.fillRect(0, 0, w, h);
        g.translate(256, 256);
        for (let j = 1; j <= 5; j++) {
            g.strokeStyle = "#59ffb4aa";
            g.lineWidth = j === 5 ? 5 : 1.8;
            g.beginPath();
            g.arc(0, 0, j * 48, 0, tau);
            g.stroke();
        }
        for (let j = 0; j < 72; j++) {
            line(g, 0, -245, 0, j % 6 ? -230 : 0, "#5dfcaab0", 1.5);
            g.rotate(tau / 72);
        }
        for (let k = 0; k < 18; k++) {
            const x = r() * 325 - 160,
                y = r() * 320 - 160;
            pool(g, x, y, 14, "#51ff9fba");
            disc(g, x, y, 3, "#8cffbf");
        }
    });
    const scan = paint(256, 256, (g) => {
        g.translate(128, 128);
        for (let i = 0; i < 100; i++) {
            line(g, 0, 0, 0, -120, "rgba(50,255,126," + (i === 99 ? 1 : i * 0.003) + ")", 2);
            g.rotate(0.014);
        }
    });
    const shade = paint(128, 128, (g) => {
        const fade = g.createRadialGradient(64, 64, 14, 64, 64, 64);
        fade.addColorStop(0, "#080411");
        fade.addColorStop(0.4, "#0a0410b0");
        fade.addColorStop(1, "#0c061200");
        g.fillStyle = fade;
        g.fillRect(0, 0, 128, 128);
    });
    return { label, floor, map, gauge, order, radar, scan, shade };
}
