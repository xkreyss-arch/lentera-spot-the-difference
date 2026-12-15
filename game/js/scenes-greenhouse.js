// scenes-greenhouse.js — Scene 3: Glass Greenhouse (rumah kaca).
// Arched glass panes, three benches of named plants, butterflies, sun.

import {
  drawButterfly, drawCircle, drawFlower, drawLabel, drawLine,
  drawPottedPlant, drawSignBoard, drawSkyGradient, drawTileFloor,
  fillRoundedRect, makeSeededRandom, pickFrom,
} from "./render-helpers.js";

export const greenhouseScene = {
  id: "glass-greenhouse",
  name: "Glass Greenhouse",
  subtitle: "Rumah kaca anggrek",
  timeLimitSeconds: 140,
  hintsAllowed: 3,
  difficultyLabel: "MEDIUM",
  differences: [
    { id: "greenhouse-orchid-colour", x: 108, y: 300, radius: 36, kind: "orchid blooms change colour" },
    { id: "greenhouse-missing-pot", x: 300, y: 428, radius: 36, kind: "herb pot disappears" },
    { id: "greenhouse-extra-butterfly", x: 492, y: 168, radius: 34, kind: "second butterfly appears" },
    { id: "greenhouse-leaf-count", x: 492, y: 316, radius: 36, kind: "monstera loses leaves" },
    { id: "greenhouse-watering-can", x: 76, y: 476, radius: 34, kind: "watering can changes colour" },
    { id: "greenhouse-sign-text", x: 306, y: 84, radius: 38, kind: "greenhouse sign word changes" },
    { id: "greenhouse-plant-shifted", x: 408, y: 428, radius: 34, kind: "fern pot slides sideways" },
  ],
  draw: drawGlassGreenhouseScene,
};

export function drawGlassGreenhouseScene(ctx, variant) {
  const isB = variant === "B";
  drawSkyGradient(ctx, 612, 548, "#bfe8dd", "#fdf3d8");
  drawGreenhouseGlassArches(ctx);
  drawCircle(ctx, 540, 66, 30, "#ffd76e");
  drawCircle(ctx, 540, 66, 42, "rgba(255,215,110,0.35)");
  drawSignBoard(ctx, 216, 62, 180, 42, isB ? "ANGGREK" : "TAMAN KACA", "#1f6f4a", "#fff8e6");
  drawTileFloor(ctx, 0, 492, 612, 56, 51, 28, "#cfe0c0", "#bcd2a8");
  drawGreenhouseHangingBaskets(ctx);
  drawGreenhouseBench(ctx, 24, 356, 564);
  drawGreenhouseBench(ctx, 24, 462, 564);
  drawGreenhouseTopPlants(ctx, isB);
  drawGreenhouseBottomPlants(ctx, isB);
  drawButterfly(ctx, 150, 196, 1.0, "#7d4fa3");
  drawButterfly(ctx, 380, 140, 0.85, "#e67e22");
  if (isB) drawButterfly(ctx, 492, 168, 1.0, "#2e86c1");
  drawWateringCan(ctx, 76, 492, isB ? "#c0392b" : "#2e86c1");
  drawWateringCan(ctx, 548, 492, "#1f8a70");
  drawLabel(ctx, "SIRAM PAGI • ANGGREK • PAKIS • HERBA", 306, 532, 16, "#1f6f4a");
}

function drawGreenhouseGlassArches(ctx) {
  ctx.strokeStyle = "rgba(31,111,74,0.55)";
  ctx.lineWidth = 5;
  for (const archX of [102, 204, 306, 408, 510]) {
    ctx.beginPath();
    ctx.moveTo(archX - 96, 500);
    ctx.quadraticCurveTo(archX - 96, 90, archX, 44);
    ctx.quadraticCurveTo(archX + 96, 90, archX + 96, 500);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const ribY of [150, 240, 330, 420]) {
    ctx.beginPath();
    ctx.moveTo(6, ribY);
    ctx.quadraticCurveTo(306, ribY - 34, 606, ribY);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.34)";
  ctx.beginPath();
  ctx.moveTo(120, 500);
  ctx.lineTo(210, 90);
  ctx.lineTo(258, 90);
  ctx.lineTo(190, 500);
  ctx.closePath();
  ctx.fill();
  const random = makeSeededRandom(3101);
  for (let i = 0; i < 26; i += 1) {
    drawCircle(ctx, random() * 612, 60 + random() * 300, 2 + random() * 3, "rgba(255,255,255,0.5)");
  }
}

