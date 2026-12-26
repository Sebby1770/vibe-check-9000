// A four-stroke V8 fires eight times per two revolutions. Alternating the
// cylinder amplitudes gives the uneven growl beneath the firing frequency.
function buildEngine(ctx) {
    const bus = ctx.createGain(),
        emitters = [];
    bus.gain.value = 0;
    bus.connect(ctx.destination);
    const target = (p, v, time = 0.09) => p.setTargetAtTime(v, ctx.currentTime, time);
    function channel(source, filter, pan) {
        const balance = ctx.createStereoPanner(),
            volume = ctx.createGain();
        volume.gain.value = 0;
        balance.pan.value = pan;
        source.connect(filter).connect(balance).connect(volume).connect(bus);
        source.start();
        emitters.push(source);
        return { source, filter, pan: balance.pan, level: volume.gain };
    }
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    function noise(hz, q, pan, rate) {
        const filter = ctx.createBiquadFilter(),
            source = ctx.createBufferSource();
        filter.type = "bandpass";
        filter.frequency.value = hz;
        filter.Q.value = q;
        source.buffer = buffer;
        source.loop = true;
        source.playbackRate.value = rate;
        return channel(source, filter, pan);
    }
    const real = new Float32Array(42),
        imag = new Float32Array(42);
    for (let n = 1; n < 42; n++) {
        for (const [i, fire] of [0.89, 0.44, 0.98, 0.77, 1, 0.62, 0.96, 0.47].entries()) {
            const phi = ((i + 0.052 * Math.sin(12.1 * i)) * Math.PI * n) / 4;
            real[n] += (fire * Math.cos(phi)) / (1 + n * 0.082);
            imag[n] += (fire * Math.sin(phi)) / (1 + n * 0.082);
        }
    }
    const piston = ctx.createOscillator();
    piston.setPeriodicWave(ctx.createPeriodicWave(real, imag));
    piston.frequency.value = 6;
    const exhaust = channel(piston, ctx.createBiquadFilter(), 0);
    const hull = noise(176, 0.68, 0, 0.83);
    const spray = [noise(1400, 0.8, -0.81, 1.115), noise(1520, 0.8, 0.81, 0.975)];
    let last = -1;
    function tick(speed, steer, t) {
        // 30 Hz is sufficient for slow filter and load changes. The audio
        // thread interpolates continuously even at a low render frame rate.
        const now = ctx.currentTime;
        if (now - last < 1 / 30) return;
        last = now;
        const run = Math.min(1, Math.abs(speed) / 23),
            load = Math.sqrt(run);
        const chop = (1 + Math.sin(t * 4.23) * Math.cos(t * 2.79)) * 0.5;
        target(bus.gain, 1, 0.03);
        target(piston.frequency, 6.12 + 22 * load + Math.sin(t * 11.4) * 0.16 + 0.27 * chop, 0.155);
        target(exhaust.filter.frequency, 310 + 460 * run);
        target(exhaust.level, 0.089 + 0.124 * load);
        target(exhaust.pan, -0.19 * steer);
        target(hull.level, 0.055 + run * 0.21 + chop * 0.084);
        target(hull.filter.frequency, 118 + 155 * chop + 85 * load);
        spray.forEach((side, i) => {
            const bank = steer * (i ? 1 : -1);
            target(side.level, (0.018 + run * (0.079 + 0.046 * bank)) * (0.84 + 0.56 * chop));
            target(side.filter.frequency, 920 + 2350 * load + chop * 320);
        });
    }
    function close() {
        const now = ctx.currentTime;
        bus.gain.cancelScheduledValues(now);
        bus.gain.setTargetAtTime(0, now, 0.024);
        for (const source of emitters) source.stop(now + 0.187);
        piston.onended = () => bus.disconnect();
    }
    return { bus, tick, close };
}

