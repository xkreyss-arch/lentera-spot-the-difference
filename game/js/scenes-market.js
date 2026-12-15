// scenes-market.js — Scene 1: Lantern Night Market (pasar malam).
// Four named stalls, string bulbs, paper lanterns, fruit piles, jars,
// shoppers and one cat. EASY opener: variant "B" flips exactly 6 differences.

import {
  drawBulbString, drawBunting, drawCat, drawCrate, drawFruitPile, drawJar,
  drawLabel, drawLantern, drawPerson, drawSignBoard, drawSkyGradient,
  drawStripedAwning, drawTileFloor, drawWindowGrid, fillRoundedRect,
  makeSeededRandom, pickFrom,
} from "./render-helpers.js";

export const marketScene = {
  id: "lantern-night-market",
  name: "Lantern Night Market",
  subtitle: "Pasar malam lentera",
  timeLimitSeconds: 150,
  hintsAllowed: 3,
  difficultyLabel: "EASY",
  differences: [
    { id: "market-sign-kopi-teh", x: 228, y: 384, radius: 38, kind: "sign text changes" },
    { id: "market-hero-lantern-color", x: 96, y: 118, radius: 36, kind: "lantern colour changes" },
    { id: "market-missing-spice-jar", x: 70, y: 332, radius: 32, kind: "spice jar disappears" },
    { id: "market-cat-appears", x: 538, y: 502, radius: 36, kind: "cat appears by the crates" },
    { id: "market-mango-count", x: 372, y: 336, radius: 36, kind: "mango pile shrinks" },
    { id: "market-awning-stripes", x: 516, y: 262, radius: 38, kind: "awning stripes change" },
  ],
  draw: drawLanternNightMarketScene,
};

const STALLS = [
  { x: 14, sign: "SATE", awningA: "#d64541", awningB: "#fdf3d8", board: "#7a3b12" },
  { x: 158, sign: "KOPI", awningA: "#1f8a70", awningB: "#fdf3d8", board: "#14524a" },
  { x: 302, sign: "BUAH", awningA: "#e67e22", awningB: "#fdf3d8", board: "#7a3b12" },
  { x: 446, sign: "BATIK", awningA: "#7d4fa3", awningB: "#fdf3d8", board: "#4a2a63" },
];

export function drawLanternNightMarketScene(ctx, variant) {
  const isB = variant === "B";
  drawSkyGradient(ctx, 612, 548, "#3d9db5", "#f9d976");
  drawMarketRooftops(ctx);
  drawBulbString(ctx, 6, 34, 306, 22, 52, 13, ["#ffd76e", "#ff8fa3", "#7fe0c3", "#ffb35c"]);
  drawBulbString(ctx, 306, 22, 606, 36, 54, 13, ["#7fe0c3", "#ffd76e", "#ff8fa3", "#9ecbff"]);
  drawBunting(ctx, 10, 96, 602, 88, 40, 17, ["#d64541", "#f4c542", "#1f8a70", "#7d4fa3", "#ff8fa3"]);
  drawMarketLanternRows(ctx, isB);
  drawTileFloor(ctx, 0, 462, 612, 86, 51, 29, "#c97b4a", "#b96a3c");
  for (const [index, stall] of STALLS.entries()) drawMarketStall(ctx, stall, index, isB);
  drawMarketShoppers(ctx);
  drawCrate(ctx, 486, 478, 54, 44);
  drawCrate(ctx, 492, 440, 46, 40, "#c08a4e");
  drawCrate(ctx, 18, 486, 50, 42, "#c08a4e");
  if (isB) drawCat(ctx, 538, 506, 1.05, "#3b3b4f");
  drawLabel(ctx, "PASAR MALAM", 306, 196, 21, "rgba(255,248,220,0.92)");
}

function drawMarketRooftops(ctx) {
  const random = makeSeededRandom(1101);
  const roofColors = ["#2f6f7e", "#35707a", "#2a6472", "#3b7d84"];
  let x = -8;
  let index = 0;
  while (x < 612) {
    const width = 74 + random() * 46;
    const height = 120 + random() * 90;
    ctx.fillStyle = roofColors[index % roofColors.length];
    ctx.fillRect(x, 300 - height, width, height + 170);
    ctx.beginPath();
    ctx.moveTo(x - 6, 300 - height);
    ctx.lineTo(x + width / 2, 262 - height);
    ctx.lineTo(x + width + 6, 300 - height);
    ctx.closePath();
    ctx.fillStyle = "#8a4a2b";
    ctx.fill();
    drawWindowGrid(ctx, x + 12, 316 - height, 3, 4, 13, 17, 9, "#ffd76e", "#1d4a55", random, 0.62);
    x += width + 7;
    index += 1;
  }
}

