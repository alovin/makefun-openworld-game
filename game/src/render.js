// render.js — draws everything that stands on the ground: trees, buildings
// with real roofs, the courier and Cinder, villagers, wildlife, guardians,
// and the golden route line that pulls the player toward the next task.

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(30,40,25,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 6.29);
  ctx.fill();
}

export function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 1.1 + t.sway) * 2.2;
  shadow(ctx, t.x + 8, t.y + 6, 26 * t.s, 9 * t.s);
  ctx.fillStyle = "#6a4a2e";
  ctx.fillRect(t.x - 4 * t.s, t.y - 16 * t.s, 8 * t.s, 18 * t.s);
  if (t.kind === "pine" || t.kind === "frostpine") {
    const greens = t.kind === "pine" ? ["#2e5d3a", "#38704a", "#458557"] : ["#3a6b5e", "#4a8271", "#e8f2f8"];
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 10) * t.s, y = t.y - (18 + i * 26) * t.s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(t.x - w / 2 + sway * i * 0.4, y);
      ctx.lineTo(t.x + sway * (i + 1) * 0.4, y - 42 * t.s);
      ctx.lineTo(t.x + w / 2 + sway * i * 0.4, y);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    const tones = t.kind === "willow" ? ["#5e9c5a", "#74b56e", "#8cc984"] : ["#4e8a44", "#63a355", "#7ab868"];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28;
      ctx.fillStyle = tones[i % 3];
      ctx.beginPath();
      ctx.arc(t.x + Math.cos(a) * 17 * t.s + sway, t.y - 42 * t.s + Math.sin(a) * 12 * t.s, 24 * t.s, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = tones[2];
    ctx.beginPath();
    ctx.arc(t.x + sway, t.y - 56 * t.s, 25 * t.s, 0, 6.29);
    ctx.fill();
    if (t.kind === "oak") {
      ctx.fillStyle = "#e86a5c";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(t.x + Math.sin(i * 2.4) * 26 * t.s + sway, t.y - (38 + (i % 3) * 13) * t.s, 3.4, 0, 6.29);
        ctx.fill();
      }
    }
  }
}

