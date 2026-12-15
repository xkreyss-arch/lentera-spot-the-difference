// scenes-workshop.js — Scene 2: Bicycle Workshop (bengkel sepeda).
// Pegboard tools, three bicycles, tyre stacks, posters and a wall clock.

import {
  drawBicycle, drawCircle, drawClockFace, drawCrate, drawJar, drawLabel,
  drawLine, drawSignBoard, drawTileFloor, fillRoundedRect, makeSeededRandom,
  pickFrom,
} from "./render-helpers.js";

export const workshopScene = {
  id: "bicycle-workshop",
  name: "Bicycle Workshop",
  subtitle: "Bengkel sepeda 88",
  timeLimitSeconds: 145,
  hintsAllowed: 3,
  difficultyLabel: "EASY",
  differences: [
    { id: "workshop-clock-hands", x: 520, y: 92, radius: 36, kind: "wall clock shows a new time" },
    { id: "workshop-tyre-count", x: 84, y: 430, radius: 38, kind: "one tyre leaves the stack" },
    { id: "workshop-missing-wrench", x: 232, y: 122, radius: 32, kind: "wrench vanishes from pegboard" },
    { id: "workshop-bike-colour", x: 330, y: 428, radius: 40, kind: "middle bicycle changes colour" },
    { id: "workshop-poster-text", x: 120, y: 108, radius: 38, kind: "poster word changes" },
    { id: "workshop-extra-bell", x: 520, y: 398, radius: 32, kind: "brass bell appears on handlebar" },
    { id: "workshop-tool-shifted", x: 402, y: 196, radius: 32, kind: "hammer moves one hook" },
  ],
  draw: drawBicycleWorkshopScene,
};

export function drawBicycleWorkshopScene(ctx, variant) {
  const isB = variant === "B";
  ctx.fillStyle = "#f2e2c4";
  ctx.fillRect(0, 0, 612, 548);
  drawWorkshopBrickBand(ctx);
  drawTileFloor(ctx, 0, 470, 612, 78, 61, 39, "#9db8a4", "#8aa892");
  drawSignBoard(ctx, 196, 18, 220, 44, "BENGKEL 88", "#14524a", "#fff3cf");
  drawWorkshopPoster(ctx, isB);
  drawClockFace(ctx, 520, 92, 40, isB ? -0.6 : -2.2, isB ? 2.4 : -1.57);
  drawWorkshopPegboard(ctx, isB);
  drawWorkshopShelves(ctx);
  drawWorkshopTyreStack(ctx, isB);
  drawBicycle(ctx, 168, 492, 1.02, "#2e86c1");
  drawBicycle(ctx, 330, 498, 1.12, isB ? "#e67e22" : "#c0392b");
  drawBicycle(ctx, 486, 492, 1.0, "#1f8a70");
  if (isB) {
    drawCircle(ctx, 520, 398, 11, "#f4c542");
    drawCircle(ctx, 516, 394, 4, "#fff3cf");
  }
  drawWorkshopHangingLamps(ctx);
  drawCrate(ctx, 548, 486, 52, 44);
  drawLabel(ctx, "SERVIS • BAN • RANTAI", 306, 532, 17, "#14524a");
}

function drawWorkshopBrickBand(ctx) {
  const random = makeSeededRandom(2101);
  for (let row = 0; row < 4; row += 1) {
    for (let x = (row % 2) * -34; x < 612; x += 68) {
      ctx.fillStyle = pickFrom(random, ["#e8cfa8", "#dfc096", "#e2c69e"]);
      ctx.fillRect(x + 2, 268 + row * 26, 64, 22);
    }
  }
  ctx.fillStyle = "#14524a";
  ctx.fillRect(0, 372, 612, 8);
}

function drawWorkshopPoster(ctx, isB) {
  fillRoundedRect(ctx, 52, 44, 136, 128, 8, "#fdf6e0");
  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 50, 124, 116);
  drawLabel(ctx, isB ? "GOWES!" : "KAYUH!", 120, 84, 30, "#c0392b");
  drawBicycle(ctx, 120, 150, 0.52, "#14524a");
  drawLabel(ctx, "SEJAK 1988", 120, 160, 14, "#14524a");
  fillRoundedRect(ctx, 52, 186, 136, 62, 8, "#14524a");
  drawLabel(ctx, "TAMBAL BAN", 120, 206, 19, "#fff3cf");
  drawLabel(ctx, "Rp 10rb", 120, 230, 19, "#ffd76e");
}