function drawMarketLanternRows(ctx, isB) {
  const colors = ["#ff5d5d", "#ffb35c", "#ffd76e", "#7fe0c3", "#ff8fa3", "#9ecbff"];
  drawLantern(ctx, 96, 118, 25, isB ? "#7d4fa3" : "#ff5d5d");
  const random = makeSeededRandom(1202);
  for (let i = 0; i < 15; i += 1) {
    const x = 34 + i * 39 + random() * 8;
    const y = 138 + (i % 3) * 26 + random() * 8;
    if (Math.abs(x - 96) < 42 && y < 170) continue;
    drawLantern(ctx, x, y, 13 + random() * 6, colors[i % colors.length]);
  }
  for (let i = 0; i < 9; i += 1) {
    drawLantern(ctx, 52 + i * 64, 222 + (i % 2) * 12, 11, colors[(i + 2) % colors.length]);
  }
}

function drawMarketStall(ctx, stall, index, isB) {
  const x = stall.x;
  fillRoundedRect(ctx, x + 6, 292, 128, 172, 8, "#8a5a33");
  fillRoundedRect(ctx, x + 12, 300, 116, 96, 6, "#f7e3b8");
  drawStallGoods(ctx, x, index, isB);
  fillRoundedRect(ctx, x, 396, 140, 68, 7, "#a06a38");
  fillRoundedRect(ctx, x, 390, 140, 14, 6, "#7a4a21");
  const signText = index === 1 && isB ? "TEH" : stall.sign;
  drawSignBoard(ctx, x + 24, 366, 92, 34, signText, stall.board, "#fff3cf");
  const awningA = index === 3 && isB ? "#1f8a70" : stall.awningA;
  const stripeCount = index === 3 && isB ? 11 : 7;
  drawStripedAwning(ctx, x - 4, 246, 148, 42, awningA, stall.awningB, stripeCount);
  fillRoundedRect(ctx, x + 2, 288, 8, 108, 3, "#6d4510");
  fillRoundedRect(ctx, x + 130, 288, 8, 108, 3, "#6d4510");
}

function drawStallGoods(ctx, x, index, isB) {
  const random = makeSeededRandom(1300 + index * 17);
  if (index === 0) {
    const jarColors = ["#e74c3c", "#f39c12", "#27ae60", "#d35400", "#c0392b"];
    for (let i = 0; i < 5; i += 1) {
      if (isB && i === 1) continue;
      drawJar(ctx, x + 18 + i * 24, 330, 19, 42, "rgba(220,240,245,0.9)", jarColors[i]);
    }
    for (let i = 0; i < 6; i += 1) {
      drawJar(ctx, x + 20 + i * 19, 306, 15, 22, "rgba(220,240,245,0.9)", pickFrom(random, jarColors));
    }
  } else if (index === 1) {
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const cupX = x + 26 + col * 23;
        const cupY = 322 + row * 27;
        fillRoundedRect(ctx, cupX - 8, cupY - 8, 16, 15, 4, pickFrom(random, ["#ffffff", "#ffd9a0", "#bfe8dd"]));
        ctx.fillStyle = "#6f4e37";
        ctx.beginPath();
        ctx.ellipse(cupX, cupY - 8, 8, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (index === 2) {
    drawFruitPile(ctx, x + 30, 366, isB ? 4 : 5, isB ? 2 : 3, 13, ["#f6b93b", "#f39c12", "#e67e22"], makeSeededRandom(1404));
    drawFruitPile(ctx, x + 92, 366, 4, 3, 11, ["#e74c3c", "#c0392b", "#ff7675"], makeSeededRandom(1405));
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = "#f7d154";
      ctx.beginPath();
      ctx.ellipse(x + 24 + i * 15, 312, 6, 15, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const clothColors = ["#7d4fa3", "#d64541", "#1f8a70", "#e67e22", "#2e86c1", "#c0397a"];
    for (let i = 0; i < 6; i += 1) {
      const clothX = x + 18 + i * 19;
      fillRoundedRect(ctx, clothX, 308, 16, 66, 3, clothColors[i]);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      for (let dot = 0; dot < 4; dot += 1) {
        ctx.beginPath();
        ctx.arc(clothX + 8, 320 + dot * 15, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawMarketShoppers(ctx) {
  drawPerson(ctx, 182, 536, 1.02, "#2e86c1", "#c98a5e", "#d64541", "cap");
  drawPerson(ctx, 86, 540, 0.96, "#e67e22", "#a96b42", "#d9b36c", "cone");
  drawPerson(ctx, 330, 538, 1.0, "#c0397a", "#e0aa7e", "#3b2f2f", "bun");
  drawPerson(ctx, 428, 542, 0.92, "#1f8a70", "#c98a5e", "#f4c542", "cap");
  drawPerson(ctx, 262, 544, 0.78, "#7d4fa3", "#e0aa7e", "#ff8fa3", "bun");
}
