// scenes-harbor.js — Scene 4: Dawn Harbour (pelabuhan fajar).
// Four sailboats, a striped lighthouse, gulls, barrels and a fish market.

import {
  drawBarrel, drawBoat, drawCircle, drawCrate, drawFlag, drawLabel,
  drawLine, drawSignBoard, drawSkyGradient, drawStripedAwning,
  drawWaveRows, fillRoundedRect, makeSeededRandom,
} from "./render-helpers.js";

export const harborScene = {
  id: "dawn-harbour",
  name: "Dawn Harbour",
  subtitle: "Pelabuhan fajar",
  timeLimitSeconds: 135,
  hintsAllowed: 3,
  difficultyLabel: "MEDIUM",
  differences: [
    { id: "harbour-flag-colour", x: 150, y: 118, radius: 34, kind: "harbour flag changes colour" },
    { id: "harbour-sail-stripe", x: 338, y: 288, radius: 38, kind: "sail stripe disappears" },
    { id: "harbour-gull-count", x: 452, y: 84, radius: 36, kind: "one more gull joins the flock" },
    { id: "harbour-lighthouse-stripe", x: 556, y: 238, radius: 36, kind: "lighthouse stripe changes" },
    { id: "harbour-extra-barrel", x: 96, y: 478, radius: 34, kind: "extra fish barrel appears" },
    { id: "harbour-sign-text", x: 196, y: 442, radius: 38, kind: "fish stall sign changes" },
    { id: "harbour-sun-shifted", x: 101, y: 84, radius: 36, kind: "sun slides across the sky" },
    { id: "harbour-wave-pattern", x: 410, y: 398, radius: 36, kind: "wave row changes pattern" },
  ],
  draw: drawDawnHarbourScene,
};

export function drawDawnHarbourScene(ctx, variant) {
  const isB = variant === "B";
  drawSkyGradient(ctx, 612, 330, "#8fd0e8", "#ffe3a3");
  const sunX = isB ? 118 : 84;
  drawCircle(ctx, sunX, 84, 34, "#ffb35c");
  drawCircle(ctx, sunX, 84, 48, "rgba(255,179,92,0.35)");
  drawHarbourClouds(ctx);
  drawHarbourGulls(ctx, isB);
  drawHarbourFlagPole(ctx, isB);
  drawLighthouse(ctx, isB);
  ctx.fillStyle = "#2e8fb5";
  ctx.fillRect(0, 322, 612, 132);
  ctx.fillStyle = "rgba(255,227,163,0.5)";
  ctx.fillRect(sunX - 26, 322, 52, 132);
  drawWaveRows(ctx, 0, 344, 612, 4, 26, "rgba(255,255,255,0.65)", 36);
  if (isB) drawWaveRows(ctx, 330, 396, 180, 1, 26, "#ffd76e", 22);
  drawBoat(ctx, 150, 330, 0.92, "#c0392b", "#fff8e6", "#2e86c1");
  drawBoat(ctx, 318, 344, 1.12, "#14524a", "#fff8e6", isB ? null : "#e67e22");
  drawBoat(ctx, 462, 326, 0.8, "#7d4fa3", "#ffe9f3", "#c0397a");
  drawBoat(ctx, 76, 368, 0.66, "#e67e22", "#ffffff", "#1f8a70");
  drawHarbourDock(ctx, isB);
}