export function drawRock(ctx, r) {
  shadow(ctx, r.x + 5, r.y + 4, 20 * r.s, 7 * r.s);
  ctx.save();
  ctx.translate(r.x, r.y);
  ctx.rotate(r.rot);
  ctx.fillStyle = "#8d9299";
  ctx.beginPath();
  ctx.moveTo(-20 * r.s, 6 * r.s); ctx.lineTo(-10 * r.s, -14 * r.s);
  ctx.lineTo(8 * r.s, -18 * r.s); ctx.lineTo(20 * r.s, 2 * r.s); ctx.lineTo(12 * r.s, 9 * r.s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a8aeb5";
  ctx.beginPath();
  ctx.moveTo(-10 * r.s, -14 * r.s); ctx.lineTo(8 * r.s, -18 * r.s); ctx.lineTo(6 * r.s, -2 * r.s); ctx.lineTo(-6 * r.s, -1 * r.s);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCrystal(ctx, c, time) {
  const glow = 0.55 + Math.sin(time * 2.4 + c.x * 0.01) * 0.25;
  const hues = ["#7fe3f2", "#c3a6f2", "#8ff2c8"];
  shadow(ctx, c.x, c.y + 4, 14 * c.s, 5 * c.s);
  ctx.fillStyle = hues[c.hue];
  ctx.globalAlpha = 0.75 + glow * 0.25;
  ctx.beginPath();
  ctx.moveTo(c.x - 9 * c.s, c.y); ctx.lineTo(c.x, c.y - 44 * c.s); ctx.lineTo(c.x + 9 * c.s, c.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.moveTo(c.x - 3 * c.s, c.y - 6 * c.s); ctx.lineTo(c.x, c.y - 40 * c.s); ctx.lineTo(c.x + 3 * c.s, c.y - 6 * c.s);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawBuilding(ctx, b, time, state) {
  shadow(ctx, b.x + 14, b.y + b.h / 2 + 8, b.w * 0.62, 16);
  const left = b.x - b.w / 2, top = b.y - b.h / 2;
  if (b.kind === "windmill") {
    ctx.fillStyle = "#e8dcc2";
    ctx.beginPath();
    ctx.moveTo(left + 14, b.y + 60); ctx.lineTo(left + 30, top + 40);
    ctx.lineTo(left + b.w - 30, top + 40); ctx.lineTo(left + b.w - 14, b.y + 60);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(left + 18, top + 46); ctx.lineTo(b.x, top + 2); ctx.lineTo(left + b.w - 18, top + 46);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5e4632";
    ctx.fillRect(b.x - 11, b.y + 22, 22, 38);
    // Four sails turning in the valley wind.
    ctx.save();
    ctx.translate(b.x, top + 44);
    ctx.rotate(time * 0.55);
    ctx.fillStyle = "#f4ead2";
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -78); ctx.stroke();
      ctx.fillRect(2, -78, 20, 62);
      ctx.strokeRect(2, -78, 20, 62);
    }
    ctx.restore();
    ctx.fillStyle = "#5e4632";
    ctx.beginPath(); ctx.arc(b.x, top + 44, 8, 0, 6.29); ctx.fill();
    return;
  }
  if (b.kind === "tower" || b.kind === "lighthouse") {
    const lit = b.kind === "tower" ? state.beaconLit : true;
    ctx.fillStyle = b.kind === "tower" ? "#b8a88e" : "#f2ece0";
    ctx.beginPath();
    ctx.moveTo(left + 8, b.y + 70); ctx.lineTo(left + 20, top + 34);
    ctx.lineTo(left + b.w - 20, top + 34); ctx.lineTo(left + b.w - 8, b.y + 70);
    ctx.closePath(); ctx.fill();
    if (b.kind === "lighthouse") {
      ctx.fillStyle = "#c94f4f";
      ctx.fillRect(left + 14, top + 84, b.w - 28, 26);
      ctx.fillRect(left + 11, top + 138, b.w - 22, 26);
    }
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(left + 6, top + 38); ctx.lineTo(b.x, top - 8); ctx.lineTo(left + b.w - 6, top + 38);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit ? "#ffd166" : "#5e5a52";
    ctx.beginPath(); ctx.arc(b.x, top + 30, 13, 0, 6.29); ctx.fill();
    if (lit) {
      const flicker = 0.16 + Math.sin(time * 3.1) * 0.04;
      const grad = ctx.createRadialGradient(b.x, top + 30, 8, b.x, top + 30, 190);
      grad.addColorStop(0, `rgba(255,190,90,${flicker + 0.12})`);
      grad.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(b.x, top + 30, 190, 0, 6.29); ctx.fill();
      if (b.kind === "tower") {
        ctx.fillStyle = "rgba(255,200,110,0.20)";
        ctx.beginPath();
        ctx.moveTo(b.x - 9, top + 26); ctx.lineTo(b.x + 9, top + 26);
        ctx.lineTo(b.x + 46, top - 320); ctx.lineTo(b.x - 46, top - 320);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = "#5e4632";
    ctx.fillRect(b.x - 10, b.y + 34, 20, 36);
    return;
  }
  if (b.kind === "ruin" || b.kind === "mine") {
    ctx.fillStyle = b.kind === "ruin" ? "#7a7290" : "#5e5a6e";
    ctx.beginPath();
    ctx.moveTo(left, b.y + 46); ctx.lineTo(left + 26, top + 16); ctx.lineTo(left + b.w - 40, top);
    ctx.lineTo(left + b.w, b.y + 30); ctx.lineTo(left + b.w - 16, b.y + 52);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2c2838";
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 26, 30, 36, 0, Math.PI, 0);
    ctx.fillRect(b.x - 30, b.y + 24, 60, 26);
    ctx.fill();
    // Broken columns / mine timbers.
    ctx.fillStyle = b.kind === "ruin" ? "#a49abe" : "#7a5a38";
    for (const dx of [-62, -38, 40, 64]) ctx.fillRect(b.x + dx - 6, b.y - 26 - Math.abs(dx) * 0.2, 12, 74);
    if (b.kind === "mine") {
      ctx.strokeStyle = "#4a4a52";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(b.x - 14, b.y + 52); ctx.lineTo(b.x - 60, b.y + 108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x + 14, b.y + 52); ctx.lineTo(b.x + 44, b.y + 108); ctx.stroke();
    }
    return;
  }
  if (b.kind === "shrine") {
    ctx.fillStyle = "#d8cdb2";
    ctx.fillRect(left, top + 34, b.w, b.h - 34);
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(left - 16, top + 40); ctx.lineTo(b.x, top - 22); ctx.lineTo(left + b.w + 16, top + 40);
    ctx.lineTo(left + b.w - 6, top + 40); ctx.lineTo(b.x, top + 2); ctx.lineTo(left + 6, top + 40);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a6a44";
    for (const dx of [-48, 48]) ctx.fillRect(b.x + dx - 6, top + 36, 12, b.h - 36);
    // The brazier: dark until the herbs light it, then a tall gold flame.
    ctx.fillStyle = "#4a4038";
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 58, 26, 12, 0, 0, 6.29); ctx.fill();
    ctx.fillRect(b.x - 4, b.y + 58, 8, 22);
    if (state.shrineLit) {
      const f = Math.sin(time * 9) * 5;
      ctx.fillStyle = "#ff9a3c";
      ctx.beginPath();
      ctx.moveTo(b.x - 16, b.y + 56); ctx.quadraticCurveTo(b.x + f, b.y + 6, b.x, b.y - 26);
      ctx.quadraticCurveTo(b.x - f, b.y + 10, b.x + 16, b.y + 56);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(b.x - 8, b.y + 56); ctx.quadraticCurveTo(b.x, b.y + 22, b.x + 2, b.y + 2);
      ctx.quadraticCurveTo(b.x + 8, b.y + 26, b.x + 8, b.y + 56);
      ctx.closePath(); ctx.fill();
    }
    return;
  }
  // Houses, hall, cabins, market stalls.
  ctx.fillStyle = b.kind === "stall" ? "#e8d0a0" : "#f0e2c4";
  ctx.fillRect(left, top + 26, b.w, b.h - 26);
  ctx.fillStyle = "rgba(140,105,65,0.35)";
  ctx.fillRect(left, top + b.h - 12, b.w, 12);
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(left - 12, top + 34); ctx.lineTo(b.x, top - (b.kind === "hall" ? 34 : 24));
  ctx.lineTo(left + b.w + 12, top + 34); ctx.lineTo(left + b.w - 4, top + 34);
  ctx.lineTo(b.x, top - 2); ctx.lineTo(left + 4, top + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(left - 12, top + 34); ctx.lineTo(b.x, top - (b.kind === "hall" ? 34 : 24));
  ctx.lineTo(b.x, top - 2); ctx.lineTo(left + 4, top + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5e4632";
  ctx.fillRect(b.x - 11, top + b.h - 42, 22, 42);
  ctx.fillStyle = "#ffd98a";
  for (const dx of [-b.w / 3, b.w / 3]) ctx.fillRect(b.x + dx - 9, top + 48, 18, 18);
  ctx.strokeStyle = "#8a6a44";
  ctx.lineWidth = 2;
  for (const dx of [-b.w / 3, b.w / 3]) ctx.strokeRect(b.x + dx - 9, top + 48, 18, 18);
  if (b.kind === "stall") {
    const goods = ["#e86a5c", "#ffd166", "#7fc97f", "#c3a6f2"];
    goods.forEach((g, i) => {
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(left + 16 + i * 18, top + b.h - 16, 7, 0, 6.29); ctx.fill();
    });
  }
  if (b.kind === "hall") {
    ctx.fillStyle = "#f0c774";
    ctx.beginPath(); ctx.arc(b.x, top - 40, 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#8a6a44";
    ctx.beginPath(); ctx.moveTo(b.x, top - 34); ctx.lineTo(b.x, top - 12); ctx.stroke();
  }
}

export function drawPerson(ctx, p, time, opts = {}) {
  const bob = p.bob || Math.sin((p.walk || 0) * 2.2) * 2.4;
  shadow(ctx, p.x, p.y + 4, 15, 6);
  const coat = opts.coat || p.coat || "#3e6b8e";
  // Legs stepping.
  const step = Math.sin((p.walk || time * 4 + (p.phase || 0)) * 2.2) * (opts.still ? 1.5 : 6);
  ctx.strokeStyle = "#4a3a2c";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(p.x - 4, p.y - 8); ctx.lineTo(p.x - 4 + step * 0.5, p.y + 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x + 4, p.y - 8); ctx.lineTo(p.x + 4 - step * 0.5, p.y + 3); ctx.stroke();
  // Coat body.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(p.x - 12, p.y - 6 + bob * 0.3);
  ctx.quadraticCurveTo(p.x - 13, p.y - 34 + bob * 0.3, p.x, p.y - 38 + bob * 0.3);
  ctx.quadraticCurveTo(p.x + 13, p.y - 34 + bob * 0.3, p.x + 12, p.y - 6 + bob * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(p.x - 2, p.y - 36 + bob * 0.3, 4, 28);
  // Arms.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(p.x - 10, p.y - 30 + bob * 0.3); ctx.lineTo(p.x - 16, p.y - 14 - step * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x + 10, p.y - 30 + bob * 0.3); ctx.lineTo(p.x + 16, p.y - 14 + step * 0.4); ctx.stroke();
  // Head and hair / hood.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(p.x, p.y - 47 + bob * 0.3, 10.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = opts.hood || "#6a4a2e";
  ctx.beginPath(); ctx.arc(p.x, p.y - 50 + bob * 0.3, 11, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(p.x - 11, p.y - 52 + bob * 0.3, 22, 5);
  if (opts.satchel) {
    ctx.fillStyle = "#a3703a";
    ctx.fillRect(p.x + 8, p.y - 26 + bob * 0.3, 15, 17);
    ctx.fillStyle = "#f4ead2";
    ctx.fillRect(p.x + 10, p.y - 30 + bob * 0.3, 11, 7);
  }
  if (opts.scarf) {
    const flutter = Math.sin(time * 7) * 5;
    ctx.fillStyle = "#e86a4c";
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y - 40 + bob * 0.3);
    ctx.quadraticCurveTo(p.x - 30, p.y - 34 + flutter, p.x - 40, p.y - 22 + flutter);
    ctx.quadraticCurveTo(p.x - 24, p.y - 26, p.x - 6, p.y - 32 + bob * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(p.x - 9, p.y - 42 + bob * 0.3, 18, 7);
  }
  if (opts.name) {
    ctx.font = "600 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(16,19,34,0.55)";
    const w = ctx.measureText(opts.name).width + 14;
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 82 + bob * 0.3, w, 19, 9); ctx.fill();
    ctx.fillStyle = "#fff3d6";
    ctx.fillText(opts.name, p.x, p.y - 68 + bob * 0.3);
  }
}

export function drawHorse(ctx, horse, time, rider, gallop) {
  const { x, y } = horse;
  const face = horse.face;
  const legSwing = gallop ? Math.sin(time * 13) * 13 : Math.sin(time * 2) * 2;
  const bounce = gallop ? Math.abs(Math.sin(time * 13)) * 5 : 0;
  shadow(ctx, x, y + 8, 42, 13);
  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.rotate(face);
  // Legs.
  ctx.strokeStyle = "#5e3d26";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const [lx, ly, ph] of [[24, 10, 0], [24, -10, Math.PI], [-26, 10, Math.PI], [-26, -10, 0]]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.sin(time * 13 + ph) * (gallop ? 12 : 1), ly + 20);
    ctx.stroke();
  }
  void legSwing;
  // Tail and mane.
  ctx.strokeStyle = "#3a2818";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-38, -4);
  ctx.quadraticCurveTo(-58, 4 + Math.sin(time * 5) * 4, -54, 24);
  ctx.stroke();
  // Body.
  ctx.fillStyle = "#8a5a38";
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 19, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#9c6a42";
  ctx.beginPath(); ctx.ellipse(-4, -5, 36, 13, 0, 0, 6.29); ctx.fill();
  // Neck and head.
  ctx.fillStyle = "#8a5a38";
  ctx.beginPath();
  ctx.moveTo(26, -12); ctx.lineTo(52, -30); ctx.lineTo(64, -18); ctx.lineTo(40, 4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(62, -22, 17, 9, 0.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#3a2818";
  ctx.beginPath();
  ctx.moveTo(28, -14); ctx.quadraticCurveTo(44, -38, 56, -32);
  ctx.quadraticCurveTo(42, -24, 36, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2c1e12";
  ctx.beginPath(); ctx.arc(66, -26, 2.6, 0, 6.29); ctx.fill();
  // Saddle and courier bags.
  ctx.fillStyle = "#c94f4f";
  ctx.beginPath(); ctx.ellipse(-2, -4, 20, 15, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#6a4a2e";
  ctx.beginPath(); ctx.ellipse(-2, -7, 14, 10, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#a3703a";
  ctx.fillRect(-30, 6, 18, 15);
  ctx.fillRect(-30, -21, 18, 15);
  ctx.restore();
  if (rider) {
    drawPerson(ctx, { x, y: y - 26 - bounce, walk: 0, bob: 0 }, time, {
      coat: "#2e6b7a", hood: "#e86a4c", scarf: true, satchel: true, still: true,
    });
  }
}

export function drawAnimal(ctx, a, time) {
  const bob = Math.sin(time * 5 + a.phase) * (a.moving ? 2 : 0.7);
  shadow(ctx, a.x, a.y + 3, 16, 6);
  if (a.kind === "sheep") {
    ctx.fillStyle = "#f4f0e6";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(a.x + Math.cos(i * 1.7) * 10, a.y - 12 + Math.sin(i * 2.1) * 5 + bob * 0.4, 10, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = "#4a4038";
    ctx.beginPath(); ctx.arc(a.x + 17, a.y - 10 + bob * 0.4, 6, 0, 6.29); ctx.fill();
  } else if (a.kind === "duck") {
    ctx.fillStyle = "#f2e6c8";
    ctx.beginPath(); ctx.ellipse(a.x, a.y - 4 + bob * 0.5, 13, 8, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(a.x + 11, a.y - 11 + bob * 0.5, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e8a04c";
    ctx.beginPath(); ctx.moveTo(a.x + 16, a.y - 11); ctx.lineTo(a.x + 23, a.y - 9); ctx.lineTo(a.x + 16, a.y - 7); ctx.fill();
  } else {
    const coat = a.kind === "deer" ? "#a3703a" : "#c9c2b4";
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.ellipse(a.x, a.y - 14 + bob * 0.4, 19, 11, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(a.x + 19, a.y - 26 + bob * 0.4, 8, 6, -0.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = coat;
    ctx.lineWidth = 4.5;
    for (const dx of [-12, 12]) {
      ctx.beginPath(); ctx.moveTo(a.x + dx, a.y - 8); ctx.lineTo(a.x + dx, a.y + 3); ctx.stroke();
    }
    if (a.kind === "deer") {
      ctx.strokeStyle = "#7a5a38";
      ctx.lineWidth = 2.5;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(a.x + 20, a.y - 31 + bob * 0.4);
        ctx.lineTo(a.x + 20 + s * 8, a.y - 44 + bob * 0.4);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(a.x - 8, a.y - 17 + bob * 0.4, 3, 0, 6.29); ctx.fill();
    }
  }
}

export function drawGuardian(ctx, g, time) {
  if (!g.alive) return;
  const hover = Math.sin(time * 2.6 + g.phase) * 5;
  shadow(ctx, g.x, g.y + 6, 24, 8);
  ctx.fillStyle = g.flash > 0 ? "#e8d9ff" : "#4a4266";
  ctx.beginPath();
  ctx.moveTo(g.x - 22, g.y + 4);
  ctx.quadraticCurveTo(g.x - 26, g.y - 52 + hover, g.x, g.y - 62 + hover);
  ctx.quadraticCurveTo(g.x + 26, g.y - 52 + hover, g.x + 22, g.y + 4);
  ctx.quadraticCurveTo(g.x + 10, g.y - 8 + hover, g.x, g.y + 4);
  ctx.quadraticCurveTo(g.x - 10, g.y - 8 + hover, g.x - 22, g.y + 4);
  ctx.fill();
  ctx.fillStyle = "#b8a6f2";
  ctx.beginPath(); ctx.arc(g.x, g.y - 66 + hover, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#2c2444";
  ctx.beginPath(); ctx.arc(g.x - 5, g.y - 68 + hover, 2.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(g.x + 5, g.y - 68 + hover, 2.8, 0, 6.29); ctx.fill();
  // Health pips.
  for (let i = 0; i < g.hp; i++) {
    ctx.fillStyle = "#c3a6f2";
    ctx.beginPath(); ctx.arc(g.x - (g.hp - 1) * 6 + i * 12, g.y - 92 + hover, 4, 0, 6.29); ctx.fill();
  }
}

export function drawPickup(ctx, p, time) {
  if (p.taken) return;
  const pulse = 0.7 + Math.sin(time * 3.4 + p.phase) * 0.3;
  const grad = ctx.createRadialGradient(p.x, p.y - 12, 2, p.x, p.y - 12, 42);
  const rgb = p.kind === "herb" ? "255,150,60" : "180,150,255";
  grad.addColorStop(0, `rgba(${rgb},${0.5 * pulse})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(p.x, p.y - 12, 42, 0, 6.29); ctx.fill();
  if (p.kind === "herb") {
    ctx.strokeStyle = "#4e8a44";
    ctx.lineWidth = 3;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(p.x + dx, p.y); ctx.quadraticCurveTo(p.x + dx * 1.6, p.y - 16, p.x + dx, p.y - 26); ctx.stroke();
    }
    ctx.fillStyle = "#ff9a3c";
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.arc(p.x + dx, p.y - 29, 5.5, 0, 6.29); ctx.fill();
    }
  } else {
    ctx.save();
    ctx.translate(p.x, p.y - 20 + Math.sin(time * 2.6 + p.phase) * 4);
    ctx.rotate(Math.sin(time * 1.8 + p.phase) * 0.35);
    ctx.fillStyle = "#b8a6f2";
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(11, 0); ctx.lineTo(0, 20); ctx.lineTo(-11, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8dfff";
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(5, 0); ctx.lineTo(0, 20); ctx.lineTo(-5, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// The golden route: a dashed line from the courier to the quest target,
// with a bouncing marker and a distance readout at the far end.
export function drawRoute(ctx, from, to, time) {
  if (!to) return;
  ctx.save();
  ctx.strokeStyle = "rgba(255,209,102,0.9)";
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 14]);
  ctx.lineDashOffset = -time * 46;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y - 10);
  const mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 60;
  ctx.quadraticCurveTo(mx, my, to.x, to.y - 10);
  ctx.stroke();
  ctx.setLineDash([]);
  const bounce = Math.abs(Math.sin(time * 3.2)) * 14;
  ctx.fillStyle = "#ffd166";
  ctx.strokeStyle = "#8a5a1a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y - 34 - bounce);
  ctx.lineTo(to.x - 13, to.y - 62 - bounce);
  ctx.lineTo(to.x + 13, to.y - 62 - bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(to.x, to.y - 6, 22 + Math.sin(time * 3.2) * 4, 0, 6.29);
  ctx.strokeStyle = "rgba(255,209,102,0.75)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