function drawWorkshopPegboard(ctx, isB) {
  fillRoundedRect(ctx, 206, 84, 252, 176, 10, "#c99a63");
  ctx.fillStyle = "rgba(90,55,20,0.5)";
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      ctx.beginPath();
      ctx.arc(222 + col * 21, 100 + row * 21, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const toolColors = ["#c0392b", "#2e86c1", "#e67e22", "#1f8a70", "#7d4fa3"];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const toolX = 230 + col * 40;
      const toolY = 112 + row * 52;
      if (row === 0 && col === 0) {
        if (!isB) drawWrenchTool(ctx, 232, 122, "#5d6d7e");
        continue;
      }
      if (row === 1 && col === 4) {
        drawHammerTool(ctx, isB ? 402 : 382, 196);
        continue;
      }
      if ((row + col) % 3 === 0) drawScrewdriverTool(ctx, toolX, toolY, toolColors[(row + col) % toolColors.length]);
      else if ((row + col) % 3 === 1) drawWrenchTool(ctx, toolX, toolY, "#5d6d7e");
      else drawPliersTool(ctx, toolX, toolY, toolColors[(row * 2 + col) % toolColors.length]);
    }
  }
}

function drawWrenchTool(ctx, x, y, color) {
  drawLine(ctx, x - 8, y + 20, x + 8, y - 14, color, 8);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x + 11, y - 19, 10, 0.7, Math.PI * 1.85);
  ctx.stroke();
  drawCircle(ctx, x - 10, y + 24, 7, color);
}

function drawScrewdriverTool(ctx, x, y, handleColor) {
  fillRoundedRect(ctx, x - 7, y - 26, 14, 30, 6, handleColor);
  drawLine(ctx, x, y + 4, x, y + 30, "#95a5a6", 5);
  drawLine(ctx, x - 4, y + 30, x + 4, y + 30, "#5d6d7e", 4);
}

function drawPliersTool(ctx, x, y, gripColor) {
  drawLine(ctx, x - 4, y - 24, x - 13, y + 24, gripColor, 7);
  drawLine(ctx, x + 4, y - 24, x + 13, y + 24, gripColor, 7);
  drawLine(ctx, x - 4, y - 24, x - 9, y - 34, "#95a5a6", 6);
  drawLine(ctx, x + 4, y - 24, x + 9, y - 34, "#95a5a6", 6);
  drawCircle(ctx, x, y - 18, 5, "#5d6d7e");
}

function drawHammerTool(ctx, x, y) {
  drawLine(ctx, x, y - 16, x, y + 30, "#a9713d", 8);
  fillRoundedRect(ctx, x - 20, y - 30, 40, 17, 5, "#5d6d7e");
}

function drawWorkshopShelves(ctx) {
  const random = makeSeededRandom(2202);
  for (const shelfY of [206, 258]) {
    fillRoundedRect(ctx, 476, shelfY + 34, 122, 9, 4, "#8a5a33");
    for (let i = 0; i < 4; i += 1) {
      drawJar(ctx, 486 + i * 29, shelfY, 23, 34, "rgba(220,240,245,0.92)",
        pickFrom(random, ["#e74c3c", "#f39c12", "#2e86c1", "#27ae60", "#7d4fa3"]));
    }
  }
  for (let i = 0; i < 5; i += 1) {
    fillRoundedRect(ctx, 486 + i * 23, 150, 17, 44, 4, pickFrom(random, ["#c0392b", "#e67e22", "#14524a", "#7d4fa3", "#2e86c1"]));
    drawLabel(ctx, "OLI", 494 + i * 23, 172, 9, "#ffffff");
  }
  fillRoundedRect(ctx, 476, 196, 122, 8, 4, "#8a5a33");
}

function drawWorkshopTyreStack(ctx, isB) {
  const tyreCount = isB ? 3 : 4;
  for (let i = 0; i < tyreCount; i += 1) {
    const tyreY = 452 - i * 27;
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.ellipse(84, tyreY, 46, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(84, tyreY - 5, 40, 12, 0, Math.PI * 1.1, Math.PI * 1.7);
    ctx.stroke();
  }
  drawLabel(ctx, "BAN BARU", 84, 486, 15, "#14524a");
}

function drawWorkshopHangingLamps(ctx) {
  for (const lampX of [120, 330, 520]) {
    drawLine(ctx, lampX, 0, lampX, 34, "#5d4037", 3.4);
    const shade = "#1f8a70";
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(lampX - 30, 62);
    ctx.lineTo(lampX + 30, 62);
    ctx.lineTo(lampX + 12, 32);
    ctx.lineTo(lampX - 12, 32);
    ctx.closePath();
    ctx.fill();
    drawCircle(ctx, lampX, 68, 10, "#ffd76e");
    drawCircle(ctx, lampX, 68, 20, "rgba(255,215,110,0.28)");
  }
}
