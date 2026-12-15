// scenes-clock-square.js — Scene 6: Clocktower Square (alun-alun).
// A central clock tower, fountain, market umbrellas, trees and benches.

import {
  drawCircle, drawClockFace, drawFlag, drawLabel, drawLampPost, drawLine,
  drawPerson, drawSkyGradient, drawTileFloor, drawTree, drawWindowGrid,
  fillRoundedRect, makeSeededRandom,
} from "./render-helpers.js";

export const clockSquareScene = {
  id: "clocktower-square",
  name: "Clocktower Square",
  subtitle: "Alun-alun menara jam",
  timeLimitSeconds: 120,
  hintsAllowed: 2,
  difficultyLabel: "HARD",
  differences: [
    { id: "square-clock-hands", x: 306, y: 206, radius: 38, kind: "tower clock shows a new time" },
    { id: "square-banner-text", x: 306, y: 273, radius: 40, kind: "festival banner word changes" },
    { id: "square-umbrella-colour", x: 96, y: 356, radius: 38, kind: "market umbrella changes colour" },
    { id: "square-bench-slat", x: 486, y: 470, radius: 36, kind: "bench loses a slat" },
    { id: "square-tree-fruit", x: 512, y: 326, radius: 38, kind: "tree grows more oranges" },
    { id: "square-extra-bird", x: 150, y: 100, radius: 34, kind: "extra bird on the wire" },
    { id: "square-window-pattern", x: 92, y: 220, radius: 38, kind: "lit windows change pattern" },
    { id: "square-fountain-jet", x: 306, y: 452, radius: 38, kind: "fountain jet grows taller" },
    { id: "square-tower-flag-colour", x: 328, y: 34, radius: 34, kind: "tower flag changes colour" },
  ],
  draw: drawClocktowerSquareScene,
};

export function drawClocktowerSquareScene(ctx, variant) {
  const isB = variant === "B";
  drawSkyGradient(ctx, 612, 548, "#a8dcf0", "#fdf3d8");
  drawSquareSideBuildings(ctx, isB);
  drawClockTower(ctx, isB);
  drawSquareBirdWire(ctx, isB);
  drawTileFloor(ctx, 0, 430, 612, 118, 51, 30, "#d9c8a9", "#cbb894");
  drawTree(ctx, 512, 430, 1.05, "#3e9e5b", "#f39c12", isB ? 16 : 7, makeSeededRandom(6101));
  drawTree(ctx, 76, 436, 0.9, "#2e8a5b", "#e74c3c", 6, makeSeededRandom(6102));
  drawMarketUmbrella(ctx, 96, 430, isB ? "#7d4fa3" : "#d64541");
  drawMarketUmbrella(ctx, 516, 438, "#1f8a70");
  drawFountain(ctx, isB);
  drawParkBench(ctx, 120, 496, 4);
  drawParkBench(ctx, 486, 496, isB ? 3 : 4);
  drawLampPost(ctx, 206, 500, 92);
  drawLampPost(ctx, 406, 500, 92);
  drawPerson(ctx, 238, 528, 0.9, "#e67e22", "#c98a5e", "#2e86c1", "cap");
  drawPerson(ctx, 382, 530, 0.86, "#c0397a", "#e0aa7e", "#3b2f2f", "bun");
  drawLabel(ctx, "ALUN-ALUN • PASAR • AIR MANCUR", 306, 536, 15, "#5d4a2a");
}

function drawSquareSideBuildings(ctx, isB) {
  const buildings = [
    { x: 8, width: 168, height: 250, color: "#f2c894", roof: "#c0392b" },
    { x: 436, width: 168, height: 270, color: "#f7d9ae", roof: "#14524a" },
  ];
  for (const [index, building] of buildings.entries()) {
    const topY = 430 - building.height;
    fillRoundedRect(ctx, building.x, topY, building.width, building.height, 8, building.color);
    ctx.fillStyle = building.roof;
    ctx.beginPath();
    ctx.moveTo(building.x - 8, topY + 6);
    ctx.lineTo(building.x + building.width / 2, topY - 44);
    ctx.lineTo(building.x + building.width + 8, topY + 6);
    ctx.closePath();
    ctx.fill();
    const random = makeSeededRandom(index === 0 ? (isB ? 6299 : 6201) : 6202);
    drawWindowGrid(ctx, building.x + 22, topY + 34, 4, 5, 24, 30, 12, "#ffd76e", "#7a9bb5", random, 0.55);
    fillRoundedRect(ctx, building.x + building.width / 2 - 20, 386, 40, 44, 8, "#7a4a21");
  }
}

