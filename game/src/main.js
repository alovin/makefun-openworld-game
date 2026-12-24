// main.js — Emberfall Vale: an open-world courier adventure.
// Ride Cinder across a 3600×2600 valley of dunes, pinewoods, snowfields and
// a bell harbor; follow the golden route through eight quests, gather, light
// beacons, and fight the ruin guardians. Keyboard and mouse, no network.

import { WORLD, BUILDINGS, LAKE, BRIDGE, buildScenery, biomeAt } from "./world-data.js";
import { QUESTS, nearestLandmarkName } from "./quests.js";
import { makePlayer, makeHorse, makeVillagers, makeWildlife, makeGuardians, makePickups, updateWanderer } from "./entities.js";
import { paintGround, drawGroundSlice } from "./terrain.js";
import {
  drawTree, drawRock, drawCrystal, drawBuilding, drawPerson, drawHorse,
  drawAnimal, drawGuardian, drawPickup, drawRoute, drawParticles,
} from "./render.js";
import {
  drawQuestPanel, drawCompass, drawVitals, drawControlsHint,
  drawLocationBanner, drawMinimap, drawFullMap,
} from "./hud.js";
import { startAudio, sfx } from "./audio.js";

const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const titleCard = document.getElementById("title-card");
const toastEl = document.getElementById("toast");

const scenery = buildScenery();
const ground = paintGround();
const player = makePlayer();
const horse = makeHorse();
const villagers = makeVillagers();
const wildlife = makeWildlife();
const guardians = makeGuardians();
const pickups = makePickups();

const state = {
  started: false, questIndex: 0, mapOpen: false, time: 0,
  dayPhase: 0.32, shrineLit: false, beaconLit: false,
  bannerName: "", bannerAlpha: 0, lastPlace: "",
  particles: [], birds: [], waypoint: null, finished: false,
};
const cam = { x: player.x - 640, y: player.y - 360, zoom: 1 };
const keys = new Set();
const mouse = { x: 640, y: 360, down: false };
let toastTimer = 0;
let stepTimer = 0;
let birdTimer = 4;

function toast(text, seconds = 4.2) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  toastTimer = seconds;
}

function quest() {
  return QUESTS[state.questIndex] || null;
}

function questTarget() {
  const q = quest();
  return q ? q.target : state.waypoint;
}

function burst(x, y, color, count = 22, speed = 130) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 55,
      life: 0.7 + Math.random() * 0.7, maxLife: 1.4,
      size: 2.5 + Math.random() * 4, color,
    });
  }
}

function completeQuest() {
  const q = quest();
  if (!q) return;
  player.coins += q.reward;
  if (q.id === "brazier") state.shrineLit = true;
  if (q.id === "beacon") { state.beaconLit = true; sfx.bell(); }
  if (q.id === "letter") sfx.bell();
  burst(player.x, player.y - 50, "#ffd166", 36, 170);
  sfx.quest();
  state.questIndex++;
  if (state.questIndex >= QUESTS.length) {
    state.finished = true;
    toast(`${q.done}  (Quest complete: +${q.reward} coins)`, 8);
  } else {
    toast(`${q.done}  (+${q.reward} coins)`, 6.5);
  }
}

function blocked(x, y) {
  if (x < 70 || y < 70 || x > WORLD.w - 70 || y > WORLD.h - 70) return true;
  const lakeD = ((x - LAKE.x) / (LAKE.rx - 8)) ** 2 + ((y - LAKE.y) / (LAKE.ry - 8)) ** 2;
  if (lakeD < 1) return true;
  // River band, except on the stone bridge.
  const riverDist = Math.abs((y - 2600) - (x - 2280) * -0.86);
  const nearBridge = Math.hypot(x - BRIDGE.x, y - BRIDGE.y) < 120;
  if (x > 2250 && x < 3350 && riverDist < 58 && !nearBridge && y > 1400) return true;
  for (const b of BUILDINGS) {
    if (b.kind === "stall") continue;
    if (Math.abs(x - b.x) < b.w / 2 - 6 && y > b.y - 6 && y < b.y + b.h / 2 + 8) return true;
  }
  return false;
}

function tryMove(entity, dx, dy) {
  if (!blocked(entity.x + dx, entity.y)) entity.x += dx;
  if (!blocked(entity.x, entity.y + dy)) entity.y += dy;
}

