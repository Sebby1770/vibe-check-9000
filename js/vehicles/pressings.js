/* A spinning wheel uses one draw. The tyre, rim and dished hub have depth, but
   the small stampings and fasteners live in a shared face-on lacquer map. */
import * as THREE from "three";

function disc(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.translate(size / 2, size / 2);
    const circle = (r, fill, x = 0, y = 0) => {
        g.beginPath();
        g.arc(x, y, r, 0, 2 * Math.PI);
        g.fillStyle = fill;
        g.fill();
    };
    draw(g, circle);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

function wheelFinish(style) {
    const steel = style === "steel",
        spoke = style === "wire",
        ink = "#111721",
        alloy = "#b6bbc0",
        ivory = "#fff5df",
        insert = steel ? "#253e43" : spoke ? "#551924" : style === "cab" ? "#ffb334" : "#911b18";
    return disc(384, (g, circle) => {
        const radial = (n, draw) => {
            g.save();
            for (let i = 0; i < n; i++) {
                draw(i);
                g.rotate((2 * Math.PI) / n);
            }
            g.restore();
        };
        // Small raised bars on the tread shoulder and a stepped sidewall.
        g.fillStyle = "#141417";
        g.fillRect(-192, -192, 384, 384);
        circle(188, "#242329");
        g.fillStyle = "#101015";
        radial(88, () => g.fillRect(-2, -187, 4, 9));
        circle(176, "#101014");
        circle(173, "#28272a");
        circle(168, "#18171a");
        circle(159, steel ? "#27292b" : ivory);
        circle(154, steel ? "#17171b" : "#f7eddb");
        circle(steel ? 151 : 128, "#14171d");
        circle(120, "#fffbe7");
        circle(116, "#6c7783");
        circle(112, insert);
        circle(103, ink);
        circle(99, alloy);
        circle(97, steel ? insert : ink);
        radial(spoke ? 40 : steel ? 8 : 18, () => {
            if (spoke) {
                for (const a of [-0.51, 0.51]) {
                    g.save();
                    g.translate(0, -96);
                    g.rotate(a);
                    g.fillStyle = ivory;
                    g.fillRect(-1.6, 0, 3.2, 63);
                    g.restore();
                }
            } else {
                g.fillStyle = steel ? "#11151a" : alloy;
                g.beginPath();
                g.roundRect(-10, -96, 20, 38, 8);
                g.fill();
                g.fillStyle = steel ? "#4e5b61" : ivory;
                g.fillRect(-7, -92, 4, 23);
            }
        });
        circle(steel || spoke ? 56 : 78, "#76838b");
        circle(steel || spoke ? 53 : 74, ivory);
        circle(steel || spoke ? 47 : 69, "#586773");
        circle(steel || spoke ? 44 : 64, "#e9e3d4");
        if (steel) radial(6, () => {
            circle(8, ink, 0, -61);
            circle(6, alloy, 0, -61);
        });
        circle(35, ink);
        circle(31, "#ecc07f");
        circle(27, insert);
        g.fillStyle = ivory;
        g.fillRect(-21, -5, 42, 4);
        g.fillRect(-15, 2, 30, 4);
        g.fillRect(-9, 9, 18, 3);
    });
}

export function wheelSet() {
    // Keep the reverse face matte. All four styles share the rolled profile.
    const section = [
        [0.24, -0.099], [0.416, -0.097], [0.451, -0.061], [0.452, 0.064],
        [0.427, 0.1], [0.393, 0.119], [0.28, 0.124], [0.269, 0.143],
        [0.244, 0.148], [0.213, 0.122], [0.158, 0.158], [0.09, 0.188], [0, 0.194],
    ].map(([r, z]) => new THREE.Vector2(r, z));
    const geo = new THREE.LatheGeometry(section, 28).rotateX(Math.PI / 2);
    const { position: p, uv } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
        const d = p.getZ(i) < 0 ? 2 * Math.hypot(p.getX(i), p.getY(i)) : 0.92;
        uv.setXY(i, 0.5 + p.getX(i) / d, 0.5 + p.getY(i) / d);
    }
    const result = {};
    for (const style of ["steel", "wire", "cab", "touring"]) {
        const map = wheelFinish(style);
        const material = new THREE.MeshStandardMaterial({
            map, metalness: 0.36, roughness: 0.29,
            emissiveMap: map, emissive: 0x46434a,
        });
        result[style] = new THREE.Mesh(geo, material);
    }
    return result;
}

// Ribbed glass over a parabolic reflector. Using the same monochrome lens
// for every bulb keeps brake and headlight colour animation independent.
export function sealedBeam() {
    return disc(192, (g, circle) => {
        g.fillStyle = "#292929";
        g.fillRect(-96, -96, 192, 192);
        circle(95, "#e4e4e4");
        circle(90, "#727272");
        const fan = g.createRadialGradient(-9, -28, 0, 0, 0, 92);
        fan.addColorStop(0, "#ffffff");
        fan.addColorStop(0.55, "#dedede");
        fan.addColorStop(1, "#888888");
        circle(85, fan);
        g.clip();
        for (let x = -80; x <= 80; x += 10) {
            g.fillStyle = "#ffffff80";
            g.fillRect(x, -90, 3, 180);
            g.fillStyle = "#13131350";
            g.fillRect(x + 5, -90, 2, 180);
        }
        for (const y of [-41, 41]) {
            g.fillStyle = "#ffffff90";
            g.fillRect(-90, y, 180, 5);
        }
        circle(23, "#ffffffbb");
        circle(11, "white");
    });
}
