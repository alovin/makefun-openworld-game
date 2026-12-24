// hud.js — everything the courier reads while riding: quest tracker,
// compass, health and stamina, the minimap with its golden route, and the
// full valley map (M) that matches the world landmark for landmark.

import { WORLD, LANDMARKS, ROADS, RIVER, LAKE } from "./world-data.js";

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = "rgba(14,17,30,0.78)";
  ctx.strokeStyle = "rgba(240,199,116,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineHeight;
}

export function drawQuestPanel(ctx, quest, progress, distance) {
  panel(ctx, 18, 18, 348, quest ? 148 : 96);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f0c774";
  ctx.font = "700 12px Georgia, serif";
  ctx.fillText(quest ? `◆ QUEST ${progress} — ${quest.giver.toUpperCase()}` : "◆ THE VALLEY IS YOURS", 36, 44);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText(quest ? quest.title : "Free Roam", 36, 72);
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "15px Georgia, serif";
  const text = quest ? quest.text : "Every beacon burns. Ride anywhere: dunes, pinewoods, Frostpeak, the harbor.";
  const endY = wrapText(ctx, text, 36, 96, 314, 20);
  if (quest && distance != null) {
    ctx.fillStyle = "#ffd166";
    ctx.font = "700 14px Georgia, serif";
    ctx.fillText(`➤ Route: ${Math.round(distance)} paces ${distance > 900 ? "— ride Cinder!" : ""}`, 36, Math.max(endY + 2, 150));
  }
}

