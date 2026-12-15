// render-helpers.js — shared canvas drawing vocabulary for every scene.
// Each helper draws one named object (lantern, jar, bicycle, fish...) so
// scene files read as lists of things, and both panels share one style.

export function makeSeededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function pickFrom(random, items) {
  return items[Math.floor(random() * items.length) % items.length];
}

export function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  drawRoundedRect(ctx, x, y, width, height, radius);
  ctx.fill();
}

export function drawCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawEllipse(ctx, x, y, radiusX, radiusY, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLine(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawLabel(ctx, text, x, y, size, color, align = "center", weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

export function drawSignBoard(ctx, x, y, width, height, text, boardColor, textColor) {
  fillRoundedRect(ctx, x, y, width, height, 6, boardColor);
  ctx.strokeStyle = "rgba(60,35,10,0.55)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x + 2, y + 2, width - 4, height - 4, 5);
  ctx.stroke();
  drawLabel(ctx, text, x + width / 2, y + height / 2 + 1, Math.min(24, height * 0.52), textColor);
}

export function drawSkyGradient(ctx, width, height, topColor, bottomColor) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function drawLantern(ctx, x, y, radius, bodyColor, capColor = "#7a3b12") {
  drawLine(ctx, x, y - radius - 14, x, y - radius + 2, "rgba(70,45,20,0.8)", 2);
  drawEllipse(ctx, x, y, radius, radius * 1.18, bodyColor);
  ctx.strokeStyle = "rgba(90,40,10,0.35)";
  ctx.lineWidth = 1.6;
  for (const fraction of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, radius * Math.abs(fraction)), radius * 1.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRoundedRect(ctx, x - radius * 0.42, y - radius * 1.28, radius * 0.84, 7, 3, capColor);
  fillRoundedRect(ctx, x - radius * 0.42, y + radius * 1.12, radius * 0.84, 7, 3, capColor);
  drawLine(ctx, x, y + radius * 1.2, x, y + radius * 1.62, "#c0392b", 3);
  drawCircle(ctx, x, y + radius * 1.68, 3.4, "#f4c542");
  drawEllipse(ctx, x - radius * 0.32, y - radius * 0.34, radius * 0.2, radius * 0.34, "rgba(255,255,255,0.5)");
}

export function drawBulbString(ctx, x1, y1, x2, y2, sag, bulbCount, colors, missingIndex = -1) {
  ctx.strokeStyle = "rgba(60,40,20,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < bulbCount; i += 1) {
    if (i === missingIndex) continue;
    const t = bulbCount === 1 ? 0.5 : i / (bulbCount - 1);
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
    drawLine(ctx, bx, by, bx, by + 7, "rgba(60,40,20,0.8)", 2);
    drawCircle(ctx, bx, by + 13, 6.5, colors[i % colors.length]);
    drawCircle(ctx, bx - 2, by + 10.5, 2, "rgba(255,255,255,0.75)");
  }
}

export function drawBunting(ctx, x1, y1, x2, y2, sag, flagCount, colors) {
  ctx.strokeStyle = "rgba(60,40,20,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flagCount; i += 1) {
    const t = (i + 0.5) / flagCount;
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(bx - 11, by);
    ctx.lineTo(bx + 11, by);
    ctx.lineTo(bx, by + 24);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawStripedAwning(ctx, x, y, width, height, colorA, colorB, stripeCount = 7) {
  const stripeWidth = width / stripeCount;
  for (let i = 0; i < stripeCount; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * stripeWidth, y + height);
    ctx.lineTo(x + i * stripeWidth + 8, y);
    ctx.lineTo(x + (i + 1) * stripeWidth + 8, y);
    ctx.lineTo(x + (i + 1) * stripeWidth, y + height);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + (i + 0.5) * stripeWidth, y + height, stripeWidth / 2, 0, Math.PI);
    ctx.fill();
  }
}

export function drawJar(ctx, x, y, width, height, glassColor, fillColor, lidColor = "#8a5a2b") {
  fillRoundedRect(ctx, x, y, width, height, 6, glassColor);
  fillRoundedRect(ctx, x + 3, y + height * 0.34, width - 6, height * 0.6, 5, fillColor);
  fillRoundedRect(ctx, x - 2, y - 7, width + 4, 9, 4, lidColor);
  fillRoundedRect(ctx, x + 4, y + 6, 5, height - 16, 2.5, "rgba(255,255,255,0.55)");
}

export function drawCrate(ctx, x, y, width, height, woodColor = "#b07a3f") {
  fillRoundedRect(ctx, x, y, width, height, 4, woodColor);
  ctx.strokeStyle = "rgba(80,48,16,0.6)";
  ctx.lineWidth = 2;
  for (const fraction of [0.33, 0.66]) {
    drawLine(ctx, x + 2, y + height * fraction, x + width - 2, y + height * fraction, "rgba(80,48,16,0.55)", 2);
  }
  drawLine(ctx, x + 3, y + 3, x + width - 3, y + height - 3, "rgba(80,48,16,0.4)", 2);
  drawLine(ctx, x + width - 3, y + 3, x + 3, y + height - 3, "rgba(80,48,16,0.4)", 2);
  ctx.strokeRect(x + 1.5, y + 1.5, width - 3, height - 3);
}

export function drawFruitPile(ctx, x, y, columns, rows, radius, colors, random) {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns - row; col += 1) {
      const fx = x + col * radius * 1.72 + row * radius * 0.86;
      const fy = y - row * radius * 1.45;
      drawCircle(ctx, fx, fy, radius, pickFrom(random, colors));
      drawCircle(ctx, fx - radius * 0.3, fy - radius * 0.32, radius * 0.26, "rgba(255,255,255,0.55)");
      drawEllipse(ctx, fx + 3, fy - radius - 1, 5, 2.6, "#3e8e4f", -0.5);
    }
  }
}

