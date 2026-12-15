// hint.js — limited hints with cooldown: a shrinking ring over one
// unfound difference, mirrored on both panels so it teaches, not solves.

import { HINT_COOLDOWN_SECONDS } from "./state.js";
import { pickHintDifference } from "./differences.js";
import { panelOriginX, PANEL_HEIGHT, PANEL_TOP, PANEL_WIDTH } from "./state.js";

export function canUseHintNow(state, nowMs) {
  return state.hintsLeft > 0 && nowMs >= state.hintReadyAtMs && state.mode === "play";
}

export function activateHint(state, scene, nowMs, forcedDifferenceId = null) {
  if (!canUseHintNow(state, nowMs)) return null;
  const target = forcedDifferenceId
    ? scene.differences.find((difference) => difference.id === forcedDifferenceId)
    : pickHintDifference(scene, state.foundIds);
  if (!target || state.foundIds.has(target.id)) return null;
  state.hintsLeft -= 1;
  state.hintTargetId = target.id;
  state.hintShownUntilMs = nowMs + 2600;
  state.hintReadyAtMs = nowMs + HINT_COOLDOWN_SECONDS * 1000;
  state.score = Math.max(0, state.score - 150);
  return target;
}

export function drawHintRings(ctx, state, scene, nowMs) {
  if (!state.hintTargetId || nowMs > state.hintShownUntilMs) return;
  const target = scene.differences.find((difference) => difference.id === state.hintTargetId);
  if (!target) return;
  const progress = Math.min(1, Math.max(0, 1 - (state.hintShownUntilMs - nowMs) / 2600));
  // Clamp so the whole ring (plus its outer stroke) stays inside the
  // panel, even for differences near an edge — never clipped by the frame.
  const edgeMargin = Math.min(target.x, PANEL_WIDTH - target.x, target.y, PANEL_HEIGHT - target.y);
  const ringRadius = Math.max(30, Math.min(68 - progress * 20 + Math.sin(nowMs / 130) * 3, edgeMargin - 12));
  for (const panelIndex of [0, 1]) {
    const centerX = panelOriginX(panelIndex) + target.x;
    const centerY = PANEL_TOP + target.y;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panelOriginX(panelIndex), PANEL_TOP, PANEL_WIDTH, PANEL_HEIGHT, 12);
    ctx.clip();
    ctx.strokeStyle = "#ffcf3f";
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 10]);
    ctx.lineDashOffset = -nowMs / 28;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(146,64,14,0.85)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
