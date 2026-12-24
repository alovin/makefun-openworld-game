// entities.js — everyone who lives in the valley: the courier, Cinder the
// horse, villagers, wildlife, and the ruin guardians.

export function makePlayer() {
  return {
    x: 720, y: 1660, vx: 0, vy: 0, face: -Math.PI / 2, walk: 0,
    hp: 100, stamina: 100, coins: 12, herbs: 0, shards: 0,
    mounted: false, swing: 0, hurt: 0, name: "Wren the Courier",
  };
}

export function makeHorse() {
  return { x: 800, y: 1620, face: 2.6, graze: 0, name: "Cinder" };
}

const VILLAGER_LINES = [
  "Fine roads today, courier!",
  "The beacon has been dark for years…",
  "Mind the guardians east of Pinewatch.",
  "Herbs glow brightest near the shrine.",
  "Cinder runs fastest on the old roads.",
];

export function makeVillagers() {
  const spots = [
    ["Elder Mara", 720, 1600, "#8e3b6e"], ["Miller Bram", 1220, 1040, "#7a5a32"],
    ["Keeper Yuna", 1910, 780, "#3f6b4f"], ["Captain Lio", 3140, 1880, "#2e5a8e"],
    ["Pip", 640, 1660, "#c94f6d"], ["Sella", 830, 1700, "#3e7cb1"],
    ["Old Tam", 700, 540, "#b8543f"], ["Warden Ilse", 2260, 1960, "#8e3b2e"],
    ["Nix", 2980, 1860, "#4e7a6a"], ["Fern", 2040, 820, "#5e8e3b"],
  ];
  return spots.map(([name, x, y, coat], i) => ({
    name, x, y, homeX: x, homeY: y, coat, phase: i * 1.7,
    line: VILLAGER_LINES[i % VILLAGER_LINES.length], wander: 0, tx: x, ty: y,
  }));
}

export function makeWildlife() {
  const animals = [];
  const herds = [
    ["sheep", 980, 1420, 6], ["sheep", 1600, 1300, 5], ["deer", 2150, 950, 4],
    ["deer", 1100, 760, 3], ["goat", 2780, 560, 4], ["duck", 3060, 2050, 5],
  ];
  let n = 0;
  for (const [kind, cx, cy, count] of herds) {
    for (let i = 0; i < count; i++) {
      animals.push({
        kind, x: cx + Math.sin(n * 2.3) * 90, y: cy + Math.cos(n * 1.9) * 60,
        homeX: cx, homeY: cy, phase: n * 0.9, tx: cx, ty: cy, wander: n % 3,
      });
      n++;
    }
  }
  return animals;
}

export function makeGuardians() {
  return [
    { x: 2580, y: 1180, hp: 3, phase: 0 }, { x: 2740, y: 1200, hp: 3, phase: 2 },
    { x: 2660, y: 1300, hp: 4, phase: 4 }, { x: 2500, y: 1050, hp: 3, phase: 1 },
  ].map((g) => ({ ...g, homeX: g.x, homeY: g.y, flash: 0, alive: true }));
}

// Herbs and shards the current quest asks for; positions ring their landmark.
export function makePickups() {
  const herbs = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    herbs.push({ kind: "herb", x: 1980 + Math.cos(a) * (170 + (i % 3) * 70), y: 760 + Math.sin(a) * 150, taken: false, phase: i });
  }
  const shards = [
    { kind: "shard", x: 2580, y: 1140 }, { kind: "shard", x: 2745, y: 1160 },
    { kind: "shard", x: 2660, y: 1285 },
  ].map((s, i) => ({ ...s, taken: false, phase: i * 2 }));
  return [...herbs, ...shards];
}

export function updateWanderer(e, dt, time, radius, speed) {
  e.wander -= dt;
  if (e.wander <= 0) {
    e.wander = 2 + Math.random() * 3;
    e.tx = e.homeX + (Math.random() - 0.5) * radius * 2;
    e.ty = e.homeY + (Math.random() - 0.5) * radius * 2;
  }
  const dx = e.tx - e.x, dy = e.ty - e.y;
  const d = Math.hypot(dx, dy);
  if (d > 6) {
    e.x += (dx / d) * speed * dt;
    e.y += (dy / d) * speed * dt;
    e.face = Math.atan2(dy, dx);
    e.moving = true;
  } else e.moving = false;
  e.bob = Math.sin(time * 6 + e.phase) * (e.moving ? 2 : 0.6);
}