export function drawPerson(ctx, x, y, scale, shirtColor, skinColor, hatColor, hatStyle = "cap") {
  drawLine(ctx, x - 7 * scale, y, x - 4 * scale, y - 26 * scale, "#34495e", 6 * scale);
  drawLine(ctx, x + 7 * scale, y, x + 4 * scale, y - 26 * scale, "#34495e", 6 * scale);
  fillRoundedRect(ctx, x - 11 * scale, y - 58 * scale, 22 * scale, 34 * scale, 8 * scale, shirtColor);
  drawLine(ctx, x - 11 * scale, y - 50 * scale, x - 19 * scale, y - 30 * scale, skinColor, 5.5 * scale);
  drawLine(ctx, x + 11 * scale, y - 50 * scale, x + 19 * scale, y - 34 * scale, skinColor, 5.5 * scale);
  drawCircle(ctx, x, y - 68 * scale, 11 * scale, skinColor);
  if (hatStyle === "cap") {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.arc(x, y - 71 * scale, 11.5 * scale, Math.PI, 0);
    ctx.fill();
    fillRoundedRect(ctx, x + 4 * scale, y - 74 * scale, 15 * scale, 4.5 * scale, 2 * scale, hatColor);
  } else if (hatStyle === "cone") {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.moveTo(x - 17 * scale, y - 72 * scale);
    ctx.lineTo(x + 17 * scale, y - 72 * scale);
    ctx.lineTo(x, y - 92 * scale);
    ctx.closePath();
    ctx.fill();
  } else if (hatStyle === "bun") {
    drawCircle(ctx, x, y - 80 * scale, 6 * scale, hatColor);
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.arc(x, y - 70 * scale, 11.5 * scale, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
  }
}

export function drawCat(ctx, x, y, scale, furColor) {
  drawEllipse(ctx, x, y, 17 * scale, 10 * scale, furColor);
  drawCircle(ctx, x + 16 * scale, y - 8 * scale, 9 * scale, furColor);
  for (const side of [-1, 1]) {
    ctx.fillStyle = furColor;
    ctx.beginPath();
    ctx.moveTo(x + (16 + side * 7) * scale, y - 14 * scale);
    ctx.lineTo(x + (16 + side * 3) * scale, y - 23 * scale);
    ctx.lineTo(x + (16 + side * 1) * scale, y - 13 * scale);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = furColor;
  ctx.lineWidth = 4.5 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 16 * scale, y - 2 * scale);
  ctx.quadraticCurveTo(x - 28 * scale, y - 14 * scale, x - 24 * scale, y - 26 * scale);
  ctx.stroke();
  drawCircle(ctx, x + 13 * scale, y - 9 * scale, 1.8 * scale, "#222222");
  drawCircle(ctx, x + 19 * scale, y - 9 * scale, 1.8 * scale, "#222222");
}

export function drawBicycle(ctx, x, y, scale, frameColor) {
  const wheelRadius = 30 * scale;
  const rearX = x - 44 * scale;
  const frontX = x + 44 * scale;
  const wheelY = y - wheelRadius;
  for (const wheelX of [rearX, frontX]) {
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4.5 * scale;
    ctx.beginPath();
    ctx.arc(wheelX, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.6 * scale;
    ctx.strokeStyle = "rgba(44,62,80,0.55)";
    for (let spoke = 0; spoke < 6; spoke += 1) {
      const angle = (spoke / 6) * Math.PI * 2;
      drawLine(ctx, wheelX, wheelY, wheelX + Math.cos(angle) * wheelRadius, wheelY + Math.sin(angle) * wheelRadius, "rgba(44,62,80,0.5)", 1.6 * scale);
    }
    drawCircle(ctx, wheelX, wheelY, 4 * scale, "#7f8c8d");
  }
  const seatX = x - 14 * scale;
  const seatY = y - 82 * scale;
  const crankX = x - 2 * scale;
  const crankY = y - 38 * scale;
  const headX = x + 34 * scale;
  const headY = y - 78 * scale;
  drawLine(ctx, rearX, wheelY, seatX, seatY, frameColor, 5 * scale);
  drawLine(ctx, seatX, seatY, crankX, crankY, frameColor, 5 * scale);
  drawLine(ctx, crankX, crankY, rearX, wheelY, frameColor, 4 * scale);
  drawLine(ctx, seatX, seatY, headX, headY, frameColor, 5 * scale);
  drawLine(ctx, crankX, crankY, headX, headY, frameColor, 5 * scale);
  drawLine(ctx, headX, headY, frontX, wheelY, frameColor, 4.5 * scale);
  drawLine(ctx, seatX - 10 * scale, seatY - 4 * scale, seatX + 9 * scale, seatY - 4 * scale, "#5d4037", 6 * scale);
  drawLine(ctx, headX, headY, headX + 3 * scale, headY - 12 * scale, "#2c3e50", 4 * scale);
  drawLine(ctx, headX - 9 * scale, headY - 13 * scale, headX + 12 * scale, headY - 13 * scale, "#2c3e50", 4.5 * scale);
  drawCircle(ctx, crankX, crankY, 8 * scale, "#95a5a6");
}

export function drawPottedPlant(ctx, x, y, scale, potColor, leafColor, flowerColor = null, leafCount = 7) {
  ctx.fillStyle = potColor;
  ctx.beginPath();
  ctx.moveTo(x - 17 * scale, y - 26 * scale);
  ctx.lineTo(x + 17 * scale, y - 26 * scale);
  ctx.lineTo(x + 12 * scale, y);
  ctx.lineTo(x - 12 * scale, y);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, x - 19 * scale, y - 33 * scale, 38 * scale, 9 * scale, 3 * scale, potColor);
  for (let i = 0; i < leafCount; i += 1) {
    const angle = -Math.PI / 2 + (i - (leafCount - 1) / 2) * 0.34;
    const length = (34 + (i % 3) * 9) * scale;
    const tipX = x + Math.cos(angle) * length;
    const tipY = y - 30 * scale + Math.sin(angle) * length;
    drawLine(ctx, x, y - 30 * scale, tipX, tipY, leafColor, 3.4 * scale);
    drawEllipse(ctx, tipX, tipY, 11 * scale, 5.5 * scale, leafColor, angle);
    if (flowerColor && i % 2 === 0) drawCircle(ctx, tipX, tipY, 5.5 * scale, flowerColor);
  }
}

export function drawFlower(ctx, x, y, radius, petalColor, centerColor = "#f7b731") {
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    drawEllipse(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, radius * 0.72, radius * 0.45, petalColor, angle);
  }
  drawCircle(ctx, x, y, radius * 0.52, centerColor);
}

