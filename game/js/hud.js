// hud.js — everything around the twin panels: title bar with the big
// remaining counter, timer, streak flame, hints, score, the 8-scene
// strip, found markers, and the map / clear / time-up overlays.

import {
  BOTTOM_STRIP_TOP, CANVAS_HEIGHT, CANVAS_WIDTH, DOCK_STRIP_TOP, PANEL_HEIGHT,
  PANEL_TOP, PANEL_WIDTH, TOTAL_DIFFERENCES, TOTAL_SCENES, formatClock, panelOriginX,
} from "./state.js";
import { countRemainingDifferences } from "./differences.js";
import { ALL_SCENES } from "./scene-registry.js";
import { drawCircle, drawLabel, fillRoundedRect } from "./render-helpers.js";

export function drawGameFrame(ctx, state, scene, panelCanvases, thumbnails, nowMs) {
  ctx.fillStyle = "#fdf3d8";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTopHudBar(ctx, state, scene, nowMs);
  drawTwinPanels(ctx, state, scene, panelCanvases, nowMs);
  drawDockStrip(ctx, state, nowMs);
  drawBottomSceneStrip(ctx, state, thumbnails);
  if (state.mode === "map") drawSceneMapOverlay(ctx, state, thumbnails);
  if (state.mode === "sceneClear") drawSceneClearOverlay(ctx, state, scene);
  if (state.mode === "timeUp") drawTimeUpOverlay(ctx, state, scene);
  if (state.mode === "gameClear") drawGameClearOverlay(ctx, state);
  if (state.message && nowMs < state.messageUntilMs) drawToastMessage(ctx, state.message);
}

function drawTopHudBar(ctx, state, scene, nowMs) {
  ctx.fillStyle = "#14524a";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 84);
  drawBatikBand(ctx, 0, 84, "rgba(244,197,66,0.10)");
  ctx.fillStyle = "#f4c542";
  ctx.fillRect(0, 84, CANVAS_WIDTH, 4);
  drawLabel(ctx, "LENTERA", 16, 30, 38, "#ffd76e", "left", 900);
  drawLabel(ctx, "8 scenes • 64 diffs", 18, 64, 17, "#cfe8dd", "left");
  drawLabel(ctx, `${state.sceneIndex + 1}/8  ${scene.name}`, 392, 28, 24, "#ffffff");
  drawLabel(ctx, `${scene.difficultyLabel} • ${scene.differences.length} changes • ${scene.timeLimitSeconds}s • ${scene.hintsAllowed} hints`, 392, 62, 17, "#ffd76e");
  const remaining = countRemainingDifferences(scene, state.foundIds);
  fillRoundedRect(ctx, 560, 8, 168, 68, 16, "#d64541");
  drawLabel(ctx, `${remaining} LEFT`, 644, 43, 46, "#ffffff", "center", 900);
  const urgent = state.timeLeftSeconds <= 20 && state.mode === "play";
  const pulse = urgent ? 1 + Math.sin(nowMs / 140) * 0.06 : 1;
  ctx.save();
  ctx.translate(792, 42);
  ctx.scale(pulse, pulse);
  drawLabel(ctx, `⏱ ${formatClock(state.timeLeftSeconds)}`, 0, 0, 40, urgent ? "#ff8fa3" : "#ffffff", "center", 900);
  ctx.restore();
  drawStreakFlame(ctx, 884, 40, state.streak);
  drawLabel(ctx, `x${state.streak}`, 916, 42, 32, "#ffd9a0", "left", 900);
  drawLabel(ctx, `💡×${state.hintsLeft}`, 978, 42, 34, "#ffffff", "left", 900);
  drawLabel(ctx, `SCORE ${state.score}`, 1168, 28, 30, "#ffd76e", "center", 900);
  drawLabel(ctx, `${state.totalFoundEver}/${TOTAL_DIFFERENCES} found`, 1168, 62, 19, "#cfe8dd");
}

