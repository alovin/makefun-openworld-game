// terrain.js — paints the whole valley once onto an offscreen canvas:
// biome fields, the river and lake, and the sandy courier roads. The game
// then blits the visible slice each frame, so the world can be huge and
// still run at a smooth sixty frames.

import { WORLD, ROADS, RIVER, LAKE, BRIDGE, seededRandom } from "./world-data.js";

const SCALE = 0.5; // ground canvas is half resolution; shapes are soft anyway

function blob(ctx, rnd, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  const points = 9;
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (0.72 + rnd() * 0.5);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr * 0.72;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function strokePath(ctx, pts, width, color, dash = null) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
}

export function paintGround() {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.w * SCALE;
  canvas.height = WORLD.h * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);
  const rnd = seededRandom(777);

  // Base meadow with large soft tonal patches.
  ctx.fillStyle = "#79a856";
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  const meadowTones = ["#83b25e", "#6f9c4f", "#8cb868", "#77a558"];
  for (let i = 0; i < 260; i++) {
    blob(ctx, rnd, rnd() * WORLD.w, rnd() * WORLD.h, 120 + rnd() * 260, meadowTones[i % 4]);
  }

  // Dune desert, north-west.
  for (let i = 0; i < 90; i++) blob(ctx, rnd, rnd() * 1550, rnd() * 640, 130 + rnd() * 220, i % 2 ? "#e3c07e" : "#eccf92");
  ctx.strokeStyle = "rgba(190,150,80,0.35)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 26; i++) {
    const y = 40 + i * 24, x = rnd() * 500;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 260, y - 26, x + 560, y + 6);
    ctx.stroke();
  }

  // Pine forest floor, north-east centre.
  for (let i = 0; i < 110; i++) blob(ctx, rnd, 1450 + rnd() * 1500, rnd() * 1280, 120 + rnd() * 230, i % 2 ? "#4e7a4a" : "#578552");

  // Snowfields and the Frostpeak range.
  for (let i = 0; i < 80; i++) blob(ctx, rnd, 2250 + rnd() * 1400, rnd() * 650, 130 + rnd() * 230, i % 2 ? "#e8f0f6" : "#dbe8f2");
  for (let i = 0; i < 15; i++) {
    const x = 2280 + i * 92 + rnd() * 40, base = 210 + rnd() * 130, peak = 60 + rnd() * 90;
    ctx.fillStyle = "#93a9bd";
    ctx.beginPath();
    ctx.moveTo(x - 95, base); ctx.lineTo(x, peak); ctx.lineTo(x + 95, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x - 30, peak + 44); ctx.lineTo(x, peak); ctx.lineTo(x + 30, peak + 44);
    ctx.lineTo(x + 12, peak + 34); ctx.lineTo(x, peak + 48); ctx.lineTo(x - 14, peak + 34);
    ctx.closePath(); ctx.fill();
  }

  // Mossy south-west around the mine.
  for (let i = 0; i < 80; i++) blob(ctx, rnd, rnd() * 1950, 1900 + rnd() * 720, 120 + rnd() * 220, i % 2 ? "#5d8a5e" : "#67956a");

  // Lake and river, with pale shores.
  ctx.fillStyle = "#e8d9a8";
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 26, LAKE.ry + 22, 0, 0, 6.29); ctx.fill();
  const lakeGrad = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGrad.addColorStop(0, "#6fc3d9");
  lakeGrad.addColorStop(1, "#2e7fa8");
  ctx.fillStyle = lakeGrad;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 6.29); ctx.fill();
  strokePath(ctx, RIVER, 74, "#e8d9a8");
  strokePath(ctx, RIVER, 56, "#3f96bd");
  strokePath(ctx, RIVER, 30, "#5cb2d4");

  // Courier roads: dark edge, sandy middle, pale centre dashes worn by wheels.
  for (const road of ROADS) {
    strokePath(ctx, road, 44, "rgba(122,92,52,0.55)");
    strokePath(ctx, road, 36, "#d9b878");
    strokePath(ctx, road, 26, "#e6c98c");
  }

  // Village green and market plaza.
  blob(ctx, rnd, 720, 1580, 240, "#8fbc66");
  ctx.fillStyle = "#e0c088";
  ctx.beginPath(); ctx.ellipse(720, 1580, 150, 105, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#e6c98c";
  ctx.beginPath(); ctx.ellipse(720, 520, 170, 120, 0, 0, 6.29); ctx.fill();

  // Stone bridge over the river on the harbor road.
  ctx.save();
  ctx.translate(BRIDGE.x, BRIDGE.y);
  ctx.rotate(BRIDGE.angle);
  ctx.fillStyle = "#9a958c";
  ctx.fillRect(-95, -30, 190, 60);
  ctx.fillStyle = "#b3aea4";
  ctx.fillRect(-95, -30, 190, 10);
  ctx.fillRect(-95, 20, 190, 10);
  ctx.strokeStyle = "rgba(70,66,60,0.5)";
  ctx.lineWidth = 2;
  for (let x = -80; x <= 80; x += 20) { ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x, 30); ctx.stroke(); }
  ctx.restore();

  // World edge: a ring of far hills so the valley feels enclosed and real.
  ctx.fillStyle = "#5d7a52";
  for (let x = -60; x < WORLD.w + 60; x += 110) {
    ctx.beginPath(); ctx.arc(x, -18, 92, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 50, WORLD.h + 18, 92, 0, 6.29); ctx.fill();
  }
  for (let y = -60; y < WORLD.h + 60; y += 110) {
    ctx.beginPath(); ctx.arc(-18, y, 92, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(WORLD.w + 18, y + 50, 92, 0, 6.29); ctx.fill();
  }
  return canvas;
}

export function drawGroundSlice(ctx, ground, cam, viewW, viewH) {
  // Destination is in world coordinates: the caller has already translated
  // by -cam, so the slice must land back at (cam.x, cam.y) on screen.
  ctx.drawImage(
    ground,
    cam.x * SCALE, cam.y * SCALE, viewW * SCALE, viewH * SCALE,
    cam.x, cam.y, viewW, viewH,
  );
}