export function drawButterfly(ctx, x, y, scale, wingColor) {
  for (const side of [-1, 1]) {
    drawEllipse(ctx, x + side * 11 * scale, y - 6 * scale, 12 * scale, 8 * scale, wingColor, side * -0.5);
    drawEllipse(ctx, x + side * 9 * scale, y + 7 * scale, 9 * scale, 6.5 * scale, wingColor, side * 0.5);
    drawCircle(ctx, x + side * 12 * scale, y - 6 * scale, 3 * scale, "rgba(255,255,255,0.8)");
  }
  drawEllipse(ctx, x, y, 3.4 * scale, 12 * scale, "#3b2f2f");
  drawLine(ctx, x, y - 11 * scale, x - 8 * scale, y - 20 * scale, "#3b2f2f", 2);
  drawLine(ctx, x, y - 11 * scale, x + 8 * scale, y - 20 * scale, "#3b2f2f", 2);
}

export function drawBoat(ctx, x, y, scale, hullColor, sailColor, stripeColor = null) {
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(x - 52 * scale, y);
  ctx.lineTo(x + 52 * scale, y);
  ctx.lineTo(x + 36 * scale, y + 24 * scale);
  ctx.lineTo(x - 36 * scale, y + 24 * scale);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, x - 54 * scale, y - 7 * scale, 108 * scale, 9 * scale, 4 * scale, hullColor);
  drawLine(ctx, x, y - 4 * scale, x, y - 96 * scale, "#6d4c2f", 5 * scale);
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(x + 5 * scale, y - 94 * scale);
  ctx.lineTo(x + 5 * scale, y - 12 * scale);
  ctx.lineTo(x + 46 * scale, y - 12 * scale);
  ctx.closePath();
  ctx.fill();
  if (stripeColor) {
    ctx.fillStyle = stripeColor;
    ctx.beginPath();
    ctx.moveTo(x + 5 * scale, y - 58 * scale);
    ctx.lineTo(x + 27 * scale, y - 58 * scale);
    ctx.lineTo(x + 35 * scale, y - 40 * scale);
    ctx.lineTo(x + 5 * scale, y - 40 * scale);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.beginPath();
  ctx.moveTo(x - 5 * scale, y - 88 * scale);
  ctx.lineTo(x - 5 * scale, y - 12 * scale);
  ctx.lineTo(x - 38 * scale, y - 12 * scale);
  ctx.closePath();
  ctx.fill();
}

