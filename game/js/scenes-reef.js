// scenes-reef.js — Scene 7: Coral Reef Aquarium (akuarium karang).
// Fish schools, corals, a turtle, treasure chest, bubbles and seaweed.

import {
  drawCircle, drawCoral, drawFish, drawLabel, drawSeaweed, drawStarfish,
  fillRoundedRect, makeSeededRandom, pickFrom,
} from "./render-helpers.js";

export const reefScene = {
  id: "coral-reef-aquarium",
  name: "Coral Reef Aquarium",
  subtitle: "Akuarium karang",
  timeLimitSeconds: 112,
  hintsAllowed: 2,
  difficultyLabel: "HARD",
  differences: [
    { id: "reef-hero-fish-colour", x: 150, y: 150, radius: 38, kind: "hero fish changes colour" },
    { id: "reef-missing-starfish", x: 470, y: 492, radius: 34, kind: "starfish disappears from sand" },
    { id: "reef-bubble-count", x: 96, y: 150, radius: 36, kind: "bubble column grows" },
    { id: "reef-chest-gem", x: 306, y: 452, radius: 36, kind: "gem appears in treasure chest" },
    { id: "reef-coral-pattern", x: 540, y: 462, radius: 38, kind: "coral gains spotted tips" },
    { id: "reef-turtle-shifted", x: 436, y: 170, radius: 40, kind: "turtle swims sideways" },
    { id: "reef-seaweed-count", x: 190, y: 470, radius: 36, kind: "seaweed loses blades" },
    { id: "reef-shell-colour", x: 96, y: 500, radius: 32, kind: "shell changes colour" },
    { id: "reef-jellyfish-colour", x: 548, y: 120, radius: 36, kind: "jellyfish changes colour" },
  ],
  draw: drawCoralReefAquariumScene,
};

export function drawCoralReefAquariumScene(ctx, variant) {
  const isB = variant === "B";
  const water = ctx.createLinearGradient(0, 0, 0, 548);
  water.addColorStop(0, "#7ec8e3");
  water.addColorStop(0.55, "#3d9db5");
  water.addColorStop(1, "#2e7fa8");
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, 612, 548);
  drawReefLightRays(ctx);
  drawReefDistantRocks(ctx);
  drawReefFishSchools(ctx, isB);
  drawReefJellyfish(ctx, 548, 120, isB ? "#f4c542" : "#ff8fa3");
  drawReefJellyfish(ctx, 52, 210, "#b8a9e8");
  drawReefJellyfish(ctx, 300, 330, "#7ec8e3");
  drawTurtle(ctx, isB ? 452 : 420, 170);
  drawBubbleColumn(ctx, 96, 430, isB ? 13 : 8);
  drawBubbleColumn(ctx, 522, 400, 9);
  drawReefSand(ctx);
  drawCoral(ctx, 66, 516, 1.15, "#ff8fa3", 6);
  drawCoral(ctx, 540, 516, 1.3, "#e67e22", 7);
  if (isB) drawCoralSpots(ctx, 540, 470);
  drawCoral(ctx, 238, 522, 0.85, "#c0397a", 5);
  drawCoral(ctx, 420, 524, 0.8, "#7d4fa3", 5);
  drawSeaweed(ctx, 190, 524, 104, "#1f8a70", isB ? 2 : 5);
  drawSeaweed(ctx, 478, 524, 88, "#2e9e5b", 4);
  drawSeaweed(ctx, 132, 524, 72, "#57b06a", 4);
  drawTreasureChest(ctx, isB);
  if (!isB) drawStarfish(ctx, 470, 492, 24, "#f39c12");
  drawStarfish(ctx, 150, 512, 18, "#e74c3c");
  drawShell(ctx, 96, 500, isB ? "#7d4fa3" : "#ff8fa3");
  drawShell(ctx, 366, 516, "#f7b731");
  drawLabel(ctx, "KARANG • IKAN • PENYU • HARTA", 306, 34, 18, "rgba(255,255,255,0.92)");
}

function drawReefLightRays(ctx) {
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (const rayX of [70, 190, 330, 470]) {
    ctx.beginPath();
    ctx.moveTo(rayX, 0);
    ctx.lineTo(rayX + 52, 0);
    ctx.lineTo(rayX + 118, 430);
    ctx.lineTo(rayX + 30, 430);
    ctx.closePath();
    ctx.fill();
  }
  const random = makeSeededRandom(7101);
  for (let i = 0; i < 40; i += 1) {
    drawCircle(ctx, random() * 612, random() * 440, 1.6 + random() * 2.4, "rgba(255,255,255,0.4)");
  }
}

function drawReefDistantRocks(ctx) {
  ctx.fillStyle = "rgba(31,90,110,0.55)";
  for (const [rockX, rockY, rockW] of [[60, 452, 150], [250, 466, 190], [470, 450, 170]]) {
    ctx.beginPath();
    ctx.ellipse(rockX, rockY, rockW / 2, 42, 0, Math.PI, 0);
    ctx.fill();
  }
}

