// scenes-camp.js — Scene 8: Mountain Camp (perkemahan gunung).
// Snowy peaks, pine forest, four tents, a campfire and a trail sign.

import {
  drawCircle, drawFlag, drawLabel, drawLine, drawPerson, drawPineTree,
  drawSignBoard, drawSkyGradient, drawStarField, drawTent,
  fillRoundedRect, makeSeededRandom, pickFrom,
} from "./render-helpers.js";

export const campScene = {
  id: "mountain-camp",
  name: "Mountain Camp",
  subtitle: "Perkemahan gunung",
  timeLimitSeconds: 105,
  hintsAllowed: 2,
  difficultyLabel: "EXPERT",
  differences: [
    { id: "camp-tent-colour", x: 150, y: 420, radius: 40, kind: "big tent changes colour" },
    { id: "camp-flag-number", x: 330, y: 298, radius: 36, kind: "camp flag number changes" },
    { id: "camp-missing-pine", x: 492, y: 392, radius: 38, kind: "pine tree disappears" },
    { id: "camp-star-count", x: 452, y: 84, radius: 40, kind: "more stars come out" },
    { id: "camp-fire-log", x: 306, y: 496, radius: 36, kind: "campfire gains a log" },
    { id: "camp-extra-backpack", x: 96, y: 500, radius: 34, kind: "extra backpack by the tent" },
    { id: "camp-moon-shifted", x: 110, y: 80, radius: 38, kind: "moon slides sideways" },
    { id: "camp-tent-windows", x: 486, y: 452, radius: 36, kind: "tent windows change shape" },
    { id: "camp-sign-text", x: 306, y: 348, radius: 38, kind: "trail sign number changes" },
    { id: "camp-small-tent-colour", x: 70, y: 472, radius: 36, kind: "small yellow tent turns red" },
  ],
  draw: drawMountainCampScene,
};

export function drawMountainCampScene(ctx, variant) {
  const isB = variant === "B";
  drawSkyGradient(ctx, 612, 548, "#7fb8d8", "#ffe3a3");
  drawStarField(ctx, 612, 220, 42, makeSeededRandom(8101), "rgba(255,255,255,0.9)", 220);
  if (isB) {
    const extraStars = makeSeededRandom(8102);
    for (let i = 0; i < 36; i += 1) {
      drawCircle(ctx, 372 + extraStars() * 200, 24 + extraStars() * 130, 1.6 + extraStars() * 2.2, "#ffffff");
    }
  }
  const moonX = isB ? 128 : 92;
  drawCircle(ctx, moonX, 80, 30, "#fff3cf");
  drawCircle(ctx, moonX + 14, 70, 25, "#8fc3dd");
  drawMountainPeaks(ctx);
  drawPineForestBand(ctx, isB);
  ctx.fillStyle = "#7fb069";
  ctx.fillRect(0, 430, 612, 118);
  ctx.fillStyle = "#6da35c";
  ctx.beginPath();
  ctx.ellipse(306, 548, 340, 66, 0, Math.PI, 0);
  ctx.fill();
  drawCampTents(ctx, isB);
  drawCampfire(ctx, isB);
  drawSignBoard(ctx, 252, 330, 108, 36, isB ? "POS 9" : "POS 8", "#5d4037", "#fff3cf");
  drawLine(ctx, 306, 366, 306, 404, "#5d4037", 7);
  drawFlag(ctx, 306, 282, 52, 32, "#d64541", isB ? "9" : "8");
  drawLine(ctx, 306, 404, 306, 280, "#6d4c2f", 5);
  if (isB) drawBackpack(ctx, 96, 512, "#7d4fa3");
  drawBackpack(ctx, 222, 516, "#2e86c1");
  drawBackpack(ctx, 398, 518, "#e67e22");
  drawPerson(ctx, 356, 532, 0.88, "#c0392b", "#c98a5e", "#f4c542", "cap");
  drawPerson(ctx, 252, 534, 0.84, "#1f8a70", "#e0aa7e", "#3b2f2f", "bun");
  drawLabel(ctx, "POS 8 • API UNGGUN • TENDA • BINTANG", 306, 536, 15, "#2f5d3a");
}