export function drawBarrel(ctx, x, y, width, height, woodColor = "#9c6b3c") {
  fillRoundedRect(ctx, x, y, width, height, 9, woodColor);
  for (const fraction of [0.18, 0.5, 0.82]) {
    fillRoundedRect(ctx, x - 2, y + height * fraction - 3, width + 4, 6, 3, "#5d4037");
  }
  drawEllipse(ctx, x + width / 2, y + 3, width / 2 - 2, 5, "#c49a68");
}

export function drawLoaf(ctx, x, y, width, crustColor = "#d99a4e") {
  drawEllipse(ctx, x, y, width / 2, width * 0.3, crustColor);
  ctx.strokeStyle = "rgba(120,70,25,0.65)";
  ctx.lineWidth = 2.4;
  for (const fraction of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.moveTo(x + fraction * width - 5, y - width * 0.18);
    ctx.lineTo(x + fraction * width + 5, y - width * 0.02);
    ctx.stroke();
  }
}

export function drawCake(ctx, x, y, width, icingColor, withCherry = true) {
  fillRoundedRect(ctx, x - width / 2, y - width * 0.42, width, width * 0.42, 6, "#f3d9ae");
  fillRoundedRect(ctx, x - width / 2, y - width * 0.52, width, width * 0.2, 8, icingColor);
  for (let i = 0; i < 5; i += 1) {
    drawCircle(ctx, x - width / 2 + (i + 0.5) * (width / 5), y - width * 0.32, width * 0.055, icingColor);
  }
  if (withCherry) {
    drawCircle(ctx, x, y - width * 0.6, width * 0.11, "#c0392b");
    drawLine(ctx, x, y - width * 0.66, x + 6, y - width * 0.82, "#3e8e4f", 2.4);
  }
  fillRoundedRect(ctx, x - width * 0.62, y, width * 1.24, 6, 3, "#bdc3c7");
}

