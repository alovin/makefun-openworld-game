// world-data.js — the valley itself: size, landmarks, roads, and seeded scenery.
// Everything in Emberfall Vale is placed from this file, so the minimap, the
// full map, and the 3D-feeling ground all agree about where things are.

export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: "village", name: "Emberfall Village", x: 720, y: 1560, icon: "⌂", hue: "#e8a04c" },
  { id: "windmill", name: "Windmill Hill", x: 1220, y: 980, icon: "✦", hue: "#f2d492" },
  { id: "dunes", name: "Dune Market", x: 760, y: 460, icon: "☀", hue: "#e8c96a" },
  { id: "shrine", name: "Pinewatch Shrine", x: 1980, y: 720, icon: "♣", hue: "#7fc97f" },
  { id: "peaks", name: "Frostpeak Pass", x: 2920, y: 430, icon: "▲", hue: "#cfe4f5" },
  { id: "ruin", name: "Sunken Ruin", x: 2660, y: 1120, icon: "♜", hue: "#b8a6d9" },
  { id: "mine", name: "Crystal Mine", x: 1420, y: 2140, icon: "◆", hue: "#8fd8e8" },
  { id: "beacon", name: "Beacon Tower", x: 2320, y: 1880, icon: "♨", hue: "#ff9a5c" },
  { id: "harbor", name: "Harbor of Bells", x: 3140, y: 1820, icon: "⚓", hue: "#7fb8e8" },
];

export function landmark(id) {
  return LANDMARKS.find((l) => l.id === id);
}

// The old courier roads. Each is a polyline the ground painter strokes as a
// sandy track and the route guide follows with a dashed golden line.
export const ROADS = [
  [[720, 1560], [940, 1330], [1220, 980], [1560, 840], [1980, 720]],
  [[720, 1560], [730, 1080], [760, 460]],
  [[1980, 720], [2320, 880], [2660, 1120], [2920, 1460], [3140, 1820]],
  [[720, 1560], [1040, 1840], [1420, 2140], [1880, 2020], [2320, 1880], [2760, 1860], [3140, 1820]],
  [[1980, 720], [2440, 560], [2920, 430]],
  [[1220, 980], [1420, 1500], [1420, 2140]],
  [[2660, 1120], [2500, 1520], [2320, 1880]],
];

// A river cuts the south-east; one stone bridge carries the harbor road over it.
export const RIVER = [[2280, 2600], [2400, 2240], [2620, 1980], [2860, 1760], [3220, 1560], [3600, 1420]];
export const BRIDGE = { x: 2760, y: 1860, angle: -0.12 };
export const LAKE = { x: 3220, y: 2100, rx: 430, ry: 300 };

// Deterministic scatter so every visit grows the same forest.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function nearRoad(x, y, pad) {
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i];
      const [bx, by] = road[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < pad) return true;
    }
  }
  return false;
}

function nearLandmark(x, y, pad) {
  return LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < pad);
}

export function biomeAt(x, y) {
  const lakeD = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (lakeD < 1) return "lake";
  if (y < 620 && x < 1500) return "dunes";
  if (y < 640 && x > 2300) return "snow";
  if (x > 1500 && y < 1250) return "pine";
  if (y > 1950 && x < 1900) return "moss";
  return "meadow";
}