const phrases = {
    stamp: [523.25, 659.25, 783.99, 1046.5],
    gate: [659.25, 987.77],
    finish: [392, 523.25, 659.25, 783.99, 880, 1046.5],
    launch: [261.63, 329.63, 392, 587.33],
};
export function createMotor(audio) {
    let motor,
        paused = false,
        nextCall = 0,
        bell = true,
        lastHorn = -10,
        lastBump = -10;
    function ready() {
        return audio?.context?.state === "running" && !audio.muted && !paused;
    }
    function update({ active, speed = 0, steer = 0, paused: stop = false, t = 0 }) {
        paused = stop;
        if (!active || !ready()) {
            motor?.close();
            motor = null;
            return;
        }
        const now = audio.context.currentTime;
        if (!motor) {
            motor = buildEngine(audio.context);
            nextCall = now + 4.7;
        }
        motor.tick(speed, steer, t);
        // A bell buoy rocks twice in its cradle. Across the channel a
        // freighter answers, with a faint return from the opposite shore.
        if (now >= nextCall) {
            const level = 1 - Math.min(0.7, Math.abs(speed) / 24);
            if (bell) {
                for (const lag of [0, 0.56]) {
                    const a = lag ? 0.66 * level : level;
                    voice(637, 636, lag, 0.006, 0.015, 2.2, 0.026 * a, -0.68, "sine");
                    voice(1620, 1615, lag, 0.005, 0.012, 0.9, 0.012 * a, -0.64, "sine");
                }
            } else {
                for (const f of [98, 123.47, 196.33]) {
                    voice(f * 0.972, f, 0, 0.26, 0.85, 0.86, 0.022 * level, 0.61, "triangle");
                    voice(f, f * 0.99, 0.68, 0.23, 0.69, 1.09, 0.008 * level, -0.51, "sine");
                }
            }
            nextCall = now + 10 + 2.5 * Math.sin(now * 0.31);
            bell = !bell;
        }
    }
    function voice(hz, end, lag, attack, hold, release, level, pan, type) {
        const ctx = audio.context,
            now = ctx.currentTime + lag;
        const oscillator = ctx.createOscillator(),
            gain = ctx.createGain(),
            balance = ctx.createStereoPanner();
        balance.pan.value = pan;
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(hz, now);
        oscillator.frequency.exponentialRampToValueAtTime(end, now + attack + hold * 0.5);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(level, now + attack);
        gain.gain.setValueAtTime(level, now + attack + hold);
        gain.gain.exponentialRampToValueAtTime(0.00001, now + attack + hold + release);
        oscillator.connect(gain).connect(balance).connect(motor.bus);
        oscillator.start(now);
        oscillator.stop(now + attack + hold + release + 0.01);
    }
    function horn() {
        if (!ready() || !motor || audio.context.currentTime - lastHorn < 0.82) return;
        lastHorn = audio.context.currentTime;
        for (const [i, f] of [146.83, 185, 220].entries()) {
            const p = (i - 1) * 0.31;
            voice(f * 0.935, f, i * 0.019, 0.054, 0.423, 0.313, 0.078, p, "triangle");
            voice(f * 2.024, f * 2.01, i * 0.017, 0.029, 0.294, 0.37, 0.032, -p, "sine");
            voice(f, f * 0.99, 0.344 + i * 0.017, 0.144, 0.203, 0.669, 0.012, -p, "triangle");
        }
    }
    function cue(kind) {
        if (!ready()) return;
        if (kind === "launch" && !motor) update({ active: true });
        if (!motor) return;
        if (kind === "bump") {
            if (audio.context.currentTime - lastBump < 0.25) return;
            lastBump = audio.context.currentTime;
            voice(144, 48, 0, 0.009, 0.042, 0.28, 0.18, 0, "triangle");
            voice(326, 127, 0.023, 0.006, 0.02, 0.142, 0.049, 0.19, "sine");
            return;
        }
        phrases[kind]?.forEach((f, i) => {
            const lag = i * (kind === "gate" ? 0.061 : 0.097);
            voice(f, f, lag, 0.009, 0.035, 0.62, 0.071, 0.11 * i - 0.22, "sine");
            voice(f * 2.013, f * 2, lag, 0.004, 0.01, 0.241, 0.026, 0.19 - 0.07 * i, "triangle");
        });
    }
    return { update, horn, cue };
}