export function drawClockFace(ctx, x, y, radius, hourAngle, minuteAngle, rimColor = "#5d4037") {
  drawCircle(ctx, x, y, radius, rimColor);
  drawCircle(ctx, x, y, radius * 0.86, "#fff8e6");
  for (let tick = 0; tick < 12; tick += 1) {
    const angle = (tick / 12) * Math.PI * 2;
    drawLine(
      ctx,
      x + Math.cos(angle) * radius * 0.72, y + Math.sin(angle) * radius * 0.72,
      x + Math.cos(angle) * radius * 0.8, y + Math.sin(angle) * radius * 0.8,
      "#5d4037", tick % 3 === 0 ? 3.4 : 2,
    );
  }
  drawLine(ctx, x, y, x + Math.cos(hourAngle) * radius * 0.5, y + Math.sin(hourAngle) * radius * 0.5, "#2c3e50", 5);
  drawLine(ctx, x, y, x + Math.cos(minuteAngle) * radius * 0.72, y + Math.sin(minuteAngle) * radius * 0.72, "#c0392b", 3.6);
  drawCircle(ctx, x, y, 4.5, "#2c3e50");
}

export function drawLampPost(ctx, x, y, height, glowColor = "#ffd76e", lit = true) {
  drawLine(ctx, x, y, x, y - height, "#2f4f4f", 6);
  fillRoundedRect(ctx, x - 13, y - 6, 26, 8, 3, "#2f4f4f");
  if (lit) drawCircle(ctx, x, y - height - 12, 24, "rgba(255,215,110,0.35)");
  drawCircle(ctx, x, y - height - 12, 12, lit ? glowColor : "#95a5a6");
  ctx.fillStyle = "#2f4f4f";
  ctx.beginPath();
  ctx.moveTo(x - 17, y - height - 18);
  ctx.lineTo(x + 17, y - height - 18);
  ctx.lineTo(x, y - height - 34);
  ctx.closePath();
  ctx.fill();
}

export function drawTree(ctx, x, y, scale, leafColor, fruitColor = null, fruitCount = 0, random = null) {
  fillRoundedRect(ctx, x - 7 * scale, y - 62 * scale, 14 * scale, 62 * scale, 6 * scale, "#7a4a21");
  const blobs = [[0, -104, 46], [-36, -82, 34], [36, -82, 34], [-18, -122, 32], [20, -124, 30]];
  for (const [dx, dy, r] of blobs) drawCircle(ctx, x + dx * scale, y + dy * scale, r * scale, leafColor);
  drawCircle(ctx, x - 14 * scale, y - 116 * scale, 18 * scale, "rgba(255,255,255,0.16)");
  if (fruitColor && random) {
    for (let i = 0; i < fruitCount; i += 1) {
      const angle = random() * Math.PI * 2;
      const dist = (18 + random() * 34) * scale;
      drawCircle(ctx, x + Math.cos(angle) * dist, y - 100 * scale + Math.sin(angle) * dist * 0.72, 5.4 * scale, fruitColor);
    }
  }
}

