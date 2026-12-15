// magnifier.js — twin brass zoom-dock insets: the lenses sit in the dock
// strip BELOW the panels (never over the artwork being compared), each
// showing the same relative spot at 1.9x, with a dashed leader line and
// target ring marking the zoomed point inside each panel.

import { DOCK_STRIP_TOP, PANEL_HEIGHT, PANEL_TOP, PANEL_WIDTH, panelOriginX } from "./state.js";

export const MAGNIFIER_RADIUS = 35;
export const MAGNIFIER_ZOOM = 1.9;
const DOCK_CENTER_Y = DOCK_STRIP_TOP + 40;

export function drawTwinMagnifierLenses(ctx, state, panelCanvases) {
  if (!state.magnifierOn || !state.pointer.inside) return;
  const relativeX = state.pointer.x - panelOriginX(state.pointer.panel);
  const relativeY = state.pointer.y - PANEL_TOP;
  for (const panelIndex of [0, 1]) {
    drawOneDockLens(ctx, panelCanvases[panelIndex], panelOriginX(panelIndex), relativeX, relativeY);
  }
}

function drawOneDockLens(ctx, panelCanvas, panelX, relativeX, relativeY) {
  const targetX = panelX + relativeX;
  const targetY = PANEL_TOP + relativeY;
  const lensX = panelX + clamp(relativeX, 64, PANEL_WIDTH - 112);
  const lensY = DOCK_CENTER_Y;
  // Leader line from the dock lens up to the zoomed point.
  ctx.save();
  ctx.strokeStyle = "rgba(90,58,8,0.55)";
  ctx.lineWidth = 5;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(lensX, lensY - MAGNIFIER_RADIUS - 4);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(lensX, lensY - MAGNIFIER_RADIUS - 4);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();
  ctx.setLineDash([]);
  // Target ring on the zoomed spot itself (thin, art stays visible).
  ctx.strokeStyle = "#8a5a1d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(targetX, targetY, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffd76e";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(targetX, targetY, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffd76e";
  ctx.beginPath();
  ctx.arc(targetX, targetY, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The inset lens itself, docked below the panel frame.
  const sourceSize = (MAGNIFIER_RADIUS * 2) / MAGNIFIER_ZOOM;
  const sourceX = clamp(relativeX - sourceSize / 2, 0, PANEL_WIDTH - sourceSize);
  const sourceY = clamp(relativeY - sourceSize / 2, 0, PANEL_HEIGHT - sourceSize);
  ctx.save();
  ctx.shadowColor = "rgba(60,40,10,0.45)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.arc(lensX, lensY, MAGNIFIER_RADIUS + 5, 0, Math.PI * 2);
  ctx.fillStyle = "#8a5a1d";
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(lensX, lensY, MAGNIFIER_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    panelCanvas,
    sourceX, sourceY, sourceSize, sourceSize,
    lensX - MAGNIFIER_RADIUS, lensY - MAGNIFIER_RADIUS,
    MAGNIFIER_RADIUS * 2, MAGNIFIER_RADIUS * 2,
  );
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lensX, lensY, MAGNIFIER_RADIUS + 5, 0, Math.PI * 2);
  ctx.stroke();
  // Handle stub pointing down-right, inside the dock strip.
  ctx.strokeStyle = "#6d4510";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lensX + MAGNIFIER_RADIUS * 0.72, lensY + MAGNIFIER_RADIUS * 0.72);
  ctx.lineTo(lensX + MAGNIFIER_RADIUS * 1.05, lensY + MAGNIFIER_RADIUS * 1.05);
  ctx.stroke();
  // 1.9x tag overlapping the lens ring's lower-left, clear of the toast.
  ctx.fillStyle = "rgba(10,38,36,0.9)";
  ctx.beginPath();
  ctx.roundRect(lensX - MAGNIFIER_RADIUS - 20, lensY + 16, 54, 26, 13);
  ctx.fill();
  ctx.fillStyle = "#ffd76e";
  ctx.font = "900 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("1.9x", lensX - MAGNIFIER_RADIUS + 7, lensY + 30);
  ctx.restore();
}

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