export function buildScenery() {
  const rnd = seededRandom(20261224);
  const trees = [], rocks = [], flowers = [], tufts = [], crystals = [], cacti = [];
  for (let i = 0; i < 2600; i++) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 60 + rnd() * (WORLD.h - 120);
    const biome = biomeAt(x, y);
    if (biome === "lake" || nearRoad(x, y, 46) || nearLandmark(x, y, 150)) continue;
    const roll = rnd();
    if (biome === "pine" && roll < 0.72) trees.push({ x, y, s: 0.8 + rnd() * 0.7, kind: "pine", sway: rnd() * 6.28 });
    else if (biome === "meadow" && roll < 0.3) trees.push({ x, y, s: 0.75 + rnd() * 0.6, kind: "oak", sway: rnd() * 6.28 });
    else if (biome === "moss" && roll < 0.4) trees.push({ x, y, s: 0.7 + rnd() * 0.5, kind: "willow", sway: rnd() * 6.28 });
    else if (biome === "dunes" && roll < 0.35) cacti.push({ x, y, s: 0.7 + rnd() * 0.6 });
    else if (biome === "snow" && roll < 0.45) trees.push({ x, y, s: 0.8 + rnd() * 0.6, kind: "frostpine", sway: rnd() * 6.28 });
    else if (roll < 0.42) rocks.push({ x, y, s: 0.5 + rnd() * 1.1, rot: rnd() * 6.28 });
    else if (roll < 0.68) flowers.push({ x, y, hue: ["#f2a7c3", "#ffd166", "#c3a6f2", "#ffffff"][i % 4] });
    else tufts.push({ x, y, s: 0.7 + rnd() * 0.7 });
  }
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 6.28, r = 90 + rnd() * 300;
    crystals.push({ x: 1420 + Math.cos(a) * r, y: 2140 + Math.sin(a) * r * 0.7, s: 0.6 + rnd(), hue: i % 3 });
  }
  trees.sort((a, b) => a.y - b.y);
  return { trees, rocks, flowers, tufts, crystals, cacti };
}

// Buildings: houses ring the village, stalls crowd the market, and so on.
// kind drives the painter in render.js; every roof is a different warm colour.
export const BUILDINGS = [
  { kind: "hall", x: 720, y: 1480, w: 150, h: 104, roof: "#a34a32", label: "Courier Hall" },
  { kind: "house", x: 560, y: 1580, w: 96, h: 72, roof: "#c46a3a" },
  { kind: "house", x: 880, y: 1600, w: 96, h: 72, roof: "#8a5a8e" },
  { kind: "house", x: 600, y: 1720, w: 88, h: 66, roof: "#4e7a6a" },
  { kind: "house", x: 860, y: 1740, w: 88, h: 66, roof: "#b8543f" },
  { kind: "house", x: 720, y: 1330, w: 84, h: 62, roof: "#d19a44" },
  { kind: "windmill", x: 1220, y: 940, w: 92, h: 150, roof: "#7a4a2e", label: "Windmill" },
  { kind: "house", x: 1080, y: 1080, w: 84, h: 62, roof: "#a34a32" },
  { kind: "stall", x: 640, y: 500, w: 86, h: 54, roof: "#c94f6d" },
  { kind: "stall", x: 800, y: 430, w: 86, h: 54, roof: "#3e7cb1" },
  { kind: "stall", x: 700, y: 610, w: 86, h: 54, roof: "#e8a04c" },
  { kind: "shrine", x: 1980, y: 680, w: 130, h: 96, roof: "#3f6b4f", label: "Pinewatch Shrine" },
  { kind: "ruin", x: 2660, y: 1080, w: 170, h: 120, roof: "#6a5a8e", label: "Sunken Ruin" },
  { kind: "mine", x: 1420, y: 2100, w: 140, h: 100, roof: "#4a4a5e", label: "Crystal Mine" },
  { kind: "tower", x: 2320, y: 1820, w: 86, h: 190, roof: "#8e3b2e", label: "Beacon Tower" },
  { kind: "lighthouse", x: 3260, y: 1680, w: 70, h: 180, roof: "#c94f4f", label: "Bell Lighthouse" },
  { kind: "house", x: 3020, y: 1760, w: 92, h: 68, roof: "#3e7cb1" },
  { kind: "house", x: 3080, y: 1940, w: 92, h: 68, roof: "#c46a3a" },
  { kind: "stall", x: 2960, y: 1900, w: 86, h: 54, roof: "#7fc97f" },
  { kind: "cabin", x: 2920, y: 400, w: 96, h: 70, roof: "#5e4632", label: "Frostpeak Cabin" },
];
