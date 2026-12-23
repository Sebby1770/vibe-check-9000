import assert from "node:assert/strict";
import { balls, throwBall, ballPose, rollRound } from "../js/pier/roll-physics.js";

// Confirm the gauge and landing marker resolve to every displayed pocket.
for (const [aim, power, value] of [
    [0, 0, 10],
    [0, 0.25, 20],
    [0, 0.5, 30],
    [0, 0.75, 50],
    [-1, 0.8, 100],
    [1, 0.8, 100],
    [0, 1, 0],
]) {
    const flight = throwBall(aim, power);
    assert.equal(flight.cup?.value ?? 0, value);
    const { x, y } = ballPose(flight, flight.run + flight.air);
    assert.ok(Math.hypot(x - flight.landing.x, y - flight.landing.y) < 1e-8, "marker and shot agree");
    const airborne = ballPose(flight, flight.run + flight.air * 0.5);
    assert.ok(airborne.y < airborne.shadowY, "ball rises off the lane");
    assert.ok(ballPose(flight, flight.run + flight.air + 0.4).r === 0, "ball returns below the rim");
}

function player() {
    const audio = [],
        reports = [],
        finished = [];
    const game = rollRound({
        effect: (effect) => audio.push(effect),
        report: (score, number, hint) => reports.push([score, number, hint]),
        finish: (score) => finished.push(score),
    });
    return { ...game, audio, reports, finished };
}
const practice = player();
practice.input("left", true);
practice.tick(0.8);
practice.input("left", false);
assert.ok(practice.state.aim < -0.75);
practice.input("launch", true);
practice.tick(1.35);
assert.equal(practice.state.power, 1);
practice.tick(0.675);
assert.ok(Math.abs(practice.state.power - 0.5) < 1e-9, "gauge can be lowered for a second chance");
practice.release();
practice.input("launch", false);
practice.tick(2);
assert.equal(practice.state.ball, 1, "pausing a held button does not shoot");
assert.equal(practice.state.power, 0);
assert.deepEqual(practice.audio, []);

function complete(hz) {
    const game = player();
    function advance(seconds) {
        let remaining = seconds;
        while (remaining > 0.000001) {
            const step = Math.min(remaining, 1 / hz);
            game.tick(step);
            remaining -= step;
        }
    }
    for (let i = 1; i <= balls; i++) {
        assert.equal(game.state.ball, i);
        game.input("launch", true);
        advance(i === 1 ? 0 : i === 2 ? 1.35 : 1.02);
        game.input("launch", false);
        game.input("launch", true);
        game.input("launch", false);
        assert.equal(game.audio.filter((e) => e === "launch").length, i, "busy lane rejects another throw");
        advance(2);
    }
    assert.deepEqual(game.state.results, [10, 0, 50, 50, 50, 50, 50, 50, 50]);
    assert.deepEqual(game.finished, [360]);
    assert.equal(game.audio.filter((e) => e === "score").length, 8);
    assert.equal(game.audio.filter((e) => e === "drain").length, 1);
    assert.equal(game.reports.at(-1)[0], 360);
    assert.equal(game.reports.at(-1)[1], 9);
    game.input("launch", true);
    game.input("launch", false);
    game.tick(5);
    assert.deepEqual(game.finished, [360], "nine balls pay once");
    return game.audio;
}
assert.deepEqual(complete(25), complete(120));
const perfect = player();
perfect.input("right", true);
perfect.tick(1.1);
perfect.input("right", false);
for (let i = 0; i < balls; i++) {
    perfect.input("launch", true);
    perfect.tick(1.05);
    perfect.input("launch", false);
    perfect.tick(3);
}
assert.deepEqual(perfect.finished, [900]);
console.log("Roll-a-Ball gauge, six scoring rings, rebound, pause, timing and nine-ball payouts passed.");
