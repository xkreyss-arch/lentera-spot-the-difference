// scenes-bakery.js — Scene 5: Morning Bakery (toko roti).
// Three shelves of loaves, cakes and jam jars under a striped awning.

import {
  drawCake, drawCircle, drawJar, drawLabel, drawLine, drawLoaf,
  drawSignBoard, drawStripedAwning, drawTileFloor, fillRoundedRect,
  makeSeededRandom, pickFrom,
} from "./render-helpers.js";

export const bakeryScene = {
  id: "morning-bakery",
  name: "Morning Bakery",
  subtitle: "Toko roti pagi",
  timeLimitSeconds: 128,
  hintsAllowed: 3,
  difficultyLabel: "MEDIUM",
  differences: [
    { id: "bakery-price-board", x: 513, y: 168, radius: 38, kind: "price on the menu board changes" },
    { id: "bakery-cake-cherry", x: 84, y: 252, radius: 34, kind: "cake loses its cherry" },
    { id: "bakery-loaf-count", x: 366, y: 182, radius: 38, kind: "one loaf leaves the shelf" },
    { id: "bakery-jam-colour", x: 482, y: 266, radius: 32, kind: "jam jar changes flavour colour" },
    { id: "bakery-extra-croissant", x: 96, y: 452, radius: 34, kind: "extra croissant on the counter" },
    { id: "bakery-sign-letter", x: 246, y: 58, radius: 40, kind: "bakery sign word changes" },
    { id: "bakery-lamp-shifted", x: 437, y: 168, radius: 34, kind: "hanging lamp slides sideways" },
    { id: "bakery-tablecloth-pattern", x: 334, y: 441, radius: 38, kind: "tablecloth pattern changes" },
  ],
  draw: drawMorningBakeryScene,
};

export function drawMorningBakeryScene(ctx, variant) {
  const isB = variant === "B";
  ctx.fillStyle = "#fdeeda";
  ctx.fillRect(0, 0, 612, 548);
  drawBakeryWallpaper(ctx);
  drawStripedAwning(ctx, 16, 84, 580, 46, "#d64541", "#fff8e6", 13);
  drawSignBoard(ctx, 126, 26, 240, 52, isB ? "ROTI SORE" : "ROTI PAGI", "#7a3b12", "#fff3cf");
  drawBakeryMenuBoard(ctx, isB);
  drawBakeryHangingLamps(ctx, isB);
  drawBakeryShelves(ctx, isB);
  drawTileFloor(ctx, 0, 492, 612, 56, 51, 28, "#e8c39a", "#dcb183");
  drawBakeryCounter(ctx, isB);
}

function drawBakeryWallpaper(ctx) {
  const random = makeSeededRandom(5101);
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 13; col += 1) {
      const dotX = 24 + col * 47 + (row % 2) * 20;
      const dotY = 150 + row * 44;
      drawCircle(ctx, dotX, dotY, 4.5, pickFrom(random, ["#f3c6a5", "#f7d9b8", "#eeb98f"]));
    }
  }
}

function drawBakeryMenuBoard(ctx, isB) {
  fillRoundedRect(ctx, 440, 96, 146, 118, 10, "#33524a");
  ctx.strokeStyle = "#8a5a33";
  ctx.lineWidth = 5;
  ctx.strokeRect(444, 100, 138, 110);
  drawLabel(ctx, "MENU", 513, 122, 21, "#ffd76e");
  const menuRows = [
    ["ROTI", "5rb"],
    ["KUE", isB ? "9rb" : "7rb"],
    ["KOPI", "8rb"],
    ["SUSU", "6rb"],
  ];
  menuRows.forEach(([item, price], index) => {
    drawLabel(ctx, item, 466, 150 + index * 18, 16, "#fff8e6", "left");
    drawLabel(ctx, price, 562, 150 + index * 18, 16, "#ffd76e", "right");
  });
}

function drawBakeryHangingLamps(ctx, isB) {
  for (const [index, baseX] of [84, 246, 420].entries()) {
    const lampX = index === 2 && isB ? baseX + 34 : baseX;
    drawLine(ctx, lampX, 128, lampX, 152, "#7a4a21", 3.4);
    ctx.fillStyle = "#e67e22";
    ctx.beginPath();
    ctx.moveTo(lampX - 26, 178);
    ctx.lineTo(lampX + 26, 178);
    ctx.lineTo(lampX + 11, 150);
    ctx.lineTo(lampX - 11, 150);
    ctx.closePath();
    ctx.fill();
    drawCircle(ctx, lampX, 186, 9, "#ffd76e");
    drawCircle(ctx, lampX, 186, 19, "rgba(255,215,110,0.3)");
  }
}