function drawMountainPeaks(ctx) {
  const peaks = [
    { x: 110, topY: 120, halfWidth: 170, color: "#6d8ea8" },
    { x: 306, topY: 74, halfWidth: 200, color: "#5d7f9c" },
    { x: 500, topY: 132, halfWidth: 175, color: "#7699b5" },
  ];
  for (const peak of peaks) {
    ctx.fillStyle = peak.color;
    ctx.beginPath();
    ctx.moveTo(peak.x - peak.halfWidth, 440);
    ctx.lineTo(peak.x, peak.topY);
    ctx.lineTo(peak.x + peak.halfWidth, 440);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(peak.x - 44, peak.topY + 74);
    ctx.lineTo(peak.x - 16, peak.topY + 48);
    ctx.lineTo(peak.x + 4, peak.topY + 66);
    ctx.lineTo(peak.x + 22, peak.topY + 46);
    ctx.lineTo(peak.x + 46, peak.topY + 76);
    ctx.lineTo(peak.x, peak.topY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPineForestBand(ctx, isB) {
  const random = makeSeededRandom(8202);
  for (let i = 0; i < 15; i += 1) {
    const pineX = 26 + i * 41 + random() * 10;
    const pineY = 448 + random() * 14;
    if (isB && i === 12) continue;
    drawPineTree(ctx, pineX, pineY, 0.72 + random() * 0.3, pickFrom(random, ["#2e7d5b", "#256b4e", "#359268"]));
  }
  drawPineTree(ctx, 44, 470, 1.05);
  drawPineTree(ctx, 576, 474, 1.1);
  if (!isB) drawPineTree(ctx, 492, 452, 0.95);
}

function drawCampTents(ctx, isB) {
  drawTent(ctx, 150, 478, 150, 104, isB ? "#2e86c1" : "#e67e22", "#5d4037", "round");
  drawTent(ctx, 452, 486, 128, 90, "#1f8a70", "#4a2a1a", isB ? "square" : "round");
  drawTent(ctx, 306, 452, 92, 64, "#c0397a", "#5d4037", "twin");
  drawTent(ctx, 70, 500, 84, 58, isB ? "#e74c3c" : "#f4c542", "#7a4a21", "round");
  drawTent(ctx, 552, 508, 88, 62, "#7d4fa3", "#3b2f2f", "round");
}

function drawCampfire(ctx, isB) {
  const logAngles = isB ? [-0.5, 0, 0.5, 0.95] : [-0.5, 0, 0.5];
  for (const angle of logAngles) {
    ctx.save();
    ctx.translate(306, 508);
    ctx.rotate(angle);
    fillRoundedRect(ctx, -34, -6, 68, 12, 6, "#7a4a21");
    ctx.restore();
  }
  const flameLayers = [
    { width: 34, height: 62, color: "#e67e22" },
    { width: 24, height: 48, color: "#f39c12" },
    { width: 14, height: 34, color: "#ffd76e" },
  ];
  for (const flame of flameLayers) {
    ctx.fillStyle = flame.color;
    ctx.beginPath();
    ctx.moveTo(306 - flame.width, 506);
    ctx.quadraticCurveTo(306 - flame.width * 0.4, 506 - flame.height * 0.6, 306, 506 - flame.height);
    ctx.quadraticCurveTo(306 + flame.width * 0.4, 506 - flame.height * 0.6, 306 + flame.width, 506);
    ctx.closePath();
    ctx.fill();
  }
  const random = makeSeededRandom(8303);
  for (let i = 0; i < 16; i += 1) {
    drawCircle(ctx, 306 + (random() - 0.5) * 70, 470 - random() * 44, 2.4, "#ffb35c");
  }
  for (let i = 0; i < 9; i += 1) {
    const stoneAngle = (i / 9) * Math.PI;
    drawCircle(ctx, 306 + Math.cos(stoneAngle) * 52, 512 + Math.sin(stoneAngle) * 12, 9, "#95a5a6");
  }
}

function drawBackpack(ctx, x, y, color) {
  fillRoundedRect(ctx, x - 19, y - 42, 38, 42, 12, color);
  fillRoundedRect(ctx, x - 12, y - 28, 24, 20, 7, "rgba(255,255,255,0.35)");
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y - 42, 11, Math.PI, 0);
  ctx.stroke();
  drawCircle(ctx, x, y - 18, 4.5, "#ffd76e");
}
