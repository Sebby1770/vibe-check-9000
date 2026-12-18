// Four original illustrations share one sheet. Draw the lettering separately so
// the station cards and the upright playbills can use the same unlettered art.
import * as THREE from "three";

const prints = [
    ["VELMA", "THE LATE SET", "Velvet Tuesday", "#103738", "#ffdfa2"],
    ["BLUE HOUR", "EVERY FRIDAY", "The Uptown Five", "#1a2342", "#ffad58"],
    ["ATLANTIC", "SAIL FROM PIER 47", "Ocean Lines", "#eecc8a", "#10383a"],
    ["MIDTOWN", "CIRCLE 7-7000", "Checker Cab Co.", "#0c203c", "#ffd569"],
];
let master;
export function printMaterial(index, upright = false) {
    if (!master) {
        master = new Image();
        master.src = new URL("../assets/art/midtown-prints.webp", import.meta.url).href;
    }
    const [title, line, name, bg, ink] = prints[index];
    const c = document.createElement("canvas");
    c.width = upright ? 512 : 800;
    c.height = upright ? 752 : 512;
    const g = c.getContext("2d");
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const x = upright ? 256 : 600, y = upright ? 565 : 224;
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = g.fillStyle = ink;
    g.lineWidth = 3;
    g.strokeRect(13, 13, c.width - 26, c.height - 26);
    g.textAlign = "center";
    g.font = "bold 70px Georgia, serif";
    g.fillText(title, x, y, upright ? 430 : 312);
    g.font = "italic 42px Georgia, serif";
    g.fillText(name, x, y + 64, 305);
    g.fillRect(x - 65, y + 90, 130, 3);
    g.font = "bold 24px sans-serif";
    g.fillText(line, x, y + 134, 300);
    const paint = () => {
        const size = upright ? 450 : 402;
        g.drawImage(master, (index % 2) * 512 + 2, (index >> 1) * 512 + 2, 508, 508, 31, upright ? 31 : 55, size, size);
        map.needsUpdate = true;
    };
    if (master.naturalWidth) paint();
    else master.addEventListener("load", paint, { once: true });
    return new THREE.MeshBasicMaterial({ map, color: 0xeaded1 });
}
