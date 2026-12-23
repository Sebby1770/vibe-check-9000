import assert from "node:assert/strict";
import { advance, fire, newTable, tip } from "../js/pier/orbit-physics.js";

function play(hz) {
    const t = newTable(),
        hits = [];
    assert.equal(t.phase, "ready");
    for (let i = 0; i < hz * 55 && t.phase !== "over"; i++) {
        if (t.phase === "ready") fire(t);
        advance(t, 1 / hz, (type) => hits.push(type));
        assert.ok(Number.isFinite(t.ball.x + t.ball.y));
        assert.ok(t.ball.x >= 0 && t.ball.x <= 480);
    }
    assert.equal(t.phase, "over");
    assert.equal(t.number, 3);
    assert.equal(hits.filter((s) => s === "drain").length, 3);
    assert.ok(t.score >= 300 && hits.includes("score"));
    fire(t);
    assert.equal(t.phase, "over");
    return t.score;
}
assert.equal(play(24), play(120), "fixed-step scoring must not depend on frame rate");
const t = newTable();
fire(t);
advance(t, 0.25);
const previous = { ...t.ball };
fire(t);
assert.deepEqual(t.ball, previous, "a second launch can't interrupt a ball");
for (const bat of t.bats) {
    t.ball = { x: bat.x + bat.side * 56, y: 538, vx: 0, vy: 100 };
    const rest = tip(bat)[1];
    bat.held = true;
    advance(t, 0.055);
    assert.ok(t.ball.vy < -250, "moving flipper sends the ball back up the table");
    assert.ok(tip(bat)[1] < rest);
    bat.held = false;
    advance(t, 0.2);
    assert.equal(tip(bat)[1], rest);
}
console.log("Orbit launches, both flippers, three drains, bonuses and fixed-step scoring passed.");
