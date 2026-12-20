import { SUBJECTS, SALON_PAY, referencePrint } from "./exhibition.js";
import { downloadCard } from "./share.js";

// The exhibition keeps small proof prints. All six together must still leave
// headroom for the regular photo album and the Gazette in a local save.
export function proofPrint(source) {
    const c = document.createElement("canvas");
    for (const size of [512, 352, 224]) {
        c.width = size;
        c.height = (size * 9) / 16;
        const w = Math.min(source.width, (source.height * 16) / 9),
            h = (w * 9) / 16;
        c.getContext("2d").drawImage(source, (source.width - w) / 2, (source.height - h) / 2, w, h, 0, 0, c.width, c.height);
        const image = c.toDataURL("image/jpeg", 0.74);
        if (image.length < 60000) return image;
    }
}

async function souvenir(show) {
    const c = document.createElement("canvas");
    c.width = 1680;
    c.height = 1040;
    const g = c.getContext("2d");
    g.fillStyle = "#102d2e";
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = g.fillStyle = "#edc584";
    g.lineWidth = 3;
    g.strokeRect(20, 20, 1640, 1000);
    g.textAlign = "center";
    g.font = "26px Georgia";
    g.fillText("T H E   B E L M O N T   P L A Z A      /      P H O T O   S A L O N", 840, 90);
    g.fillStyle = "#ffe7bc";
    g.font = "88px Limelight, Georgia";
    g.fillText("Six rooms, one night", 840, 192);
    await Promise.all(
        SUBJECTS.map(async ({ zone, title }, i) => {
            const image = new Image();
            image.src = show.prints[zone];
            await image.decode();
            const x = 56 + (i % 3) * 528,
                y = 245 + Math.floor(i / 3) * 358;
            g.fillStyle = "#ffe7bc";
            g.fillRect(x, y, 512, 335);
            g.drawImage(image, x + 8, y + 8, 496, 279);
            g.fillStyle = "#193938";
            g.font = "25px Georgia";
            g.fillText(title, x + 256, y + 320);
        }),
    );
    g.fillStyle = "#edc584";
    g.font = "22px Georgia";
    g.fillText("VIBE CHECK 9000      ✦      MIDTOWN, NEW YORK      ✦      NOVEMBER 12, 1954", 840, 986);
    return downloadCard(c, "Belmont-Photo-Salon.png");
}

export function createExhibitionUI({ close, route, claim, pause }) {
    const dialog = document.createElement("dialog");
    dialog.className = "exhibition";
    dialog.setAttribute("aria-labelledby", "exhibitionTitle");
    document.body.append(dialog);
    dialog.addEventListener("keydown", (e) => e.stopPropagation());
    dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        leave();
    });
    function leave() {
        dialog.close();
        close();
    }
    function open(show, atDesk, locked) {
        const count = Object.keys(show.prints).length;
        const filled = count === SUBJECTS.length;
        const ready = atDesk && filled && !show.paid;
        const lead = show.paid
            ? "Your pictures are on view in both galleries. Pick a room to replace its print."
            : filled
              ? atDesk
                  ? "Both galleries are ready. Open your show and collect your fee."
                  : "Return to the Photo Salon desk inside the Belmont Plaza. Take the subway to Belmont Plaza or follow the marker."
              : "Choose a room to borrow a camera and mark the way. Inside, press C or tap Take photo. Your latest shot of each room goes on the wall.";
        dialog.innerHTML = `
          <header><span>Belmont Plaza &nbsp; / &nbsp; Photo Salon</span><button data-close aria-label="Close Photo Salon">Close ×</button></header>
          <main>
            <div class="salon-heading"><h2 id="exhibitionTitle">Six rooms, one night</h2><strong>${count} / 6</strong></div>
            <p>${lead}</p>
            <div class="proofs"></div>
            <p class="salon-note" role="status">${locked || (show.paid ? "On view  ·  Fee paid" : "Opening fee  ·  $" + SALON_PAY + "  ·  Collect at the Plaza")}</p>
            <footer></footer>
          </main>`;
        dialog.querySelector("[data-close]").onclick = leave;
        const button = (label, action, disabled = false) => {
            const item = document.createElement("button");
            item.textContent = label;
            item.disabled = disabled;
            item.onclick = action;
            dialog.querySelector("footer").append(item);
            return item;
        };
        SUBJECTS.forEach((s, i) => {
            const item = document.createElement("button");
            item.type = "button";
            const print = show.prints[s.zone];
            item.innerHTML = `<span class="proof-image"><i>0${i + 1}</i></span><b>${s.title}</b><small>${print ? "On the wall · Retake" : s.hint}</small>`;
            item.setAttribute("aria-label", (print ? "Retake photo at " : "Mark route to ") + s.title);
            const img = new Image();
            img.alt = "";
            img.src = print || referencePrint(s);
            if (print) item.firstChild.replaceChildren(img);
            else item.firstChild.prepend(img);
            item.disabled = !!locked;
            item.onclick = () => {
                dialog.close();
                route(s);
            };
            dialog.querySelector(".proofs").append(item);
        });
        if (ready)
            button("Open exhibition  ·  +$" + SALON_PAY, () => {
                dialog.close();
                claim();
            });
        else if (!filled)
            button(
                show.active ? "Next room →" : "Take assignment →",
                () => {
                    dialog.close();
                    route();
                },
                !!locked,
            );
        else if (!atDesk)
            button(
                "Mark the Plaza →",
                () => {
                    dialog.close();
                    route(null);
                },
                !!locked,
            );
        if (filled)
            button("Save contact sheet", async () => {
                try {
                    if (!(await souvenir(show))) throw new Error("No image");
                } catch {
                    dialog.querySelector(".salon-note").textContent = "Couldn’t print the sheet. Try again.";
                }
            });
        if (!atDesk && !filled)
            button(
                "Visit the Plaza",
                () => {
                    dialog.close();
                    route(null);
                },
                !!locked,
            );
        if (show.active && !ready)
            button("Pause assignment", () => {
                dialog.close();
                pause();
            });
        dialog.showModal();
        dialog.scrollTop = 0;
    }
    return { open };
}