function interact() {
  const q = quest();
  if (!player.mounted && Math.hypot(player.x - horse.x, player.y - horse.y) < 78) {
    player.mounted = true;
    sfx.mount();
    toast("You mount Cinder. Shift to gallop — the old roads are fastest.");
    return;
  }
  if (player.mounted) {
    player.mounted = false;
    horse.x = player.x + 34;
    horse.y = player.y + 10;
    horse.face = player.face;
    toast("You slide down from Cinder's back.");
    return;
  }
  if (q && !q.collect && Math.hypot(player.x - q.target.x, player.y - q.target.y) < 105) {
    completeQuest();
    return;
  }
  for (const v of villagers) {
    if (Math.hypot(player.x - v.x, player.y - v.y) < 80) {
      toast(`${v.name}: “${v.line}”`);
      return;
    }
  }
  toast("Nothing to do here — follow the golden route.");
}

function strike() {
  if (player.swing > 0) return;
  player.swing = 0.32;
  sfx.swing();
  const reach = player.mounted ? 110 : 96;
  for (const g of guardians) {
    if (!g.alive) continue;
    const d = Math.hypot(g.x - player.x, g.y - player.y);
    if (d < reach) {
      g.hp--;
      g.flash = 0.25;
      g.x += ((g.x - player.x) / (d || 1)) * 34;
      g.y += ((g.y - player.y) / (d || 1)) * 34;
      burst(g.x, g.y - 46, "#c3a6f2", 16, 140);
      sfx.hit();
      if (g.hp <= 0) {
        g.alive = false;
        player.coins += 15;
        burst(g.x, g.y - 46, "#e8dfff", 42, 210);
        toast("A guardian dissolves into violet sparks. +15 coins.");
      }
    }
  }
}