function drawClockTower(ctx, isB) {
  fillRoundedRect(ctx, 246, 150, 120, 284, 10, "#e8b07d");
  ctx.fillStyle = "rgba(140,85,40,0.35)";
  for (let rowY = 176; rowY < 430; rowY += 34) ctx.fillRect(246, rowY, 120, 4);
  fillRoundedRect(ctx, 232, 132, 148, 30, 8, "#c9853e");
  ctx.fillStyle = "#14524a";
  ctx.beginPath();
  ctx.moveTo(224, 136);
  ctx.lineTo(388, 136);
  ctx.lineTo(306, 52);
  ctx.closePath();
  ctx.fill();
  drawLine(ctx, 306, 52, 306, 22, "#6d4c2f", 4);
  drawFlag(ctx, 306, 22, 42, 24, isB ? "#1f8a70" : "#d64541");
  drawClockFace(ctx, 306, 206, 42, isB ? 0.9 : -2.4, isB ? -1.2 : 0.6);
  fillRoundedRect(ctx, 222, 252, 168, 40, 9, "#d64541");
  drawLabel(ctx, isB ? "FESTIVAL" : "PASAR RAYA", 306, 273, 25, "#fff8e6");
  for (const archX of [272, 306, 340]) {
    fillRoundedRect(ctx, archX - 13, 330, 26, 62, 13, "#5d4037");
    drawCircle(ctx, archX, 330, 13, "#5d4037");
  }
  fillRoundedRect(ctx, 282, 386, 48, 48, 10, "#7a4a21");
}

function drawSquareBirdWire(ctx, isB) {
  ctx.strokeStyle = "rgba(60,60,70,0.7)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.quadraticCurveTo(150, 112, 306, 84);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(306, 84);
  ctx.quadraticCurveTo(460, 112, 612, 74);
  ctx.stroke();
  const birdSpots = [[70, 92], [112, 100], [196, 100], [420, 98], [478, 92], [540, 84]];
  const spots = isB ? [...birdSpots, [150, 104]] : birdSpots;
  for (const [birdX, birdY] of spots) drawWireBird(ctx, birdX, birdY);
}

function drawWireBird(ctx, x, y) {
  ctx.fillStyle = "#33566b";
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 10, 7.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  drawCircle(ctx, x + 9, y - 14, 5.5, "#33566b");
  ctx.fillStyle = "#f39c12";
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 14);
  ctx.lineTo(x + 21, y - 12);
  ctx.lineTo(x + 14, y - 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#33566b";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 10);
  ctx.lineTo(x - 20, y - 4);
  ctx.stroke();
}

function drawMarketUmbrella(ctx, x, y, color) {
  drawLine(ctx, x, y, x, y - 84, "#6d4c2f", 6);
  for (let segment = 0; segment < 6; segment += 1) {
    ctx.fillStyle = segment % 2 === 0 ? color : "#fff8e6";
    ctx.beginPath();
    ctx.moveTo(x, y - 118);
    ctx.arc(x, y - 78, 66, Math.PI + (segment / 6) * Math.PI, Math.PI + ((segment + 1) / 6) * Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  fillRoundedRect(ctx, x - 44, y - 34, 88, 34, 6, "#a9713d");
  const random = makeSeededRandom(6303);
  for (let i = 0; i < 9; i += 1) {
    drawCircle(ctx, x - 34 + i * 9, y - 40 - random() * 6, 6.5, ["#f39c12", "#e74c3c", "#57b06a"][i % 3]);
  }
}

function drawFountain(ctx, isB) {
  ctx.fillStyle = "#7ec8e3";
  ctx.beginPath();
  ctx.ellipse(306, 486, 86, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b8c9d4";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(306, 486, 86, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  fillRoundedRect(ctx, 296, 438, 20, 44, 7, "#b8c9d4");
  ctx.fillStyle = "#7ec8e3";
  ctx.beginPath();
  ctx.ellipse(306, 440, 40, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const jetHeight = isB ? 92 : 52;
  ctx.strokeStyle = "rgba(80,170,220,0.85)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const spread of [-34, -17, 0, 17, 34]) {
    ctx.beginPath();
    ctx.moveTo(306, 438);
    ctx.quadraticCurveTo(306 + spread * 0.4, 438 - jetHeight, 306 + spread, 478);
    ctx.stroke();
  }
  const random = makeSeededRandom(6404);
  for (let i = 0; i < 22; i += 1) {
    drawCircle(ctx, 306 + (random() - 0.5) * 130, 452 + random() * 34, 2.6, "rgba(255,255,255,0.85)");
  }
}

function drawParkBench(ctx, x, y, slatCount) {
  for (let slat = 0; slat < slatCount; slat += 1) {
    fillRoundedRect(ctx, x - 52, y - 44 + slat * 13, 104, 9, 4, "#8a5a33");
  }
  fillRoundedRect(ctx, x - 56, y - 6, 112, 11, 5, "#a9713d");
  fillRoundedRect(ctx, x - 48, y + 5, 9, 24, 4, "#33524a");
  fillRoundedRect(ctx, x + 39, y + 5, 9, 24, 4, "#33524a");
}
