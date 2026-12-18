/* Midnight Dispatch. There are three exchanges on every line. The second caller decides where the
   third phone rings with you. Travel time starts at the Rivoli and stops while you use the dial. */

export const PHONES = {
  rivoli: { name: "Rivoli", x: -4, z: 28.5, yaw: Math.PI },
  rex: { name: "Rex’s Records", x: -37, z: 28.5, yaw: Math.PI },
  garden: { name: "Mercer Garden", x: 75, z: 16.8, yaw: 0 },
  hotel: { name: "Hotel Astoria", x: 24, z: 16.9, yaw: 0 },
  west: { name: "West Avenue", x: -91.75, z: 34, yaw: -Math.PI / 2 },
  square: { name: "Times Square", x: -240, z: 29.2, yaw: Math.PI },
  diner: { name: "Dottie’s", x: -34, z: 16.9, yaw: 0 },
  river: { name: "Riverside Ave", x: 180.4, z: 34, yaw: Math.PI / 2 },
  pier: { name: "Pier 47 Road", x: 333, z: 17, yaw: 0 },
  park: { name: "Belmont Park", x: 139, z: 206.7, yaw: Math.PI },
};

export const CALLS = [
  {
    id: "take", title: "The Lost Take", distance: "Local", fee: 20, via: "rex",
    teaser: "Ivy knows her mother’s face from the pictures. She’s never heard her sing.",
    first: "“Ma cut one song at the Astoria in ’39. Rex says he’s found the disc under a stack of old menus. Can you get him on the line?”",
    middle: "“Rex here. Needle’s down. There’s a wire to the bandstand at the Astoria and a private line to Ivy in the garden. Which one gets the song?”",
    endings: [
      { to: "garden", choice: "Play it just for Ivy", par: 52,
        line: "“I’m at the garden, by the fountain. It’s so quiet I can hear somebody turning pages at the bookshop. Go ahead, please.”",
        title: "For an audience of one", coda: "A chair scrapes on the record. Her mother whispers, “This one’s for Ivy.” The girl hums along. She knows every note." },
      { to: "hotel", choice: "Give her the ballroom", par: 39,
        line: "“House band speaking. The tenor player remembers her. Give us a bar of the record and we’ll pick it up.”",
        title: "A second engagement", coda: "For the first time in fifteen years the Astoria orchestra plays behind her voice. Ivy comes in through the kitchen, still in her apron." },
    ],
  },
  {
    id: "comic", title: "The Stand-In", distance: "Crosstown", fee: 30, via: "west",
    teaser: "The headliner’s stuck in Jersey. The only man who knows the act washes dishes.",
    first: "“Bernie does my whole routine on his lunch break. Tell him the stage is his tonight. Try the phone on West Avenue.”",
    middle: "“I promised the girls at Dottie’s a show. Now there’s a theatre full of people waiting for me. Say, where should I open?”",
    endings: [
      { to: "square", choice: "Put Bernie in lights", par: 82,
        line: "“Stage door. He’s walking in circles reciting a soup menu. Put the house through so he can hear them cheering.”",
        title: "The soup of the day", coda: "Bernie forgets every joke and reads the specials instead. A thousand people laugh. The headliner gets back in time to order the soup." },
      { to: "diner", choice: "Keep his promise", par: 63,
        line: "“Dottie speaking. The girls put a milk crate by the counter for a stage. Can you patch us into the theatre loudspeaker?”",
        title: "Live from the lunch counter", coda: "The microphone picks up the laughter, the clatter of plates and Bernie’s best line. At the theatre the audience stands for an empty stage." },
    ],
  },
  {
    id: "fog", title: "Out of the Fog", distance: "Long distance", fee: 40, via: "river",
    teaser: "A tugboat calls its old home port. It’s been missing for twenty years.",
    first: "“Harbour watch here. We’ve got the Martha on the wire. I watched them strike her name off the register in ’34. Try the relay on Riverside.”",
    middle: "“This is the Martha. We’re nearly home. Tell the pier to light up or put me through to my boy. He flies kites up at Belmont.”",
    endings: [
      { to: "pier", choice: "Call the harbour master", par: 109,
        line: "“Pier 47. I’ve lit the lamps. Run the ship’s whistle down this line so the night crew can hear her coming.”",
        title: "All hands accounted for", coda: "The tug never breaks through the fog. But in a drawer at the pier, an old crew list now has a neat blue check beside every name." },
      { to: "park", choice: "Find the captain’s son", par: 124,
        line: "“Dad? It’s Ed. My little boy and I are still flying that red kite. Operator, can you keep him on for one more minute?”",
        title: "A good wind", coda: "Three generations talk over the hiss. As the line goes quiet the kite pulls hard toward the river, though the trees are perfectly still." },
    ],
  },
];

