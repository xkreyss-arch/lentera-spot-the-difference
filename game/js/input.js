// input.js — mouse and keyboard: click either panel to mark, arrows move
// the twin aim, Enter marks, H hint, M magnifier, P map, R restart, 1-8 jump.

import { CANVAS_HEIGHT, CANVAS_WIDTH, PANEL_HEIGHT, PANEL_TOP, PANEL_WIDTH, panelOriginX } from "./state.js";

export function canvasPointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function panelAtCanvasPoint(point) {
  for (const panelIndex of [0, 1]) {
    const relativeX = point.x - panelOriginX(panelIndex);
    const relativeY = point.y - PANEL_TOP;
    if (relativeX >= 0 && relativeX <= PANEL_WIDTH && relativeY >= 0 && relativeY <= PANEL_HEIGHT) {
      return { panel: panelIndex, x: relativeX, y: relativeY };
    }
  }
  return null;
}

export function registerGameInput(canvas, state, actions) {
  canvas.addEventListener("pointermove", (event) => {
    const point = canvasPointFromEvent(canvas, event);
    const hit = panelAtCanvasPoint(point);
    state.pointer.x = point.x;
    state.pointer.y = point.y;
    state.pointer.inside = Boolean(hit);
    if (hit) {
      state.pointer.panel = hit.panel;
      state.aim.x = hit.x;
      state.aim.y = hit.y;
    }
  });
  canvas.addEventListener("pointerleave", () => {
    state.pointer.inside = false;
  });
  canvas.addEventListener("pointerdown", (event) => {
    const point = canvasPointFromEvent(canvas, event);
    const hit = panelAtCanvasPoint(point);
    actions.onAnyInput();
    if (hit) actions.onMarkDifference(hit.panel, hit.x, hit.y);
    else actions.onCanvasTap(point.x, point.y);
  });
  window.addEventListener("keydown", (event) => {
    if (handleGameKey(state, actions, event.key)) event.preventDefault();
  });
}

export function handleGameKey(state, actions, key) {
  actions.onAnyInput();
  const aimStep = 18;
  switch (key) {
    case "ArrowLeft":
      state.aim.x = Math.max(8, state.aim.x - aimStep);
      state.aimVisible = true;
      return true;
    case "ArrowRight":
      state.aim.x = Math.min(PANEL_WIDTH - 8, state.aim.x + aimStep);
      state.aimVisible = true;
      return true;
    case "ArrowUp":
      state.aim.y = Math.max(8, state.aim.y - aimStep);
      state.aimVisible = true;
      return true;
    case "ArrowDown":
      state.aim.y = Math.min(PANEL_HEIGHT - 8, state.aim.y + aimStep);
      state.aimVisible = true;
      return true;
    case "Enter":
    case " ":
      actions.onConfirmKey();
      return true;
    case "h":
    case "H":
      actions.onHintKey();
      return true;
    case "m":
    case "M":
      actions.onMagnifierKey();
      return true;
    case "p":
    case "P":
    case "Escape":
      actions.onMapKey();
      return true;
    case "r":
    case "R":
      actions.onRestartKey();
      return true;
    default:
      if (/^[1-8]$/.test(key)) {
        actions.onSceneJumpKey(Number(key) - 1);
        return true;
      }
      return false;
  }
}