export function drawCompass(ctx, viewW, player, target) {
  const cx = viewW / 2;
  panel(ctx, cx - 190, 16, 380, 40, 20);
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "center";
  const dirs = [["W", -190], ["NW", -120], ["N", 0], ["NE", 120], ["E", 190]];
  // The strip is fixed north-up; the gold tick shows the quest bearing.
  for (const [label, dx] of [["W", -150], ["NW", -78], ["N", 0], ["NE", 78], ["E", 150]]) {
    ctx.fillStyle = label === "N" ? "#ffd166" : "#b9c2d8";
    ctx.fillText(label, cx + dx, 42);
  }
  void dirs;
  if (target) {
    const bearing = Math.atan2(target.x - player.x, -(target.y - player.y));
    const dx = Math.max(-168, Math.min(168, (bearing / Math.PI) * 190));
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(cx + dx, 52);
    ctx.lineTo(cx + dx - 7, 40);
    ctx.lineTo(cx + dx + 7, 40);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawVitals(ctx, viewH, player, placeName, clock) {
  panel(ctx, 18, viewH - 140, 300, 122);
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 16px Georgia, serif";
  ctx.fillText(`${player.name}${player.mounted ? "  ·  riding Cinder" : ""}`, 36, viewH - 112);
  ctx.fillStyle = "#b9c2d8";
  ctx.font = "13px Georgia, serif";
  ctx.fillText(`${placeName}   ·   ${clock}`, 36, viewH - 92);
  const bar = (y, frac, color, label) => {
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath(); ctx.roundRect(36, y, 190, 12, 6); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(36, y, Math.max(12, 190 * frac), 12, 6); ctx.fill();
    ctx.fillStyle = "#e8dcc0";
    ctx.font = "12px Georgia, serif";
    ctx.fillText(label, 234, y + 11);
  };
  bar(viewH - 80, player.hp / 100, "#e86a5c", `♥ ${Math.ceil(player.hp)}`);
  bar(viewH - 62, player.stamina / 100, "#7fc97f", "stamina");
  ctx.fillStyle = "#ffd166";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText(`◉ ${player.coins} coins    ❀ ${player.herbs} herbs    ◆ ${player.shards} shards`, 36, viewH - 24);
}

export function drawControlsHint(ctx, viewW, viewH) {
  const text = "WASD move · E interact/mount · F / click strike · Shift gallop · M map · Shift+click waypoint";
  ctx.font = "13px Georgia, serif";
  const w = ctx.measureText(text).width + 36;
  panel(ctx, viewW - w - 18, viewH - 52, w, 34, 17);
  ctx.fillStyle = "#d8deec";
  ctx.textAlign = "center";
  ctx.fillText(text, viewW - w / 2 - 18, viewH - 30);
}

export function drawLocationBanner(ctx, viewW, name, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0c774";
  ctx.font = "700 13px Georgia, serif";
  ctx.fillText("— DISCOVERED —", viewW / 2, 96);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 40px Georgia, serif";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 12;
  ctx.fillText(name, viewW / 2, 138);
  ctx.restore();
}

// Shared map painter for the minimap and the full map: same roads, river,
// lake and landmarks as the ground, so the map truly matches the world.
function paintMap(ctx, x, y, w, h, player, target, labels) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const px = (wx) => x + wx * sx, py = (wy) => y + wy * sy;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = "#79a856";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#e3c07e";
  ctx.fillRect(x, y, 1500 * sx, 620 * sy);
  ctx.fillStyle = "#4e7a4a";
  ctx.fillRect(px(1450), y, w, 1280 * sy);
  ctx.fillStyle = "#e8f0f6";
  ctx.fillRect(px(2250), y, w, 650 * sy);
  ctx.fillStyle = "#5d8a5e";
  ctx.fillRect(x, py(1900), 1950 * sx, h);
  ctx.fillStyle = "#3f96bd";
  ctx.beginPath();
  ctx.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = "#3f96bd";
  ctx.lineWidth = Math.max(3, 40 * sx);
  ctx.lineCap = "round";
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(px(rx), py(ry)) : ctx.lineTo(px(rx), py(ry))));
  ctx.stroke();
  ctx.strokeStyle = "#e6c98c";
  ctx.lineWidth = Math.max(2, 30 * sx);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(px(rx), py(ry)) : ctx.lineTo(px(rx), py(ry))));
    ctx.stroke();
  }
  if (target) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(px(player.x), py(player.y));
    ctx.lineTo(px(target.x), py(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = "rgba(14,17,30,0.8)";
    ctx.beginPath(); ctx.arc(px(l.x), py(l.y), labels ? 13 : 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = l.hue;
    ctx.font = `${labels ? 15 : 10}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText(l.icon, px(l.x), py(l.y) + (labels ? 5 : 4));
    if (labels) {
      ctx.font = "700 14px Georgia, serif";
      ctx.fillStyle = "#fff3d6";
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 5;
      ctx.fillText(l.name, px(l.x), py(l.y) - 20);
      ctx.shadowBlur = 0;
    }
  }
  if (target) {
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#8a5a1a";
    ctx.beginPath(); ctx.arc(px(target.x), py(target.y), labels ? 10 : 7, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2a1a05";
    ctx.font = "700 12px Georgia, serif";
    ctx.fillText("!", px(target.x), py(target.y) + 4);
  }
  // The courier: a white-ringed arrow pointing the way she faces.
  ctx.save();
  ctx.translate(px(player.x), py(player.y));
  ctx.rotate(player.face + Math.PI / 2);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#2e6b7a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -11); ctx.lineTo(8, 8); ctx.lineTo(0, 3); ctx.lineTo(-8, 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = "rgba(240,199,116,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.stroke();
}

export function drawMinimap(ctx, viewW, player, target) {
  const w = 264, h = 191, x = viewW - w - 18, y = 18;
  panel(ctx, x - 8, y - 8, w + 16, h + 40);
  paintMap(ctx, x, y, w, h, player, target, false);
  ctx.fillStyle = "#f0c774";
  ctx.font = "700 12px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("EMBERFALL VALE — press M for the full map", x + 2, y + h + 24);
}

export function drawFullMap(ctx, viewW, viewH, player, target, quest) {
  ctx.fillStyle = "rgba(10,12,22,0.72)";
  ctx.fillRect(0, 0, viewW, viewH);
  const h = Math.min(viewH - 190, 560);
  const w = h * (WORLD.w / WORLD.h);
  const x = (viewW - w) / 2, y = (viewH - h) / 2 - 16;
  panel(ctx, x - 18, y - 58, w + 36, h + 116, 18);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 30px Georgia, serif";
  ctx.fillText("Map of Emberfall Vale", viewW / 2, y - 22);
  paintMap(ctx, x, y, w, h, player, target, true);
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(
    quest ? `Golden route: ${quest.title} — ${quest.text}` : "Every road is open. Press M to ride on.",
    viewW / 2, y + h + 36,
  );
}