export const callById = (id) => CALLS.find((c) => c.id === id);
export const DIGITS = ["Operator", "", "ABC", "DEF", "GHI", "JKL", "MNO", "PRS", "TUV", "WXY"];
const EXCHANGES = [
  ["ART", "SUN", "SKY", "ELM", "BAY", "KEY", "RED", "BOW"],
  ["DAWN", "GLOW", "WEST", "EAST", "PINE", "WIND", "STAR", "BELL"],
  ["RADIO", "NIGHT", "RIVER", "HONEY", "MAPLE", "PLAIN", "EMBER", "PEARL"],
];
export const digitFor = (letter) => DIGITS.findIndex((letters, i) => i > 1 && letters.includes(letter));
export const exchange = (call) => EXCHANGES[call.stage][(call.seed >>> (call.stage * 3)) & 7];
export const choosing = (call) => call.stage === 1 && call.cursor === exchange(call).length;

export function stopFor(call) {
  const job = callById(call.id);
  return PHONES[["rivoli", job.via, job.endings[call.branch]?.to][call.stage]];
}

const count = (n, max) => Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : 0;
function restoreCall(c) {
  if (!callById(c?.id) || ![0, 1, 2].includes(c.stage) || (c.stage === 2 && ![0, 1].includes(c.branch))) return null;
  return {
    id: c.id, stage: c.stage, branch: c.stage === 2 ? c.branch : null, seed: count(c.seed, 0xffffffff),
    elapsed: Number.isFinite(c.elapsed) ? Math.max(0, Math.min(86400, c.elapsed)) : 0,
    misses: count(c.misses, 999), cursor: count(c.cursor, exchange(c).length - (c.stage === 1 ? 0 : 1)),
  };
}

export function normalizeDispatch(data) {
  const log = {};
  for (const { id } of CALLS) {
    const entry = data?.log?.[id];
    const endings = [0, 1].filter((n) => Array.isArray(entry?.endings) && entry.endings.includes(n));
    if (endings.length) log[id] = { best: count(entry.best, 1000), count: Math.max(endings.length, count(entry.count, 1e7)), endings };
  }
  return { log, call: restoreCall(data?.call) };
}

export function startDispatch(record, id, seed) {
  if (record.call || !callById(id)) return record;
  const n = record.log[id]?.count || 0;
  const key = (seed + Math.imul(13 + n, 0x9e3779b9) + CALLS.findIndex((c) => c.id === id) * 19) >>> 0;
  return { ...record, call: { id, stage: 0, seed: key, branch: null, elapsed: 0, cursor: 0, misses: 0 } };
}

export function chooseLine(record, branch) {
  if (!record.call || !choosing(record.call) || ![0, 1].includes(branch)) return record;
  return { ...record, call: { ...record.call, stage: 2, branch, cursor: 0 } };
}

/** A quick route and a clean connection help independently. No deadline locks out an ending. */
export function dispatchScore(call) {
  const job = callById(call.id), { par } = job.endings[call.branch];
  const speed = Math.max(0, 1 - call.elapsed / (par * 1.5));
  const accuracy = Math.max(0, 1 - call.misses / 5);
  const score = 400 + Math.round(300 * speed) + Math.round(300 * accuracy);
  const quick = call.elapsed <= par ? 10 : 0, clean = Math.round(10 * accuracy);
  return { score, par, quick, clean, fee: job.fee, reward: job.fee + quick + clean };
}

/** One press. A wrong digit costs part of the bonus but keeps the already connected letters. */
export function dial(record, number) {
  const call = record.call;
  if (!call || choosing(call) || !Number.isInteger(number) || number < 0 || number > 9) return { record };
  const name = exchange(call);
  if (digitFor(name[call.cursor]) !== number) {
    return { record: { ...record, call: { ...call, misses: Math.min(999, call.misses + 1) } }, event: "miss" };
  }
  const next = { ...call, cursor: call.cursor + 1 };
  if (next.cursor < name.length) return { record: { ...record, call: next }, event: "digit" };
  if (call.stage === 0) return { record: { ...record, call: { ...next, stage: 1, cursor: 0 } }, event: "connect" };
  if (call.stage === 1) return { record: { ...record, call: next }, event: "choose" };
  const result = dispatchScore(call), id = call.id;
  const prev = record.log[id] || { best: 0, endings: [], count: 0 };
  const endings = [...new Set([...prev.endings, call.branch])].sort();
  const entry = { best: Math.max(prev.best, result.score), endings, count: prev.count + 1 };
  return {
    event: "complete", record: { log: { ...record.log, [id]: entry }, call: null },
    result: { ...result, call, newBest: result.score > prev.best, fresh: endings.length > prev.endings.length },
  };
}