function drawBakeryShelves(ctx, isB) {
  const shelfRows = [196, 292, 388];
  for (const shelfY of shelfRows) {
    fillRoundedRect(ctx, 28, shelfY, 392, 12, 5, "#a9713d");
    fillRoundedRect(ctx, 448, shelfY, 136, 12, 5, "#a9713d");
  }
  const loafCount = isB ? 5 : 6;
  for (let i = 0; i < loafCount; i += 1) {
    drawLoaf(ctx, 76 + i * 58, 182, 52, i % 2 === 0 ? "#d99a4e" : "#c9853e");
  }
  for (let i = 0; i < 4; i += 1) {
    drawCake(ctx, 84 + i * 92, 290, 62, ["#ff8fa3", "#7ec8e3", "#f7b731", "#b8e0a8"][i], !(isB && i === 0));
  }
  const random = makeSeededRandom(5202);
  for (let i = 0; i < 8; i += 1) {
    drawJar(ctx, 46 + i * 48, 340, 34, 48, "rgba(255,244,220,0.95)",
      pickFrom(random, ["#e74c3c", "#f39c12", "#8e44ad", "#27ae60"]));
    drawLabel(ctx, ["SELAI", "MADU", "SUSU", "COKLAT"][i % 4], 63 + i * 48, 372, 10, "#ffffff");
  }
  for (let i = 0; i < 3; i += 1) {
    drawJar(ctx, 466 + i * 44, 240, 32, 52, "rgba(255,244,220,0.95)",
      i === 0 && isB ? "#27ae60" : ["#e74c3c", "#f39c12", "#8e44ad"][i]);
  }
  for (let i = 0; i < 3; i += 1) {
    drawLoaf(ctx, 482 + i * 44, 378, 40, "#d99a4e");
    drawCake(ctx, 482 + i * 44, 196, 44, ["#ff8fa3", "#f7b731", "#7ec8e3"][i], true);
  }
  for (let i = 0; i < 6; i += 1) {
    drawCircle(ctx, 466 + i * 21, 330, 9, ["#f6b93b", "#e67e22", "#d99a4e"][i % 3]);
    drawCircle(ctx, 463 + i * 21, 327, 3, "rgba(255,255,255,0.6)");
  }
}

function drawBakeryCounter(ctx, isB) {
  fillRoundedRect(ctx, 28, 420, 556, 76, 10, "#8a5a33");
  if (isB) {
    for (let stripe = 0; stripe < 14; stripe += 1) {
      ctx.fillStyle = stripe % 2 === 0 ? "#2e86c1" : "#ffffff";
      ctx.fillRect(236 + stripe * 14, 420, 14, 40);
    }
  } else {
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 14; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#d64541" : "#ffffff";
        ctx.fillRect(236 + col * 14, 420 + row * 14, 14, 14);
      }
    }
  }
  fillRoundedRect(ctx, 28, 414, 556, 14, 6, "#6d4510");
  drawCroissant(ctx, 150, 452);
  drawCroissant(ctx, 196, 458);
  if (isB) drawCroissant(ctx, 102, 446);
  drawCake(ctx, 512, 468, 66, "#ff8fa3", true);
  drawLabel(ctx, "BUKA 06.00 — 21.00", 150, 486, 15, "#fff3cf");
  drawLabel(ctx, "hangat dari oven", 512, 486, 14, "#ffe9c9");
}

function drawCroissant(ctx, x, y) {
  ctx.fillStyle = "#e0a458";
  ctx.beginPath();
  ctx.ellipse(x, y, 30, 15, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.fill();
  for (const fraction of [-0.55, -0.2, 0.2, 0.55]) {
    ctx.strokeStyle = "rgba(140,85,30,0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + fraction * 44, y - 12);
    ctx.quadraticCurveTo(x + fraction * 52, y + 2, x + fraction * 44, y + 13);
    ctx.stroke();
  }
  drawEllipseHighlight(ctx, x - 10, y - 7);
}

function drawEllipseHighlight(ctx, x, y) {
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  ctx.ellipse(x, y, 12, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
}