function drawGreenhouseHangingBaskets(ctx) {
  const basketColors = ["#c96f4a", "#2e86c1", "#c0397a", "#e67e22", "#7d4fa3", "#1f8a70"];
  for (let i = 0; i < 6; i += 1) {
    const basketX = 62 + i * 98;
    const basketY = 196 + (i % 2) * 34;
    drawLine(ctx, basketX, 96, basketX - 20, basketY, "rgba(90,60,30,0.7)", 2.6);
    drawLine(ctx, basketX, 96, basketX + 20, basketY, "rgba(90,60,30,0.7)", 2.6);
    drawPottedPlant(ctx, basketX, basketY + 30, 0.92, basketColors[i], "#2e9e5b",
      i % 2 === 0 ? "#ff8fa3" : "#f7b731", 9);
    for (let vine = 0; vine < 4; vine += 1) {
      const vineX = basketX - 24 + vine * 16;
      ctx.strokeStyle = "#57b06a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vineX, basketY + 26);
      ctx.quadraticCurveTo(vineX + 8, basketY + 58, vineX - 4, basketY + 86);
      ctx.stroke();
      drawCircle(ctx, vineX - 4, basketY + 88, 5, "#57b06a");
    }
  }
}

function drawGreenhouseBench(ctx, x, y, width) {
  fillRoundedRect(ctx, x, y, width, 14, 5, "#8a5a33");
  for (let legX = x + 18; legX < x + width; legX += 92) {
    fillRoundedRect(ctx, legX, y + 14, 10, 42, 4, "#6d4510");
  }
  ctx.strokeStyle = "rgba(90,55,20,0.45)";
  ctx.lineWidth = 2;
  for (let slatX = x + 30; slatX < x + width; slatX += 46) {
    drawLine(ctx, slatX, y + 2, slatX, y + 12, "rgba(90,55,20,0.45)", 2);
  }
}

function drawGreenhouseTopPlants(ctx, isB) {
  const random = makeSeededRandom(3202);
  const potColors = ["#c96f4a", "#a9713d", "#2e86c1", "#7d4fa3", "#1f8a70"];
  const leafColors = ["#2e9e5b", "#1f8a70", "#57b06a", "#2e7d5b"];
  drawPottedPlant(ctx, 108, 356, 1.25, "#7d4fa3", "#2e9e5b", isB ? "#ff8fa3" : "#f7b731", 9);
  drawPottedPlant(ctx, 492, 356, 1.3, "#c96f4a", "#1f8a70", null, isB ? 5 : 9);
  for (let i = 0; i < 7; i += 1) {
    const plantX = 196 + i * 42;
    if (plantX > 440) continue;
    drawPottedPlant(ctx, plantX, 356, 0.82 + random() * 0.2, pickFrom(random, potColors),
      pickFrom(random, leafColors), i % 2 === 0 ? pickFrom(random, ["#e74c3c", "#ff8fa3", "#f7b731"]) : null, 7);
  }
  for (let i = 0; i < 12; i += 1) {
    drawFlower(ctx, 40 + i * 49, 486 + (i % 2) * 8, 8, pickFrom(random, ["#e74c3c", "#f7b731", "#ff8fa3", "#ffffff"]));
  }
}

function drawGreenhouseBottomPlants(ctx, isB) {
  const random = makeSeededRandom(3303);
  const potColors = ["#c96f4a", "#2e86c1", "#e67e22", "#1f8a70", "#c0397a"];
  for (let i = 0; i < 11; i += 1) {
    const plantX = 64 + i * 50;
    if (i === 5 && isB) continue;
    const shiftedX = i === 7 && isB ? plantX + 26 : plantX;
    drawPottedPlant(ctx, shiftedX, 462, 0.95, potColors[i % potColors.length],
      pickFrom(random, ["#2e9e5b", "#57b06a", "#1f8a70"]), i % 3 === 0 ? "#ff8fa3" : null, 8);
    drawLabel(ctx, ["MINT", "SEREH", "JAHE", "KUNYIT", "PANDAN", "KEMANGI", "LIDAH", "PAKIS", "MELATI", "MAWAR", "TULIP"][i],
      plantX, 478, 10, "#1f6f4a");
  }
}

function drawWateringCan(ctx, x, y, color) {
  fillRoundedRect(ctx, x - 26, y - 34, 52, 34, 8, color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y - 36, 19, Math.PI, 0);
  ctx.stroke();
  drawLine(ctx, x + 24, y - 26, x + 48, y - 42, color, 8);
  drawCircle(ctx, x + 52, y - 44, 8, color);
  for (let drop = 0; drop < 5; drop += 1) {
    drawCircle(ctx, x + 56 + drop * 4, y - 30 + drop * 6, 2.6, "#7ec8e3");
  }
}
