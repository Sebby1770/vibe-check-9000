// A one-reel picture for the Royal. Every cut uses the projection clock,
// including the stride, wheel rotation and the splice at the end of the reel.
export const DURATION = 60;
const { sin, cos, PI, floor } = Math;
const ink = "#0a1023",
    midnight = "#15233f",
    paper = "#fff1bd",
    brass = "#ffb851",
    red = "#ff4432";
const wrap = (x, n) => x - n * floor(x / n);
const rand = (n) => wrap(sin(n * 17.93 + 6) * 15842, 1);
const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
function ease(x, a, b) {
    let u = ramp(x, a, b);
    return u * u * (3 - 2 * u);
}

export function createExpress(canvas) {
    const g = canvas.getContext("2d");
    const scale = canvas.width / 1024;

    function at(x, y, sx = 1, sy = sx, angle = 0) {
        g.save();
        g.translate(x, y);
        g.scale(sx, sy);
        if (angle) g.rotate(angle);
    }
    function end() {
        g.restore();
    }
    function rect(c, x, y, w, h) {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
    }
    function oval(c, x, y, w, h = w, angle = 0) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x, y, w, h, angle, 0, 2 * PI);
        g.fill();
    }
    function path(points) {
        g.beginPath();
        for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    }
    function poly(c, ...p) {
        path(p);
        g.closePath();
        g.fillStyle = c;
        g.fill();
    }
    function line(c, w, ...p) {
        path(p);
        g.lineWidth = w;
        g.strokeStyle = c;
        g.stroke();
    }
    function grad(y, h, ...colors) {
        const brush = g.createLinearGradient(0, y, 0, y + h);
        colors.forEach((c, i) => brush.addColorStop(i / (colors.length - 1), c));
        return brush;
    }
    function halo(c, x, y, r) {
        const brush = g.createRadialGradient(x, y, 0, x, y, r);
        brush.addColorStop(0, c);
        brush.addColorStop(1, c.slice(0, 7) + "00");
        rect(brush, x - r, y - r, r * 2, r * 2);
    }
    function star(x, y, r, c = paper) {
        poly(
            c,
            x,
            y - r * 1.6,
            x + r * 0.23,
            y - r * 0.23,
            x + r,
            y,
            x + r * 0.23,
            y + r * 0.23,
            x,
            y + r * 1.6,
            x - r * 0.23,
            y + r * 0.23,
            x - r,
            y,
            x - r * 0.23,
            y - r * 0.23,
        );
    }
    function title(text, x, y, size, color, width = 980, font = "Limelight, Georgia, serif") {
        g.fillStyle = color;
        g.font = `${size}px ${font}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(text, x, y, width);
    }

    // The three planes scroll at different rates. Seed the lilac silhouettes
    // by block number so lit rooms stay in their windows as the camera pans.
    function city(t, travel = 0, base = 395, moonX = 743, moonY = 140, moonR = 90) {
        rect(grad(0, base, "#10162e", "#176387", "#f38768", "#ffcc78"), 0, 0, 1024, 512);
        for (let n = 0; n < 85; n++) {
            const x = wrap(rand(n) * 1024 - travel * 0.006, 1024),
                y = rand(n + 100) * 235;
            if (n % 9 === 0) star(x, y, 2 + sin(t * 3 + n));
            else rect("#fff8d4be", x, y, 1.6, 1.6);
        }
        halo("#ffeb98bb", moonX, moonY, moonR * 2.25);
        oval(grad(moonY - moonR, moonR * 2, "#ffffe1", "#ffcd81"), moonX, moonY, moonR);
        for (let i = 0; i < 7; i++) {
            const x = wrap(i * 633 - t * (8 + i) - travel * 0.04, 1650) - 390,
                y = 73 + rand(i) * 199;
            poly("#ffcc9f66", x - 49, y + 2, x + 64, y - 4, x + 88, y - 14, x + 140, y - 10, x + 150, y - 5, x + 330, y + 1);
        }
        for (let layer = 0; layer < 3; layer++) {
            const dx = travel * [0.09, 0.23, 0.48][layer];
            const width = [39, 68, 90][layer],
                c = ["#944f60", "#432e51", "#151c34"][layer];
            for (let n = floor(dx / width) - 1, x = n * width - dx; x < 1030; n++, x += width) {
                const k = n + layer * 89,
                    w = width * (0.65 + 0.39 * rand(k));
                const spire = layer === 1 && wrap(n, 8) === 2;
                const y = base - (spire ? 208 : 32 + rand(k + 200) * (165 - layer * 37)) + layer * 12;
                const left = x + 4;
                if (spire) {
                    rect(c, x + w * 0.2, y - 41, w * 0.6, 45);
                    rect(c, x + w * 0.32, y - 61, w * 0.36, 25);
                    rect(c, x + w * 0.45, y - 99, w * 0.1, 49);
                    for (let j = 0; j < 4; j++) rect(brass, x + w * (0.26 + 0.14 * j), y - 36, 2, 27);
                    star(x + w * 0.5, y - 99, 3.8);
                } else rect(c, x + 8, y - 13, w * 0.42, 16);
                rect(c, x, y, w, 520 - y);
                rect("#ffb56447", x + w - 4, y, 4, 520 - y);
                if (layer > 0)
                    for (let j = 0; j < 5; j++) {
                        const row = y + 10 + j * 19;
                        for (let a = 0; a < 4; a++)
                            if (rand(k * 64 + j * 4 + a) > 0.53)
                                rect(layer === 1 ? "#ffbb6baf" : "#ffb35fa8", left + w * 0.22 * a, row, w * 0.12, 7);
                    }
            }
        }
    }
    function viaduct(travel, y = 404) {
        rect(ink, 0, y, 1024, 520 - y);
        rect(brass, 0, y, 1024, 4);
        for (let x = -wrap(travel, 80); x < 1024; x += 80) {
            rect(midnight, x, y + 10, 62, 8);
            line("#233052", 7, x, y + 31, x + 40, y + 88, x + 80, y + 31);
        }
        rect("#394259", 0, y + 24, 1024, 5);
    }

    function wheel(x, y, r, distance) {
        at(x, y, 1, 1, distance / r);
        oval("#dc863e", 0, 0, r);
        oval(ink, 0, 0, r - 4);
        for (let i = 0; i < 6; i++) {
            g.rotate(PI / 6);
            rect("#446580", 4 - r, -2, r * 2 - 8, 4);
        }
        oval("#d25339", 0, 0, r * 0.41);
        oval("#ffaf4a", 0, 0, r * 0.22);
        end();
    }
    function passenger(x, y, k) {
        const color = k % 2 ? "#492442" : "#2d2443";
        const height = rand(k + 64) * 8;
        oval(color, x, y - height, 7, 8);
        oval(color, x - 2, y + 19 - height * 0.5, 11, 14);
        if (k % 3 === 0) {
            rect(color, x - 12, y - height - 4, 24, 3);
            rect(color, x - 6, y - height - 12, 13, 9);
        } else if (k % 3 === 1) oval(color, x - 5, y - height, 6, 10);
    }
    function steam(t) {
        for (let j = 33; j >= 0; j--) {
            const life = wrap(t + j * 0.087, 2.96);
            const x = 376 - life * 283;
            const y = -182 - life * 76 - 18 * sin(life * 2 + j);
            const radius = 21 + life * 37;
            g.globalAlpha = 0.86 * (1 - life / 2.96);
            oval(grad(y - radius, 2 * radius, "#fff8cc", "#fa997e", "#9c5361"), x, y, radius * 1.48, radius);
        }
        g.globalAlpha = 1;
    }
    // Driver crank pins and the coupling bar share their phase. Distance
    // is in drawing units, before the shot's camera magnification.
    function engine(t, distance) {
        steam(t);
        rect(ink, -58, -46, 543, 34);
        for (const x of [-26, 24, 399, 449]) wheel(x, -23, 23, distance);
        for (const x of [91, 172, 253, 334]) wheel(x, -40, 40, distance);
        const a = distance / 40,
            y = -40 + 21 * sin(a),
            x = 21 * cos(a);
        line("#d35933", 12, 91 + x, y, 334 + x, y);
        line(paper, 3, 91 + x, y - 4, 334 + x, y - 4);
        line("#d4ba94", 7, 253 + x, y, 396, -39);
        for (const p of [91, 172, 253, 334]) oval(paper, p + x, y, 5);
        rect(ink, -62, -187, 161, 123);
        rect("#486b84", -70, -194, 176, 9);
        rect(brass, -67, -184, 165, 4);
        for (let j = 0; j < 2; j++) rect(grad(-156, 45, brass, paper), -45 + j * 70, -163, 56, 50);
        passenger(52, -129, 3);
        rect("#2d2443", 24, -114, 61, 11);
        line(brass, 2, -41, -106, 63, -106);
        poly(ink, 295, -117, 345, -177, 416, -177, 425, -110);
        rect("#526779", 336, -185, 85, 10);
        rect(ink, 184, -163, 61, 35);
        oval(ink, 214, -161, 31, 18);
        const jacket = grad(-148, 89, "#8daad0", "#35526a", "#162139", ink);
        oval(jacket, 397, -99, 62, 49);
        rect(jacket, 76, -148, 320, 97);
        rect(paper, 94, -137, 327, 4);
        for (const x of [121, 187, 253, 319, 385]) {
            rect("#1e293b", x, -148, 6, 51);
            rect("#9cacaf", x, -147, 2, 49);
        }
        rect("#cc3825", -57, -93, 511, 17);
        rect(brass, -59, -96, 515, 4);
        rect(ink, -55, -71, 516, 6);
        rect(ink, -35, -102, 111, 32);
        title("1204", 21, -84, 25, paper, 83);
        for (let j = 0; j < 21; j++) oval(brass, 103 + j * 15, -84, 2);
        oval("#ae3728", 426, -99, 22, 43);
        oval(ink, 426, -99, 18, 38);
        oval(brass, 451, -110, 15, 18);
        poly(red, 450, -68, 471, -68, 514, -4, 486, -4);
        for (let j = 0; j < 4; j++) line("#c97c42", 4, 449, -56 + j * 15, 473 + 9 * j, -56 + j * 15);
        poly("#fff3ac61", 457, -122, 1490, -310, 1490, 98, 458, -100);
        halo("#ffc759fa", 461, -110, 99);
        oval("#fffbd7", 459, -110, 10, 14);
    }

    // Animate a compressing hind leg and a reaching forepaw in silhouette.
    // A negative scale mirrors the second cat, which wears a blue collar.
    function cat(t, white = false, stride = 0, flight = 0, close = 0) {
        const c = white ? grad(-81, 81, "#fff6c9", "#ffdda1", "#f4a266") : ink,
            accent = white ? "#08557e" : red;
        const blink = wrap(t + (white ? 1.2 : 0), 3.48) < 0.13;
        const pulse = sin(4 * t) * 1.3;
        const run = Math.max(stride, flight),
            h = run * (-6 + 5 * sin(20 * t)) + flight * 7;
        const fx = 17 + 9 * run,
            fy = -59 + h + pulse + run * 14;
        const flick = sin(4 * t);
        g.beginPath();
        g.moveTo(-6, -15 + h);
        if (close > 0) g.bezierCurveTo(-95, -6, -54, -91 + flick * 6, -38, -60);
        else g.bezierCurveTo(-57, -2 + h, -51 - 28 * run, -67 + flick * 15 + h, -65 - 30 * run, -39 + flick * 22 + h);
        g.strokeStyle = c;
        g.lineWidth = 10;
        g.stroke();
        for (const side of [-1, 1]) {
            const foot = run * (sin(20 * t + side) * 19 + 20 * flight);
            const lift = run * (5 + 5 * cos(20 * t + side) + flight * 7);
            line(c, 10, 10 + 8 * run, -28 + h, 14 + foot * 0.7, -18 + h, 13 + foot, -5 - lift, 17 + foot, -5 - lift);
            line(c, 11, -13, -24 + h, -8 - 7 * run, -14 + h, -16 - foot, -5 - lift, -12 - foot, -5 - lift);
        }
        oval(c, -2, -24 + h, 22 + run * 8, 16);
        oval(c, 6, -31 + h, 16, 21, -0.62);
        if (run < 1) oval(c, -8, -14 + h, 17, 14);
        at(fx, fy, 1, 1, -0.06 + close * 0.14);
        poly(c, -20, -5, -23, -28, -3, -16, 5, -16, 20, -27, 20, 3);
        oval(c, 0, 0, 22, 19);
        poly(c, 14, -2, 25, 3, 14, 10);
        if (!white) line("#ffd193", 1.45, -20, -6, -23, -28, -3, -16, 5, -16, 20, -27, 20, -4);
        poly(white ? "#f0a273" : "#c95745", -16, -13, -19, -21, -8, -14);
        for (const eye of [-3, 13]) {
            oval(white ? midnight : brass, eye, -2, 5, blink ? 1 : 6);
            if (!blink) oval(white ? "#7cefea" : ink, eye + 2, -2, 1.4, 4);
        }
        poly("#f78270", 4, 4, 10, 4, 7, 7);
        for (const dy of [-2, 2]) {
            line(c, 1.6, -13, 6, -34, 6 + dy * 2);
            line(c, 1.6, 17, 6, 34, 6 + dy * 2);
        }
        end();
        line(accent, 8, fx - 23, fy + 14, fx + 4, fy + 19);
        if (!white) {
            const dx = fx - 16,
                dy = fy + 15;
            poly(
                red,
                dx,
                dy,
                dx - 34,
                dy - 10 + flick * 4,
                dx - 69 - run * 14,
                dy - 2 + flick * 7,
                dx - 54,
                dy + 2,
                dx - 62 - run * 9,
                dy + 11 + flick * 5,
                dx - 33,
                dy + 1 + flick * 4,
                dx,
                dy + 10,
            );
            oval(red, dx, dy + 3, 7);
        }
    }
    function carriage(t, last = false, paired = false) {
        // The observation platform starts at x=0 with the door on its right.
        rect(ink, 0, -69, 508, 31);
        for (const x of [61, 114, 383, 436]) wheel(x, -25, 25, t * 420);
        rect(grad(-168, 110, "#192644", "#174160", ink), last ? 158 : 0, -169, last ? 343 : 501, 102);
        rect("#25374d", -5, -183, 510, 17);
        rect(brass, -5, -169, 510, 4);
        rect(red, last ? 158 : 0, -103, last ? 343 : 501, 7);
        rect(brass, last ? 158 : 0, -91, last ? 343 : 501, 3);
        for (let j = last ? 3 : 0; j < 9; j++) {
            const x = 13 + 54 * j;
            rect(grad(-155, 40, "#ff9150", paper), x, -155, 43, 43);
            poly("#fffcce88", x, -155, x + 24, -155, x, -116);
            if (j !== 4 && j !== 7) passenger(x + 22 + 5 * sin(j * 8), -128, j);
            rect("#17304d", x, -112, 43, 4);
        }
        if (last) {
            rect(ink, 1, -173, 7, 113);
            rect(red, -9, -94, 17, 17);
            halo("#ef3443c9", 0, -87, 41);
            rect(brass, -1, -69, 152, 3);
            at(132, -69, -0.78, 0.78);
            cat(t, true, 0, 0, paired ? 1 : 0);
            end();
        }
    }
    function platform(t) {
        const zoom = 1 + 1.2 * (1 - ease(t, 6, 10));
        at(512, 256, zoom);
        g.translate(-274 - 238 * ease(t, 6, 10), -177 - 79 * ease(t, 6, 10));
        city(t, -275, 419, 676, 260, 147);
        viaduct(0, 414);
        rect(ink, 0, 0, 1024, 39);
        for (let x = 90; x < 1120; x += 390) {
            rect(ink, x, 32, 32, 390);
            line(ink, 19, x - 106, 32, x + 16, 136, x + 129, 32);
            rect("#ae704e", x + 26, 32, 3, 382);
        }
        for (let x = 187; x < 400; x += 174) rect(ink, x, 30, 7, 96);
        halo("#ff894388", 274, 177, 191);
        oval(ink, 274, 177, 117);
        oval(brass, 274, 177, 108);
        oval(ink, 274, 177, 104);
        oval(paper, 274, 177, 95);
        for (let i = 0; i < 60; i++) {
            at(274, 177, 1, 1, (i * PI) / 30);
            rect(ink, i % 5 === 0 ? -3 : -1, -92, i % 5 === 0 ? 6 : 2, i % 5 === 0 ? 14 : 7);
            end();
        }
        title("12", 274, 116, 30, ink);
        title("6", 274, 236, 30, ink);
        title("9", 211, 177, 30, ink);
        title("3", 337, 177, 30, ink);
        title("ROYAL", 274, 207, 15, "#97402c");
        for (const [angle, r, color, w] of [
            [0.032, 43, ink, 8],
            [((3 + ease(t, 11.85, 12)) * PI) / 30, 70, ink, 5],
            [((floor(t) - 12) * PI) / 30, 88, red, 2],
        ]) {
            at(274, 177, 1, 1, angle);
            line(color, w, 0, 9, 0, -r);
            end();
        }
        oval(red, 274, 177, 7);
        const run = ease(t, 12, 12.75);
        halo("#ffb14da8", 669 + run * (t - 12) * 240, 332, 159);
        at(648 + run * (t - 12) * 240, 414, 1.7);
        cat(t, false, run);
        end();
        if (t > 12.83) {
            at(-698 + (t - 12.83) * 874, 506, 1.65);
            engine(t, t * 530);
            for (let j = 1; j <= 3; j++) {
                at(-69 - 510 * j, 0);
                carriage(t);
                end();
            }
            end();
        }
        end();
    }

    function train(t) {
        const elapsed = t - 15;
        const z = 1.74 - 0.77 * ease(t, 15, 21);
        const car = 498 + 157 * ease(t, 15, 22) + 1220 * ease(t, 23, 30);
        const speed = elapsed * 420;
        city(t, speed, 411, 794 - elapsed * 37, 151, 119);
        at(car, 426, z);
        g.translate(-212, 0);
        engine(t, speed);
        for (let j = 1; j <= 2; j++) {
            at(-69 - j * 510, 0);
            carriage(t, j === 2);
            end();
        }
        end();
        viaduct(speed * 0.97 - car, 426);
        const pole = wrap(1580 - speed * 1.97, 3470) - 52;
        rect(ink, pole, 0, 26, 513);
        line(ink, 23, pole, -6, pole + 145, 137);
    }
    function chase(t) {
        const speed = 420 * (t - 15);
        const takeoff = ease(t, 38.9, 39.2);
        const leap = ramp(t, 39, 42);
        const rear = 691 - 237 * ease(t, 30, 42);
        const landing = rear + 66 * 1.47;
        const x = 120 + 246 * ease(t, 30, 39) + (landing - 366) * leap;
        const parapet = 366 + Math.max(39 - t, 0) * 420 - Math.max(t - 39, 0) * 240;
        // Gather the hind legs at the edge, extend on takeoff, then absorb
        // the impact on the step before the close shot of the greeting.
        const bend = 0.33 * Math.exp(-(((t - 38.85) * 8) ** 2)) + 0.26 * Math.exp(-(((t - 42.11) * 10) ** 2));
        city(t, speed, 475, 733 - (t - 30) * 32, 162, 123);
        viaduct(speed, 446);
        at(rear, 446, 1.47);
        carriage(t, true, t > 42);
        end();
        rect(ink, 0, 392, Math.max(0, parapet), 120);
        rect(brass, 0, 392, Math.max(0, parapet), 5);
        for (let i = parapet; i > 0; i -= 97) {
            rect("#75404a", i - 66, 408, 43, 11);
            rect("#343356", i - 76, 439, 61, 75);
        }
        const y = 392 - 47.43 * leap - 196 * sin(PI * leap);
        halo("#ffc16dbf", x, y - 42, 137);
        at(x, y, 1.15 * (1 + 0.15 * bend), 1.15 * (1 - bend));
        cat(t, false, 1 - takeoff, Math.sqrt(Math.max(0, sin(PI * leap))), ease(t, 42, 43));
        end();
    }
    function together(t) {
        const u = ease(t, 43, 49);
        city(t, (t - 15) * 280, 444, 515, 213, 148 + 48 * u);
        at(513, 410, 3.1 + 0.5 * u);
        at(-43 + 6 * u, 0);
        cat(t, false, 0, 0, 1);
        end();
        at(43 - 6 * u, 0, -1, 1);
        cat(t, true, 0, 0, 1);
        end();
        rect(ink, -190, 0, 380, 80);
        rect(brass, -190, 0, 380, 4);
        end();
        for (let i = 0; i < 3; i++) {
            const life = ramp(t, 46.3 + i * 0.52, 49.3 + i * 0.52);
            at(512 + sin(i * 4) * 87 * life, 106 - life * 76, Math.max(0.001, sin(PI * life)));
            oval(red, -9, 0, 11);
            oval(red, 9, 0, 11);
            poly(red, -19, 5, 19, 5, 0, 25);
            end();
        }
    }

    function finale(t) {
        const first = t < 6;
        const night = first ? t : t - 51;
        city(t, night * 18, 465, first ? 831 : 670 - night * 9, first ? 192 : 200, first ? 126 : 148);
        for (let i = 0; i < 2; i++) {
            const x = 117 + i * 790;
            rect(ink, x - 24, 131, 48, 381);
            rect(ink, x - 34, 116, 68, 28);
            rect("#bb6052", x - 17, 153, 5, 349);
            for (let j = -1; j <= 1; j += 2) {
                rect(ink, x + 17 * j - 6, 78, 12, 47);
                star(x + 17 * j, 73, 5);
            }
        }
        for (let j = 0; j <= 2; j++) {
            g.strokeStyle = ink;
            g.lineWidth = 7;
            g.beginPath();
            g.moveTo(-708 + j * 807, 132);
            g.quadraticCurveTo(-307 + j * 807, 482, 101 + j * 807, 132);
            g.stroke();
        }
        for (let x = -94; x <= 1024; x += 27) {
            const f = wrap(x - 101, 807) / 807;
            const height = 132 + 700 * f * (1 - f);
            rect(ink, x, height, 4, 373 - height);
            oval(brass, x + 1, height, 3);
        }
        const run = night * (first ? 268 : 309);
        at(run - 141, 367, 0.42);
        engine(t, run / 0.42);
        for (let i = 1; i <= 3; i++) {
            at(-69 - i * 510, 0);
            carriage(t, i === 3);
            end();
        }
        end();
        rect(ink, 0, 367, 1024, 24);
        rect(brass, 0, 368, 1024, 3);
        for (let i = -20; i < 1024; i += 64) line(ink, 8, i, 389, i + 32, 424, i + 64, 389);
        rect(ink, 0, 421, 1024, 7);
        const opacity = first ? ease(t, 0.1, 1) * (1 - ease(t, 5, 6)) : ease(t, 55.2, 56.2);
        at(512, 189, 0.97 + 0.04 * opacity);
        g.globalAlpha = opacity;
        halo("#10132bfe", 0, -8, 396);
        for (let d of [-1, 1]) {
            at(0, 0, d, 1);
            for (let i = 0; i < 3; i++) rect(brass, first ? 121 : 45, -81 + i * 8, 154 - 19 * i, 3);
            star(first ? 309 : 237, -73, 12);
            end();
        }
        title(first ? "T H E" : "✦", 0, -70, 43, paper);
        const text = first ? "LAST EXPRESS" : "THE END";
        title(text, 4, 17, 90, ink, 808);
        g.lineWidth = 7;
        g.strokeStyle = ink;
        g.strokeText(text, 0, 10, 808);
        title(text, 0, 10, 90, paper, 808);
        for (let d of [-1, 1]) line(brass, 3, d * 27, 68, d * 247, 68);
        star(0, 68, 11);
        end();
    }
    const vignette = g.createRadialGradient(512 * scale, 250 * scale, 220 * scale, 512 * scale, 250 * scale, 600 * scale);
    vignette.addColorStop(0, "#11092700");
    vignette.addColorStop(1, "#090419ae");
    return function draw(t) {
        at(0, 0, scale);
        rect(ink, 0, 0, 1024, 512);
        g.lineCap = "round";
        g.lineJoin = "round";
        // Registration weave and a few specks of emulsion.
        const frame = floor(t * 18);
        g.translate(0, rand(frame) * 0.8 - 0.4);
        if (t < 6 || t >= 51) finale(t);
        else if (t < 15) platform(t);
        else if (t < 30) train(t);
        else if (t < 43) chase(t);
        else together(t);
        rect("#ffde8e08", 0, 0, 1024, 512);
        for (let i = 0; i < 12; i++) rect("#fffae199", rand(frame * 19 + i) * 1024, rand(frame * 17 + i) * 512, 1.8, 2.5);
        end();
        g.save();
        rect(vignette, 0, 0, canvas.width, canvas.height);
        g.globalAlpha = Math.max(1 - ease(t, 0, 0.43), ease(t, 58.8, 60), 1 - ease(Math.abs(t - 6), 0, 0.32));
        rect(ink, 0, 0, canvas.width, canvas.height);
        g.restore();
    };
}