export function drawFish(ctx, x, y, scale, bodyColor, flip = 1, stripeColor = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  drawEllipse(ctx, 0, 0, 24, 12, bodyColor);
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-36, -13);
  ctx.lineTo(-36, 13);
  ctx.closePath();
  ctx.fill();
  if (stripeColor) {
    fillRoundedRect(ctx, -6, -11, 8, 22, 4, stripeColor);
    fillRoundedRect(ctx, 7, -10, 6, 20, 3, stripeColor);
  }
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.lineTo(9, -20);
  ctx.lineTo(13, -6);
  ctx.closePath();
  ctx.fill();
  drawCircle(ctx, 14, -3, 3.4, "#16323f");
  drawCircle(ctx, 15.2, -4.2, 1.2, "#ffffff");
  ctx.restore();
}

export function drawCoral(ctx, x, y, scale, color, branchCount = 5) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < branchCount; i += 1) {
    const spread = (i - (branchCount - 1) / 2) * 13 * scale;
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + spread * 0.4, y - 26 * scale, x + spread, y - (40 + (i % 3) * 12) * scale);
    ctx.stroke();
    drawCircle(ctx, x + spread, y - (40 + (i % 3) * 12) * scale, 5.4 * scale, color);
    ctx.lineWidth = 4.4 * scale;
    ctx.beginPath();
    ctx.moveTo(x + spread * 0.55, y - 22 * scale);
    ctx.lineTo(x + spread * 0.55 + (i % 2 === 0 ? 13 : -13) * scale, y - 38 * scale);
    ctx.stroke();
  }
}

export function drawSeaweed(ctx, x, y, height, color, bladeCount = 4) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < bladeCount; i += 1) {
    const baseX = x + (i - (bladeCount - 1) / 2) * 9;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(baseX, y);
    ctx.bezierCurveTo(baseX - 13, y - height * 0.35, baseX + 13, y - height * 0.65, baseX + (i % 2 === 0 ? -7 : 8), y - height);
    ctx.stroke();
  }
}

export function drawStarfish(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const dist = i % 2 === 0 ? radius : radius * 0.46;
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  drawCircle(ctx, x, y, radius * 0.2, "rgba(255,255,255,0.65)");
}