function drawReefFishSchools(ctx, isB) {
  drawFish(ctx, 150, 150, 1.7, isB ? "#7d4fa3" : "#f39c12", 1, "#ffffff");
  drawFish(ctx, 250, 108, 1.05, "#e74c3c", 1, "#ffd76e");
  drawFish(ctx, 340, 236, 1.15, "#2e86c1", -1, "#ffffff");
  drawFish(ctx, 120, 262, 1.0, "#c0397a", 1, "#ffd9ec");
  drawFish(ctx, 520, 282, 1.05, "#1f8a70", -1, "#bfe8dd");
  const random = makeSeededRandom(7202);
  const schoolColors = ["#ffd76e", "#ff8fa3", "#7ec8e3", "#b8e0a8"];
  for (let i = 0; i < 34; i += 1) {
    const fishX = 40 + random() * 532;
    const fishY = 66 + random() * 300;
    if (Math.hypot(fishX - 150, fishY - 150) < 66) continue;
    if (Math.hypot(fishX - 436, fishY - 170) < 76) continue;
    drawFish(ctx, fishX, fishY, 0.42 + random() * 0.3, pickFrom(random, schoolColors), random() > 0.5 ? 1 : -1);
  }
}

function drawReefJellyfish(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.arc(x, y, 24, Math.PI, 0);
  ctx.quadraticCurveTo(x + 12, y + 14, x, y + 8);
  ctx.quadraticCurveTo(x - 12, y + 14, x - 24, y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (let tentacle = 0; tentacle < 5; tentacle += 1) {
    const tentacleX = x - 16 + tentacle * 8;
    ctx.beginPath();
    ctx.moveTo(tentacleX, y + 8);
    ctx.bezierCurveTo(tentacleX - 7, y + 30, tentacleX + 7, y + 44, tentacleX - 3, y + 64);
    ctx.stroke();
  }
  drawCircle(ctx, x - 8, y - 10, 4, "rgba(255,255,255,0.7)");
}

function drawTurtle(ctx, x, y) {
  ctx.fillStyle = "#2e8a5b";
  ctx.beginPath();
  ctx.ellipse(x, y, 56, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#57b06a";
  ctx.beginPath();
  ctx.ellipse(x, y - 4, 44, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,80,50,0.6)";
  ctx.lineWidth = 3;
  for (const offset of [-28, -9, 10, 28]) {
    ctx.beginPath();
    ctx.ellipse(x + offset, y - 4, 11, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawCircle(ctx, x + 62, y - 8, 16, "#57b06a");
  drawCircle(ctx, x + 68, y - 12, 3.4, "#16323f");
  for (const [flipperX, flipperY, angle] of [[-42, 30, 0.7], [38, 32, -0.7], [-46, -26, -0.6], [42, -28, 0.6]]) {
    ctx.fillStyle = "#2e8a5b";
    ctx.beginPath();
    ctx.ellipse(x + flipperX, y + flipperY, 22, 10, angle, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBubbleColumn(ctx, x, baseY, bubbleCount) {
  const random = makeSeededRandom(7303 + x);
  for (let i = 0; i < bubbleCount; i += 1) {
    const bubbleY = baseY - i * 30;
    const bubbleX = x + Math.sin(i * 1.4) * 13 + random() * 6;
    const radius = 5 + (i % 4) * 2.2;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bubbleX, bubbleY, radius, 0, Math.PI * 2);
    ctx.stroke();
    drawCircle(ctx, bubbleX - radius * 0.32, bubbleY - radius * 0.32, radius * 0.24, "rgba(255,255,255,0.9)");
  }
}

function drawReefSand(ctx) {
  ctx.fillStyle = "#f2d492";
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(150, 462, 306, 484);
  ctx.quadraticCurveTo(460, 504, 612, 478);
  ctx.lineTo(612, 548);
  ctx.lineTo(0, 548);
  ctx.closePath();
  ctx.fill();
  const random = makeSeededRandom(7404);
  for (let i = 0; i < 46; i += 1) {
    drawCircle(ctx, random() * 612, 492 + random() * 48, 2 + random() * 3.4,
      pickFrom(random, ["#e3bd72", "#fff0c9", "#d9a95c"]));
  }
}

function drawCoralSpots(ctx, x, y) {
  const random = makeSeededRandom(7505);
  for (let i = 0; i < 18; i += 1) {
    drawCircle(ctx, x + (random() - 0.5) * 96, y + (random() - 0.5) * 78, 4.6, "#fff3cf");
  }
}

function drawTreasureChest(ctx, isB) {
  fillRoundedRect(ctx, 262, 478, 88, 48, 8, "#7a4a21");
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath();
  ctx.ellipse(306, 478, 44, 22, 0, Math.PI, 0);
  ctx.fill();
  fillRoundedRect(ctx, 298, 452, 16, 74, 5, "#f4c542");
  fillRoundedRect(ctx, 262, 494, 88, 10, 4, "#5d4037");
  drawCircle(ctx, 306, 490, 10, "#f4c542");
  drawCircle(ctx, 306, 490, 4.5, "#7a4a21");
  const random = makeSeededRandom(7606);
  for (let i = 0; i < 12; i += 1) {
    drawCircle(ctx, 252 + random() * 108, 522 + random() * 12, 6, "#ffd76e");
  }
  if (isB) {
    ctx.fillStyle = "#2ee6a8";
    ctx.beginPath();
    ctx.moveTo(306, 428);
    ctx.lineTo(326, 452);
    ctx.lineTo(306, 472);
    ctx.lineTo(286, 452);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.moveTo(306, 428);
    ctx.lineTo(316, 452);
    ctx.lineTo(306, 472);
    ctx.lineTo(296, 452);
    ctx.closePath();
    ctx.fill();
  }
}

function drawShell(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120,50,80,0.55)";
  ctx.lineWidth = 2.6;
  for (const angle of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(angle) * 20, y - Math.cos(angle) * 20);
    ctx.stroke();
  }
}
