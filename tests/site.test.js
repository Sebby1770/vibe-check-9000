import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { STARTS } from "../js/title.js";

// Check the actual Pages layout in isolation. A missing shared font or a
// root-relative path can go unnoticed while playing the source game at /.
const root = mkdtempSync(join(tmpdir(), "vibe-site-"));
const out = join(root, "vibe-check-9000");
try {
    const env = { ...process.env, GITHUB_SHA: "abcdef012345", VERCEL_GIT_COMMIT_SHA: "", VIBE_LOCAL: "" };
    execFileSync(process.execPath, ["tools/build-site.mjs", out], { env });
    const site = readFileSync(join(out, "index.html"), "utf8");
    const game = readFileSync(join(out, "play", "index.html"), "utf8");
    assert.ok(site.includes("build abcdef0") && game.includes("build abcdef0"));
    assert.doesNotMatch(site, /\{\{(BUILD|VERSION)\}\}/);
    for (const { id } of STARTS) {
        const url = id === "story" ? "play/" : "play/?start=" + id;
        assert.ok(site.includes('href="' + url + '"'), "missing entry for " + id);
    }
    let count = 0;
    for (const dir of [out, join(out, "play")]) {
        for (const file of readdirSync(dir).filter(name => name === "index.html" || name.endsWith(".css"))) {
            const text = readFileSync(join(dir, file), "utf8");
            const refs = text.matchAll(/(?:\b(?:src|href)=["']|url\(["']?)([^"') <>]+)/g);
            for (const [, ref] of refs) {
                if (/^(?:#|https?:|mailto:|data:|\/\/)/.test(ref)) continue;
                const target = resolve(dir, ref.split(/[?#]/)[0]);
                assert.ok(target.startsWith(out + sep) && existsSync(target), file + " could not resolve " + ref);
                count++;
            }
        }
    }
    console.log("built website and game share a version, all eight starts and " + count + " local links resolve");
} finally {
    rmSync(root, { recursive: true, force: true });
}