export function drawPineTree(ctx, x, y, scale, greenColor = "#2e7d5b", snowColor = "#ffffff") {
  fillRoundedRect(ctx, x - 5 * scale, y - 26 * scale, 10 * scale, 26 * scale, 4 * scale, "#6d4c2f");
  const tiers = [[52, -24], [42, -58], [31, -90], [19, -118]];
  for (const [halfWidth, topY] of tiers) {
    ctx.fillStyle = greenColor;
    ctx.beginPath();
    ctx.moveTo(x - halfWidth * scale, y + (topY + 38) * scale);
    ctx.lineTo(x + halfWidth * scale, y + (topY + 38) * scale);
    ctx.lineTo(x, y + topY * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = snowColor;
    ctx.beginPath();
    ctx.moveTo(x - halfWidth * 0.42 * scale, y + (topY + 17) * scale);
    ctx.lineTo(x + halfWidth * 0.42 * scale, y + (topY + 17) * scale);
    ctx.lineTo(x, y + topY * scale);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawTent(ctx, x, y, width, height, fabricColor, doorColor = "#5d4037", windowPattern = "round") {
  ctx.fillStyle = fabricColor;
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.lineTo(x + width / 2, y);
  ctx.lineTo(x, y - height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.14)";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width / 2, y);
  ctx.lineTo(x, y - height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = doorColor;
  ctx.beginPath();
  ctx.moveTo(x - width * 0.17, y);
  ctx.lineTo(x + width * 0.17, y);
  ctx.lineTo(x, y - height * 0.58);
  ctx.closePath();
  ctx.fill();
  if (windowPattern === "round") {
    drawCircle(ctx, x + width * 0.27, y - height * 0.34, width * 0.075, "#fff3b0");
  } else if (windowPattern === "square") {
    fillRoundedRect(ctx, x + width * 0.2, y - height * 0.42, width * 0.15, width * 0.15, 3, "#fff3b0");
  } else {
    drawCircle(ctx, x + width * 0.27, y - height * 0.34, width * 0.075, "#fff3b0");
    drawCircle(ctx, x - width * 0.27, y - height * 0.34, width * 0.075, "#fff3b0");
  }
  drawLine(ctx, x, y - height, x, y - height - 20, "#6d4c2f", 3.4);
}

export function drawFlag(ctx, x, y, width, height, color, text = null) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y + height * 0.28);
  ctx.lineTo(x, y + height);
  ctx.closePath();
  ctx.fill();
  if (text) drawLabel(ctx, text, x + width * 0.34, y + height * 0.52, height * 0.52, "#ffffff");
}

export function drawWindowGrid(ctx, x, y, columns, rows, cellWidth, cellHeight, gap, litColor, darkColor, random, litRatio = 0.55) {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const lit = random() < litRatio;
      fillRoundedRect(
        ctx,
        x + col * (cellWidth + gap), y + row * (cellHeight + gap),
        cellWidth, cellHeight, 3, lit ? litColor : darkColor,
      );
    }
  }
}

export function drawTileFloor(ctx, x, y, width, height, tileWidth, tileHeight, colorA, colorB) {
  const columns = Math.ceil(width / tileWidth);
  const rows = Math.ceil(height / tileHeight);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      ctx.fillStyle = (row + col) % 2 === 0 ? colorA : colorB;
      ctx.fillRect(x + col * tileWidth, y + row * tileHeight, tileWidth, tileHeight);
    }
  }
}

export function drawWaveRows(ctx, x, y, width, rows, rowGap, color, waveWidth = 34) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let row = 0; row < rows; row += 1) {
    const rowY = y + row * rowGap;
    const offset = row % 2 === 0 ? 0 : waveWidth / 2;
    for (let wx = x - waveWidth + offset; wx < x + width; wx += waveWidth) {
      ctx.beginPath();
      ctx.arc(wx + waveWidth / 2, rowY, waveWidth / 2 - 3, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }
}

export function drawStarField(ctx, width, height, count, random, color = "#ffffff", maxY = null) {
  for (let i = 0; i < count; i += 1) {
    const sx = random() * width;
    const sy = random() * (maxY ?? height);
    const radius = 1 + random() * 2.2;
    drawCircle(ctx, sx, sy, radius, color);
    if (radius > 2.4) {
      drawLine(ctx, sx - 6, sy, sx + 6, sy, color, 1.4);
      drawLine(ctx, sx, sy - 6, sx, sy + 6, color, 1.4);
    }
  }
}

export function drawBrickWall(ctx, x, y, width, height, brickWidth, brickHeight, mortarColor, brickColors, random) {
  ctx.fillStyle = mortarColor;
  ctx.fillRect(x, y, width, height);
  const rows = Math.ceil(height / brickHeight);
  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 0 ? 0 : -brickWidth / 2;
    for (let colX = x + offset; colX < x + width; colX += brickWidth) {
      ctx.fillStyle = pickFrom(random, brickColors);
      ctx.fillRect(colX + 2, y + row * brickHeight + 2, brickWidth - 4, brickHeight - 4);
    }
  }
}