// Subtle batik kawung motif (overlapping circles + dots) clipped to a
// frame band, so the HUD/dock/strip read as woven cloth, not flat fill.
function drawBatikBand(ctx, bandTop, bandHeight, motifColor) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, bandTop, CANVAS_WIDTH, bandHeight);
  ctx.clip();
  ctx.strokeStyle = motifColor;
  ctx.fillStyle = motifColor;
  ctx.lineWidth = 2;
  const step = 56;
  for (let row = 0; row < Math.ceil(bandHeight / step) + 1; row += 1) {
    for (let col = -1; col < CANVAS_WIDTH / step + 1; col += 1) {
      const cx = col * step + (row % 2 ? step / 2 : 0);
      const cy = bandTop + row * step;
      for (const [dx, dy] of [[-14, 0], [14, 0], [0, -14], [0, 14]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The strip between panels and scene strip: toast + magnifier zoom dock
// live here, so neither ever covers the artwork being compared.
function drawDockStrip(ctx, state, nowMs) {
  ctx.fillStyle = "#f7e8c3";
  ctx.fillRect(0, DOCK_STRIP_TOP, CANVAS_WIDTH, BOTTOM_STRIP_TOP - DOCK_STRIP_TOP);
  drawBatikBand(ctx, DOCK_STRIP_TOP, BOTTOM_STRIP_TOP - DOCK_STRIP_TOP, "rgba(20,82,74,0.12)");
  const toastVisible = state.message && nowMs < state.messageUntilMs;
  if (!state.magnifierOn && !toastVisible && state.mode === "play") {
    drawLabel(ctx, "🔍 Press M — twin 1.9x zoom dock appears here, both panels stay fully clear",
      640, DOCK_STRIP_TOP + 40, 20, "#14524a", "center", 800);
  }
}

function drawStreakFlame(ctx, x, y, streak) {
  const flameScale = streak === 0 ? 0.55 : Math.min(1.5, 0.8 + streak * 0.12);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flameScale, flameScale);
  ctx.fillStyle = streak === 0 ? "#7a8a8a" : "#e67e22";
  ctx.beginPath();
  ctx.moveTo(-13, 16);
  ctx.quadraticCurveTo(-16, -6, 0, -24);
  ctx.quadraticCurveTo(16, -6, 13, 16);
  ctx.quadraticCurveTo(0, 24, -13, 16);
  ctx.fill();
  ctx.fillStyle = streak === 0 ? "#aab8b8" : "#ffd76e";
  ctx.beginPath();
  ctx.moveTo(-7, 15);
  ctx.quadraticCurveTo(-8, 0, 0, -12);
  ctx.quadraticCurveTo(8, 0, 7, 15);
  ctx.quadraticCurveTo(0, 20, -7, 15);
  ctx.fill();
  ctx.restore();
}

function drawTwinPanels(ctx, state, scene, panelCanvases, nowMs) {
  const shakeX = nowMs < state.shakeUntilMs ? Math.sin(nowMs / 24) * 6 : 0;
  for (const panelIndex of [0, 1]) {
    const panelX = panelOriginX(panelIndex) + shakeX;
    ctx.save();
    ctx.shadowColor = "rgba(60,40,10,0.45)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    fillRoundedRect(ctx, panelX - 4, PANEL_TOP - 4, PANEL_WIDTH + 8, PANEL_HEIGHT + 8, 16, "#fff8e6");
    ctx.restore();
    ctx.strokeStyle = "#c9962e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(panelX - 4, PANEL_TOP - 4, PANEL_WIDTH + 8, PANEL_HEIGHT + 8, 16);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panelX, PANEL_TOP, PANEL_WIDTH, PANEL_HEIGHT, 12);
    ctx.clip();
    ctx.drawImage(panelCanvases[panelIndex], panelX, PANEL_TOP);
    ctx.restore();
    const panelLabel = panelIndex === 0 ? "ORIGINAL" : `TWIN — spot ${scene.differences.length} changes`;
    ctx.font = "800 18px system-ui, sans-serif";
    const pillWidth = ctx.measureText(panelLabel).width + 36;
    fillRoundedRect(ctx, panelX + PANEL_WIDTH / 2 - pillWidth / 2, PANEL_TOP + 8, pillWidth, 30, 15, "rgba(10,38,36,0.68)");
    drawLabel(ctx, panelLabel, panelX + PANEL_WIDTH / 2, PANEL_TOP + 24, 18, "#ffffff");
  }
  drawFoundMarkers(ctx, state, scene, nowMs, shakeX);
  drawWrongMarks(ctx, state, nowMs, shakeX);
  if (state.aimVisible && state.mode === "play") drawKeyboardAim(ctx, state, shakeX);
}

function drawFoundMarkers(ctx, state, scene, nowMs, shakeX) {
  for (const difference of scene.differences) {
    if (!state.foundIds.has(difference.id)) continue;
    const foundAt = state.foundAtMs.get(difference.id) ?? 0;
    const ageMs = nowMs - foundAt;
    const popScale = ageMs < 420 ? 1 + Math.sin((ageMs / 420) * Math.PI) * 0.45 : 1;
    const ringRadius = (difference.radius + 7) * popScale;
    for (const panelIndex of [0, 1]) {
      const centerX = panelOriginX(panelIndex) + shakeX + difference.x;
      const centerY = PANEL_TOP + difference.y;
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const [checkColor, checkWidth] of [["#ffffff", 10], ["#16a34a", 6]]) {
        ctx.strokeStyle = checkColor;
        ctx.lineWidth = checkWidth;
        ctx.beginPath();
        ctx.moveTo(centerX - 11, centerY + 1);
        ctx.lineTo(centerX - 3, centerY + 10);
        ctx.lineTo(centerX + 13, centerY - 11);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function drawWrongMarks(ctx, state, nowMs, shakeX) {
  state.wrongMarks = state.wrongMarks.filter((mark) => nowMs - mark.atMs < 900);
  for (const mark of state.wrongMarks) {
    const alpha = 1 - (nowMs - mark.atMs) / 900;
    const centerX = panelOriginX(mark.panel) + shakeX + mark.x;
    const centerY = PANEL_TOP + mark.y;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#d64541";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(centerX - 15, centerY - 15);
    ctx.lineTo(centerX + 15, centerY + 15);
    ctx.moveTo(centerX + 15, centerY - 15);
    ctx.lineTo(centerX - 15, centerY + 15);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKeyboardAim(ctx, state, shakeX) {
  for (const panelIndex of [0, 1]) {
    const centerX = panelOriginX(panelIndex) + shakeX + state.aim.x;
    const centerY = PANEL_TOP + state.aim.y;
    ctx.save();
    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCircle(ctx, centerX, centerY, 4, "#7c3aed");
    ctx.restore();
  }
}

function drawBottomSceneStrip(ctx, state, thumbnails) {
  ctx.fillStyle = "#14524a";
  ctx.fillRect(0, BOTTOM_STRIP_TOP, CANVAS_WIDTH, CANVAS_HEIGHT - BOTTOM_STRIP_TOP);
  drawBatikBand(ctx, BOTTOM_STRIP_TOP, CANVAS_HEIGHT - BOTTOM_STRIP_TOP, "rgba(244,197,66,0.08)");
  ctx.fillStyle = "#f4c542";
  ctx.fillRect(0, BOTTOM_STRIP_TOP, CANVAS_WIDTH, 4);
  drawLabel(ctx, "SCENES", 62, BOTTOM_STRIP_TOP + 22, 18, "#ffd76e", "center", 900);
  drawLabel(ctx, "H hint • M zoom", 62, BOTTOM_STRIP_TOP + 46, 13, "#9fd8c9");
  drawLabel(ctx, "P map • R retry", 62, BOTTOM_STRIP_TOP + 66, 13, "#9fd8c9");
  const thumbWidth = 128;
  const thumbHeight = 62;
  for (let index = 0; index < TOTAL_SCENES; index += 1) {
    const thumbX = 140 + index * 140;
    const thumbY = BOTTOM_STRIP_TOP + 9;
    const isCurrent = index === state.sceneIndex;
    const isCleared = state.clearedScenes.has(index);
    const isLocked = index > state.unlockedThrough && state.clearedScenes.size < TOTAL_SCENES;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(thumbX, thumbY, thumbWidth, thumbHeight, 10);
    ctx.clip();
    ctx.drawImage(thumbnails[index], 0, 140, PANEL_WIDTH, 296, thumbX, thumbY, thumbWidth, thumbHeight); // centre crop, no squash
    if (isLocked) {
      ctx.fillStyle = "rgba(20,40,40,0.62)";
      ctx.fillRect(thumbX, thumbY, thumbWidth, thumbHeight);
    }
    ctx.restore();
    ctx.strokeStyle = isCurrent ? "#ffd76e" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = isCurrent ? 5 : 2;
    ctx.beginPath();
    ctx.roundRect(thumbX, thumbY, thumbWidth, thumbHeight, 10);
    ctx.stroke();
    drawLabel(ctx, `${index + 1}`, thumbX + 15, thumbY + 15, 17, "#ffffff", "center", 900);
    const stripStatus = isCleared ? "★ CLEARED" : isLocked ? "🔒 LOCKED" : isCurrent ? "▶ PLAYING" : null;
    if (stripStatus) {
      fillRoundedRect(ctx, thumbX + 14, thumbY + thumbHeight - 24, thumbWidth - 28, 20, 10, "rgba(10,38,36,0.72)");
      drawLabel(ctx, stripStatus, thumbX + thumbWidth / 2, thumbY + thumbHeight - 13, 14, isCleared ? "#ffd76e" : "#ffffff", "center", 900);
    }
  }
}

function drawOverlayPanel(ctx, title, lines, accentColor) {
  ctx.fillStyle = "rgba(10,38,36,0.72)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  fillRoundedRect(ctx, 290, 170, 700, 440, 26, "#fff8e6");
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(290, 170, 700, 440, 26);
  ctx.stroke();
  drawLabel(ctx, title, 640, 238, 52, accentColor, "center", 900);
  lines.forEach((line, index) => {
    drawLabel(ctx, line, 640, 308 + index * 44, 27, "#33524a");
  });
}

function drawSceneMapOverlay(ctx, state, thumbnails) {
  ctx.fillStyle = "#0a2624";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBatikBand(ctx, 0, CANVAS_HEIGHT, "rgba(244,197,66,0.05)");
  drawLabel(ctx, "LENTERA — 8 SCENES, 64 DIFFERENCES", 640, 50, 42, "#ffd76e", "center", 900);
  drawLabel(ctx,
    `${state.clearedScenes.size}/8 scenes cleared • ${state.totalFoundEver}/64 differences found • score ${state.score}`,
    640, 92, 25, "#cfe8dd");
  if (state.mapBanner) {
    ctx.font = "900 21px system-ui, sans-serif";
    const bannerWidth = Math.min(980, ctx.measureText(state.mapBanner).width + 56);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    fillRoundedRect(ctx, 640 - bannerWidth / 2, 110, bannerWidth, 38, 19, "#f4c542");
    ctx.restore();
    drawLabel(ctx, state.mapBanner, 640, 130, 21, "#3a2a05", "center", 900);
  }
  const cardWidth = 288;
  const cardHeight = 252;
  for (let index = 0; index < TOTAL_SCENES; index += 1) {
    const cardX = 44 + (index % 4) * 304;
    const cardY = 158 + Math.floor(index / 4) * 262;
    const isCleared = state.clearedScenes.has(index);
    const isLocked = index > state.unlockedThrough && state.clearedScenes.size < TOTAL_SCENES;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    fillRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight - 52, 14, "#0a2624");
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardWidth, cardHeight - 52, 14);
    ctx.clip();
    ctx.drawImage(thumbnails[index], cardX, cardY, cardWidth, cardHeight - 52);
    if (isLocked) {
      ctx.fillStyle = "rgba(20,40,40,0.6)";
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight - 52);
    }
    ctx.restore();
    ctx.strokeStyle = index === state.sceneIndex ? "#ffd76e" : "rgba(255,255,255,0.4)";
    ctx.lineWidth = index === state.sceneIndex ? 5 : 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardWidth, cardHeight - 52, 14);
    ctx.stroke();
    const cardScene = ALL_SCENES[index];
    const status = `${isCleared ? "★ CLEARED" : isLocked ? "🔒 LOCKED" : "▶ READY"} • ${cardScene.difficultyLabel} • ${cardScene.differences.length} changes`;
    drawLabel(ctx, `${index + 1}. ${cardScene.name}`, cardX + cardWidth / 2, cardY + cardHeight - 38, 17, "#ffffff", "center", 900);
    drawLabel(ctx, status, cardX + cardWidth / 2, cardY + cardHeight - 14, 15, isCleared ? "#ffd76e" : isLocked ? "#b8cdc4" : "#7ee2a8", "center", 900);
  }
  drawLabel(ctx, "Press 1-8 to jump to an unlocked scene • P or Esc to return", 640, 716, 22, "#9fd8c9");
}

function drawSceneClearOverlay(ctx, state, scene) {
  drawOverlayPanel(ctx, "★ SCENE CLEARED! ★", [
    `${scene.name} — all ${scene.differences.length} differences found`,
    `Time bonus banked • best streak x${state.bestStreak}`,
    `Score ${state.score} • ${state.clearedScenes.size}/8 scenes cleared`,
    state.sceneIndex < TOTAL_SCENES - 1 ? "Press Enter for the next scene" : "Press Enter to finish",
    "P for the scene map",
  ], "#16a34a");
}

function drawTimeUpOverlay(ctx, state, scene) {
  const remaining = countRemainingDifferences(scene, state.foundIds);
  drawOverlayPanel(ctx, "⏱ TIME UP!", [
    `${scene.name} — ${remaining} difference${remaining === 1 ? "" : "s"} still hiding`,
    `Score ${state.score} • streak best x${state.bestStreak}`,
    "Press R to retry this scene with a fresh clock",
    "P for the scene map",
  ], "#d64541");
}

function drawGameClearOverlay(ctx, state) {
  drawOverlayPanel(ctx, "🏆 LENTERA MASTER! 🏆", [
    "All 8 scenes cleared — 64 differences found",
    `Final score ${state.score} • best streak x${state.bestStreak}`,
    "Free play unlocked: press 1-8 for any scene",
    "P for the scene map • R to replay this scene",
  ], "#b8860b");
}

function drawToastMessage(ctx, message) {
  ctx.font = "800 19px system-ui, sans-serif";
  const toastWidth = Math.min(460, ctx.measureText(message).width + 44);
  fillRoundedRect(ctx, 640 - toastWidth / 2, DOCK_STRIP_TOP + 22, toastWidth, 36, 18, "rgba(20,82,74,0.95)");
  drawLabel(ctx, message, 640, DOCK_STRIP_TOP + 41, 19, "#ffffff", "center", 800);
}