function drawHarbourClouds(ctx) {
  const random = makeSeededRandom(4101);
  for (let i = 0; i < 7; i += 1) {
    const cloudX = 60 + random() * 500;
    const cloudY = 42 + random() * 110;
    const scale = 0.7 + random() * 0.7;
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    for (const [dx, dy, r] of [[0, 0, 26], [-24, 6, 19], [24, 6, 20], [0, -12, 20]]) {
      ctx.beginPath();
      ctx.arc(cloudX + dx * scale, cloudY + dy * scale, r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHarbourGulls(ctx, isB) {
  const gullSpots = [[250, 70], [300, 96], [356, 62], [404, 104], [210, 122], [452, 78]];
  const count = isB ? gullSpots.length : gullSpots.length - 1;
  for (let i = 0; i < count; i += 1) {
    const [gullX, gullY] = gullSpots[i];
    ctx.strokeStyle = "#33566b";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(gullX - 11, gullY, 11, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gullX + 11, gullY, 11, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  }
  if (isB) drawLabel(ctx, "camar!", 452, 112, 13, "#33566b");
}

function drawHarbourFlagPole(ctx, isB) {
  drawLine(ctx, 138, 300, 138, 96, "#6d4c2f", 6);
  drawFlag(ctx, 138, 100, 58, 34, isB ? "#1f8a70" : "#d64541", "⚓");
  drawFlag(ctx, 138, 146, 44, 26, "#f4c542");
  drawFlag(ctx, 138, 182, 44, 26, "#2e86c1");
}

function drawLighthouse(ctx, isB) {
  const baseX = 556;
  ctx.fillStyle = "#8a6a4a";
  ctx.beginPath();
  ctx.moveTo(baseX - 52, 330);
  ctx.lineTo(baseX + 52, 330);
  ctx.lineTo(baseX + 30, 292);
  ctx.lineTo(baseX - 30, 292);
  ctx.closePath();
  ctx.fill();
  const stripeColors = isB
    ? ["#ffffff", "#2e86c1", "#ffffff", "#2e86c1", "#ffffff"]
    : ["#ffffff", "#d64541", "#ffffff", "#d64541", "#ffffff"];
  for (let i = 0; i < 5; i += 1) {
    const stripeY = 292 - (i + 1) * 30;
    const halfWidth = 27 - i * 2.4;
    ctx.fillStyle = stripeColors[i];
    ctx.beginPath();
    ctx.moveTo(baseX - halfWidth, stripeY + 30);
    ctx.lineTo(baseX + halfWidth, stripeY + 30);
    ctx.lineTo(baseX + halfWidth - 2.4, stripeY);
    ctx.lineTo(baseX - halfWidth + 2.4, stripeY);
    ctx.closePath();
    ctx.fill();
  }
  fillRoundedRect(ctx, baseX - 22, 118, 44, 26, 5, "#33566b");
  drawCircle(ctx, baseX, 131, 11, "#ffd76e");
  ctx.fillStyle = "rgba(255,215,110,0.3)";
  ctx.beginPath();
  ctx.moveTo(baseX - 12, 131);
  ctx.lineTo(baseX - 150, 96);
  ctx.lineTo(baseX - 150, 166);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.moveTo(baseX - 28, 118);
  ctx.lineTo(baseX + 28, 118);
  ctx.lineTo(baseX, 88);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, baseX - 9, 262, 18, 30, 8, "#5d4037");
}

function drawHarbourDock(ctx, isB) {
  ctx.fillStyle = "#a9713d";
  ctx.fillRect(0, 454, 612, 94);
  ctx.strokeStyle = "rgba(90,55,20,0.55)";
  ctx.lineWidth = 3;
  for (let plankX = 0; plankX < 612; plankX += 46) {
    drawLine(ctx, plankX, 454, plankX, 548, "rgba(90,55,20,0.5)", 3);
  }
  drawLine(ctx, 0, 486, 612, 486, "rgba(90,55,20,0.45)", 3);
  drawLine(ctx, 0, 518, 612, 518, "rgba(90,55,20,0.45)", 3);
  for (const postX of [30, 150, 270, 390, 510]) {
    fillRoundedRect(ctx, postX, 428, 14, 52, 5, "#6d4510");
    drawCircle(ctx, postX + 7, 428, 9, "#8a5a33");
  }
  drawBarrel(ctx, 34, 466, 44, 58);
  if (isB) drawBarrel(ctx, 82, 470, 40, 54, "#b07a3f");
  drawBarrel(ctx, 520, 466, 44, 58);
  drawCrate(ctx, 452, 478, 56, 46);
  drawCrate(ctx, 458, 440, 46, 40, "#c08a4e");
  drawStripedAwning(ctx, 128, 398, 150, 34, "#2e86c1", "#ffffff", 7);
  fillRoundedRect(ctx, 136, 432, 134, 62, 7, "#f7e3b8");
  drawSignBoard(ctx, 146, 422, 116, 36, isB ? "UDANG" : "IKAN SEGAR", "#14524a", "#fff3cf");
  const random = makeSeededRandom(4202);
  for (let i = 0; i < 8; i += 1) {
    const fishX = 152 + i * 15;
    ctx.fillStyle = ["#7ec8e3", "#ffb35c", "#ff8fa3"][i % 3];
    ctx.beginPath();
    ctx.ellipse(fishX, 478 + random() * 6, 11, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawLabel(ctx, "DERMAGA 3", 356, 478, 19, "#fff3cf");
  drawLabel(ctx, "perahu • jaring • es batu", 356, 506, 15, "#ffe9c9");
}