function update(dt) {
  state.time += dt;
  const time = state.time;
  state.dayPhase = (state.dayPhase + dt / 420) % 1;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.classList.remove("show");
  }
  if (!state.started) {
    // Title backdrop: a slow pan over the village.
    cam.x = 720 - canvas.width / 2 + Math.sin(time * 0.08) * 130;
    cam.y = 1560 - canvas.height / 2 + Math.cos(time * 0.06) * 60;
    for (const v of villagers) updateWanderer(v, dt, time, 90, 26);
    return;
  }

  // --- movement -----------------------------------------------------------
  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;
  const moving = mx !== 0 || my !== 0;
  const sprinting = (keys.has("shift")) && player.stamina > 1 && moving;
  const onRoad = biomeAt(player.x, player.y) === "meadow";
  let speed = player.mounted ? 335 : 205;
  if (sprinting) speed *= player.mounted ? 1.55 : 1.45;
  if (player.mounted && onRoad) speed *= 1.12;
  if (moving) {
    const len = Math.hypot(mx, my);
    const vx = (mx / len) * speed * dt;
    const vy = (my / len) * speed * dt * 0.88;
    tryMove(player, vx, vy);
    player.face = Math.atan2(my, mx);
    player.walk += dt * (player.mounted ? 13 : 9);
    if (sprinting) player.stamina = Math.max(0, player.stamina - dt * (player.mounted ? 9 : 17));
    stepTimer -= dt;
    if (stepTimer <= 0) {
      stepTimer = player.mounted ? 0.24 : 0.34;
      if (player.mounted) sfx.hoof(); else sfx.step();
      if (player.mounted && sprinting) {
        state.particles.push({
          x: player.x - Math.cos(player.face) * 34, y: player.y + 14,
          vx: -Math.cos(player.face) * 40, vy: -18,
          life: 0.55, maxLife: 0.55, size: 6, color: "rgba(232,217,168,0.8)",
        });
      }
    }
  } else {
    player.stamina = Math.min(100, player.stamina + dt * 13);
  }
  if (player.swing > 0) player.swing -= dt;
  if (player.hurt > 0) player.hurt -= dt;
  player.hp = Math.min(100, player.hp + dt * 1.1);

  if (player.mounted) {
    horse.x = player.x;
    horse.y = player.y + 6;
    horse.face = player.face;
  } else {
    horse.graze += dt;
    if (Math.hypot(player.x - horse.x, player.y - horse.y) > 520) {
      // Cinder trots after a courier who wandered too far.
      const d = Math.hypot(player.x - horse.x, player.y - horse.y);
      horse.x += ((player.x - horse.x) / d) * 240 * dt;
      horse.y += ((player.y - horse.y) / d) * 240 * dt;
      horse.face = Math.atan2(player.y - horse.y, player.x - horse.x);
    }
  }

  for (const v of villagers) updateWanderer(v, dt, time, 95, 30);
  for (const a of wildlife) updateWanderer(a, dt, time, 150, a.kind === "duck" ? 16 : 34);

  // --- guardians ----------------------------------------------------------
  for (const g of guardians) {
    if (!g.alive) continue;
    if (g.flash > 0) g.flash -= dt;
    const d = Math.hypot(player.x - g.x, player.y - g.y);
    if (d < 380 && d > 52) {
      g.x += ((player.x - g.x) / d) * 118 * dt;
      g.y += ((player.y - g.y) / d) * 118 * dt;
    } else if (d >= 380) {
      g.x += (g.homeX - g.x) * dt * 0.4;
      g.y += (g.homeY - g.y) * dt * 0.4;
    }
    if (d < 58 && player.hurt <= 0) {
      player.hp = Math.max(8, player.hp - 11);
      player.hurt = 0.9;
      sfx.hurt();
      burst(player.x, player.y - 40, "#e86a5c", 14, 120);
      toast("A guardian's chill bites! Strike back with F.");
    }
  }

  // --- pickups and quest progress ----------------------------------------
  const q = quest();
  for (const p of pickups) {
    if (p.taken) continue;
    const wanted = q && q.collect === p.kind;
    if (!wanted) continue;
    if (Math.hypot(player.x - p.x, player.y - p.y) < 52) {
      p.taken = true;
      if (p.kind === "herb") player.herbs++;
      else player.shards++;
      sfx.pickup();
      burst(p.x, p.y - 24, p.kind === "herb" ? "#ff9a3c" : "#c3a6f2", 20, 130);
      const have = p.kind === "herb" ? player.herbs : player.shards;
      toast(`${p.kind === "herb" ? "Ember herb" : "Relic shard"} gathered (${have}/${q.need}).`);
      if (have >= q.need) completeQuest();
    }
  }

  // --- ambience -----------------------------------------------------------
  birdTimer -= dt;
  if (birdTimer <= 0) {
    birdTimer = 5 + Math.random() * 7;
    sfx.bird();
    state.birds.push({ x: cam.x - 60, y: cam.y + 60 + Math.random() * 200, vx: 95, phase: Math.random() * 6 });
  }
  state.birds = state.birds.filter((b) => b.x < cam.x + canvas.width / cam.zoom + 120);
  for (const b of state.birds) b.x += b.vx * dt;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  const place = nearestLandmarkName(player.x, player.y);
  if (place !== state.lastPlace && place !== "The Open Vale") {
    state.bannerName = place;
    state.bannerAlpha = 3.2;
  }
  state.lastPlace = place;
  if (state.bannerAlpha > 0) state.bannerAlpha -= dt * 0.55;

  // Camera follows with a soft lead toward the facing direction.
  const viewW = canvas.width / cam.zoom, viewH = canvas.height / cam.zoom;
  const tx = player.x - viewW / 2 + Math.cos(player.face) * 46;
  const ty = player.y - viewH / 2 + Math.sin(player.face) * 30;
  cam.x += (tx - cam.x) * Math.min(1, dt * 4.2);
  cam.y += (ty - cam.y) * Math.min(1, dt * 4.2);
  cam.x = Math.max(-40, Math.min(WORLD.w - viewW + 40, cam.x));
  cam.y = Math.max(-40, Math.min(WORLD.h - viewH + 40, cam.y));
}

function drawWorld() {
  const viewW = canvas.width / cam.zoom, viewH = canvas.height / cam.zoom;
  ctx.fillStyle = "#79a856";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawGroundSlice(ctx, ground, cam, viewW, viewH);

  const target = state.started ? questTarget() : null;
  if (target) drawRoute(ctx, player, target, state.time);

  // Depth-sorted draw list: everything standing on the ground.
  const drawables = [];
  const inView = (x, y, pad = 130) => x > cam.x - pad && x < cam.x + viewW + pad && y > cam.y - pad && y < cam.y + viewH + pad;
  for (const t of scenery.trees) if (inView(t.x, t.y)) drawables.push({ y: t.y, draw: () => drawTree(ctx, t, state.time) });
  for (const r of scenery.rocks) if (inView(r.x, r.y)) drawables.push({ y: r.y, draw: () => drawRock(ctx, r) });
  for (const c of scenery.crystals) if (inView(c.x, c.y)) drawables.push({ y: c.y, draw: () => drawCrystal(ctx, c, state.time) });
  for (const c of scenery.cacti) {
    if (!inView(c.x, c.y)) continue;
    drawables.push({
      y: c.y,
      draw: () => {
        ctx.strokeStyle = "#4e8a5a";
        ctx.lineWidth = 11 * c.s;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y - 52 * c.s); ctx.stroke();
        ctx.lineWidth = 8 * c.s;
        ctx.beginPath(); ctx.moveTo(c.x, c.y - 30 * c.s); ctx.lineTo(c.x - 18 * c.s, c.y - 30 * c.s); ctx.lineTo(c.x - 18 * c.s, c.y - 46 * c.s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(c.x, c.y - 38 * c.s); ctx.lineTo(c.x + 18 * c.s, c.y - 38 * c.s); ctx.lineTo(c.x + 18 * c.s, c.y - 54 * c.s); ctx.stroke();
        ctx.fillStyle = "#f2a7c3";
        ctx.beginPath(); ctx.arc(c.x, c.y - 56 * c.s, 5, 0, 6.29); ctx.fill();
      },
    });
  }
  for (const f of scenery.flowers) {
    if (!inView(f.x, f.y, 30)) continue;
    drawables.push({
      y: f.y - 400, // flowers hug the ground, always under feet
      draw: () => {
        ctx.fillStyle = f.hue;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(f.x + Math.cos(i * 1.57) * 4, f.y + Math.sin(i * 1.57) * 3, 3.2, 0, 6.29);
          ctx.fill();
        }
        ctx.fillStyle = "#ffd166";
        ctx.beginPath(); ctx.arc(f.x, f.y, 2.4, 0, 6.29); ctx.fill();
      },
    });
  }
  for (const b of BUILDINGS) if (inView(b.x, b.y, 240)) drawables.push({ y: b.y + b.h / 2, draw: () => drawBuilding(ctx, b, state.time, state) });
  for (const p of pickups) if (inView(p.x, p.y)) drawables.push({ y: p.y, draw: () => drawPickup(ctx, p, state.time) });
  for (const a of wildlife) if (inView(a.x, a.y)) drawables.push({ y: a.y, draw: () => drawAnimal(ctx, a, state.time) });
  for (const v of villagers) {
    if (!inView(v.x, v.y)) continue;
    const near = Math.hypot(player.x - v.x, player.y - v.y) < 190;
    drawables.push({ y: v.y, draw: () => drawPerson(ctx, v, state.time, { name: near ? v.name : null }) });
  }
  for (const g of guardians) if (inView(g.x, g.y)) drawables.push({ y: g.y, draw: () => drawGuardian(ctx, g, state.time) });
  if (!player.mounted) {
    drawables.push({ y: horse.y, draw: () => drawHorse(ctx, horse, state.time, false, false) });
    drawables.push({
      y: player.y,
      draw: () => drawPerson(ctx, player, state.time, {
        coat: "#2e6b7a", hood: "#e86a4c", scarf: true, satchel: true, name: "Wren",
      }),
    });
  } else {
    const gallop = state.shotGallop || keys.has("shift") && (keys.has("w") || keys.has("a") || keys.has("s") || keys.has("d"));
    drawables.push({ y: player.y + 6, draw: () => drawHorse(ctx, horse, state.time, true, gallop) });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // Sword swing arc.
  if (player.swing > 0) {
    ctx.save();
    ctx.translate(player.x, player.y - 34);
    ctx.rotate(player.face);
    ctx.strokeStyle = "rgba(255,243,214,0.9)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    const sweep = 1 - player.swing / 0.32;
    ctx.beginPath();
    ctx.arc(0, 0, 62, -1.1 + sweep * 1.9, -0.4 + sweep * 1.9);
    ctx.stroke();
    ctx.restore();
  }
  drawParticles(ctx, state.particles);

  // Birds crossing the sky.
  ctx.strokeStyle = "rgba(40,48,70,0.75)";
  ctx.lineWidth = 2.6;
  for (const b of state.birds) {
    const flap = Math.sin(state.time * 9 + b.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 13, b.y + flap);
    ctx.quadraticCurveTo(b.x, b.y - 5, b.x + 13, b.y + flap);
    ctx.stroke();
  }
  ctx.restore();

  // Golden-hour wash that deepens as the day turns.
  const warmth = 0.10 + Math.max(0, Math.sin(state.dayPhase * Math.PI * 2)) * 0.10;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, `rgba(255,180,90,${warmth})`);
  grad.addColorStop(1, `rgba(70,60,130,${warmth * 0.8})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (player.hurt > 0.55) {
    ctx.fillStyle = "rgba(200,60,50,0.16)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function clockText() {
  const hours = 6 + state.dayPhase * 14;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function drawHud() {
  if (!state.started) return;
  const q = quest();
  const target = questTarget();
  const distance = target ? Math.hypot(target.x - player.x, target.y - player.y) : null;
  drawQuestPanel(ctx, q, `${Math.min(state.questIndex + 1, QUESTS.length)}/${QUESTS.length}`, distance);
  drawCompass(ctx, canvas.width, player, target);
  drawMinimap(ctx, canvas.width, player, target);
  drawVitals(ctx, canvas.height, player, nearestLandmarkName(player.x, player.y), clockText());
  drawControlsHint(ctx, canvas.width, canvas.height);
  drawLocationBanner(ctx, canvas.width, state.bannerName, state.bannerAlpha);
  if (state.mapOpen) drawFullMap(ctx, canvas.width, canvas.height, player, target, q);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawWorld();
  drawHud();
  requestAnimationFrame(frame);
}

function resize() {
  canvas.width = Math.min(1600, window.innerWidth);
  canvas.height = Math.min(1000, window.innerHeight);
}
window.addEventListener("resize", resize);
resize();

function startGame() {
  if (state.started) return;
  state.started = true;
  titleCard.classList.add("hidden");
  startAudio();
  toast("Elder Mara waits by the Courier Hall. Follow the golden route — or roam anywhere.");
  state.bannerName = "Emberfall Village";
  state.bannerAlpha = 3.2;
}
document.getElementById("start-btn").addEventListener("click", startGame);

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
  if (!state.started && (key === "enter" || key === " ")) { startGame(); return; }
  keys.add(key === " " ? "space" : key);
  if (key === "shift") keys.add("shift");
  if (key === "e") interact();
  if (key === "f" || key === " ") strike();
  if (key === "m") state.mapOpen = !state.mapOpen;
});
window.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  keys.delete(key === " " ? "space" : key);
  if (key === "shift") keys.delete("shift");
});
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  if (state.started && !keys.size) {
    const wx = cam.x + mouse.x / cam.zoom;
    const wy = cam.y + mouse.y / cam.zoom;
    player.face = Math.atan2(wy - player.y, wx - player.x);
  }
});
canvas.addEventListener("mousedown", (e) => {
  startAudio();
  if (!state.started) return;
  const wx = cam.x + mouse.x / cam.zoom;
  const wy = cam.y + mouse.y / cam.zoom;
  player.face = Math.atan2(wy - player.y, wx - player.x);
  if (e.shiftKey) {
    state.waypoint = { x: wx, y: wy };
    toast("Waypoint set. The golden route will guide you once the current quest is done.");
  } else strike();
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  cam.zoom = Math.max(0.62, Math.min(1.5, cam.zoom * (e.deltaY < 0 ? 1.09 : 0.92)));
}, { passive: false });

// Screenshot staging: ?shot=cover|map|forest|harbor places the courier at a
// story beat so the entry screenshots are real renders of this same code.
function stageShot(name) {
  state.started = true;
  titleCard.classList.add("hidden");
  cam.zoom = 1;
  if (name === "cover") {
    state.questIndex = 1;
    player.x = 905; player.y = 1415; player.mounted = true; player.face = -0.85;
    horse.x = player.x; horse.y = player.y + 6; horse.face = player.face;
    state.shotGallop = true;
    state.bannerName = "Emberfall Village";
    state.bannerAlpha = 3;
    toast("Parcel for the Miller — ride north to Windmill Hill.", 30);
  } else if (name === "map") {
    state.questIndex = 1;
    player.x = 980; player.y = 1370; player.mounted = true; player.face = -0.85;
    horse.x = player.x; horse.y = player.y + 6; horse.face = player.face;
    state.mapOpen = true;
  } else if (name === "forest") {
    state.questIndex = 2;
    state.shrineLit = false;
    player.x = 1980; player.y = 920; player.face = -Math.PI / 2; player.herbs = 2;
    horse.x = 1860; horse.y = 960; horse.face = 0.4;
    state.bannerName = "Pinewatch Shrine";
    state.bannerAlpha = 3;
    toast("Ember herb gathered (2/5).", 30);
  } else if (name === "harbor") {
    state.questIndex = 6;
    state.shrineLit = true;
    state.beaconLit = true;
    player.x = 2820; player.y = 1846; player.mounted = true; player.face = -0.12;
    player.coins = 182; player.herbs = 5; player.shards = 3;
    horse.x = player.x; horse.y = player.y + 6; horse.face = player.face;
    state.shotGallop = true;
    state.bannerName = "Harbor of Bells";
    state.bannerAlpha = 3;
    toast("Letter for the Captain — cross the stone bridge east.", 30);
  }
  cam.x = player.x - canvas.width / 2;
  cam.y = player.y - canvas.height / 2;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);
requestAnimationFrame(frame);
