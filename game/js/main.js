// main.js — LENTERA boot and game loop: scene flow, marking differences,
// streak scoring, the ticking clock, shot staging for screenshots, and
// the window.__lentera handle used by the maker's own play tests.

import {
  TOTAL_SCENES, WRONG_CLICK_PENALTY_SECONDS,
  createGameState, panelOriginX, PANEL_TOP,
} from "./state.js";
import { ALL_SCENES, getSceneByIndex, renderAllSceneThumbnails, renderScenePanel } from "./scene-registry.js";
import { countRemainingDifferences, findDifferenceAtPoint } from "./differences.js";
import { activateHint, drawHintRings } from "./hint.js";
import { drawTwinMagnifierLenses } from "./magnifier.js";
import { drawGameFrame } from "./hud.js";
import { handleGameKey, registerGameInput } from "./input.js";
import {
  ensureAudioContext, playClockTick, playFindChime, playHintSparkle,
  playSceneClearFanfare, playTimeUpTone, playWrongBuzz,
} from "./audio.js";

const canvas = document.getElementById("lentera-canvas");
const ctx = canvas.getContext("2d");
const state = createGameState();
const thumbnails = renderAllSceneThumbnails();
let panelCanvases = [null, null];
let lastFrameMs = performance.now();

export function currentScene() {
  return getSceneByIndex(state.sceneIndex);
}

export function startScene(index, keepScore = true) {
  state.sceneIndex = Math.min(TOTAL_SCENES - 1, Math.max(0, index));
  state.foundIds = new Set();
  state.foundAtMs = new Map();
  state.wrongMarks = [];
  state.streak = 0;
  state.hintsLeft = currentScene().hintsAllowed;
  state.hintTargetId = null;
  state.mapBanner = "";
  state.hintReadyAtMs = 0;
  state.timeLeftSeconds = currentScene().timeLimitSeconds;
  state.lastTickSecond = -1;
  state.mode = "play";
  if (!keepScore) {
    state.score = 0;
    state.totalFoundEver = 0;
    state.bestStreak = 0;
  }
  panelCanvases = [renderScenePanel(currentScene(), "A"), renderScenePanel(currentScene(), "B")];
}

export function markDifferenceFound(difference, nowMs) {
  state.foundIds.add(difference.id);
  state.foundAtMs.set(difference.id, nowMs);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.totalFoundEver += 1;
  const gained = 100 + state.streak * 20;
  state.score += gained;
  state.message = `Found: ${difference.kind}  +${gained}`;
  state.messageUntilMs = nowMs + 2100;
  playFindChime(state.streak);
  if (countRemainingDifferences(currentScene(), state.foundIds) === 0) {
    clearCurrentScene(nowMs);
  }
}

function clearCurrentScene(nowMs) {
  const timeBonus = Math.ceil(state.timeLeftSeconds) * 5;
  state.score += timeBonus;
  state.clearedScenes.add(state.sceneIndex);
  state.unlockedThrough = Math.max(state.unlockedThrough, Math.min(TOTAL_SCENES - 1, state.sceneIndex + 1));
  state.mode = state.clearedScenes.size >= TOTAL_SCENES ? "gameClear" : "sceneClear";
  state.mapBanner = `★ SCENE CLEARED! ${currentScene().name} • time bonus +${timeBonus} • ${state.totalFoundEver}/64 found`;
  state.message = `Scene cleared! Time bonus +${timeBonus}`;
  state.messageUntilMs = nowMs + 2600;
  playSceneClearFanfare();
}

export function attemptMarkAt(panel, panelX, panelY, nowMs = performance.now()) {
  if (state.mode !== "play") return "ignored";
  const difference = findDifferenceAtPoint(currentScene(), state.foundIds, panelX, panelY);
  if (difference) {
    markDifferenceFound(difference, nowMs);
    return "found";
  }
  state.streak = 0;
  state.timeLeftSeconds = Math.max(0, state.timeLeftSeconds - WRONG_CLICK_PENALTY_SECONDS);
  state.wrongMarks.push({ panel, x: panelX, y: panelY, atMs: nowMs });
  state.shakeUntilMs = nowMs + 320;
  state.message = `Not there — minus ${WRONG_CLICK_PENALTY_SECONDS} seconds`;
  state.messageUntilMs = nowMs + 1600;
  playWrongBuzz();
  return "wrong";
}

export function useHintNow(nowMs = performance.now(), forcedDifferenceId = null) {
  const target = activateHint(state, currentScene(), nowMs, forcedDifferenceId);
  if (target) {
    state.message = "Hint: follow the golden ring";
    state.messageUntilMs = nowMs + 1800;
    playHintSparkle();
  } else if (state.mode === "play") {
    state.message = state.hintsLeft <= 0 ? "No hints left in this scene" : "Hint recharging…";
    state.messageUntilMs = nowMs + 1400;
  }
  return target;
}

export function toggleMagnifier() {
  state.magnifierOn = !state.magnifierOn;
  return state.magnifierOn;
}

export function jumpToScene(index) {
  const freePlay = state.clearedScenes.size >= TOTAL_SCENES;
  if (!freePlay && index > state.unlockedThrough) {
    state.message = `Scene ${index + 1} is locked — clear scene ${state.unlockedThrough + 1} first`;
    state.messageUntilMs = performance.now() + 1800;
    return false;
  }
  startScene(index);
  return true;
}

const actions = {
  onAnyInput: () => ensureAudioContext(),
  onMarkDifference: (panel, x, y) => attemptMarkAt(panel, x, y),
  onCanvasTap: () => {
    if (state.mode === "sceneClear") advanceAfterClear();
    else if (state.mode === "timeUp") startScene(state.sceneIndex);
  },
  onConfirmKey: () => {
    if (state.mode === "play") attemptMarkAt(0, state.aim.x, state.aim.y);
    else if (state.mode === "sceneClear") advanceAfterClear();
    else if (state.mode === "timeUp") startScene(state.sceneIndex);
    else if (state.mode === "map") state.mode = "play";
  },
  onHintKey: () => useHintNow(),
  onMagnifierKey: () => toggleMagnifier(),
  onMapKey: () => {
    state.mode = state.mode === "map" ? "play" : "map";
  },
  onRestartKey: () => startScene(state.sceneIndex),
  onSceneJumpKey: (index) => jumpToScene(index),
};

function advanceAfterClear() {
  if (state.sceneIndex < TOTAL_SCENES - 1) startScene(state.sceneIndex + 1);
  else state.mode = "map";
}

function updateClock(nowMs, deltaSeconds) {
  if (state.mode !== "play" || state.freezeTimer) return;
  state.timeLeftSeconds -= deltaSeconds;
  const wholeSecond = Math.ceil(state.timeLeftSeconds);
  if (wholeSecond <= 10 && wholeSecond > 0 && wholeSecond !== state.lastTickSecond) {
    state.lastTickSecond = wholeSecond;
    playClockTick();
  }
  if (state.timeLeftSeconds <= 0) {
    state.timeLeftSeconds = 0;
    state.mode = "timeUp";
    playTimeUpTone();
  }
}

function drawFrame(nowMs) {
  const deltaSeconds = Math.min(0.1, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  updateClock(nowMs, deltaSeconds);
  drawGameFrame(ctx, state, currentScene(), panelCanvases, thumbnails, nowMs);
  drawHintRings(ctx, state, currentScene(), nowMs);
  drawTwinMagnifierLenses(ctx, state, panelCanvases);
  requestAnimationFrame(drawFrame);
}

// Screenshot staging (?shot=1..4): real game states, frozen clock, so the
// maker's screenshots show mid-hunt play exactly as a player sees it.
export function stageScreenshotShot(shotNumber) {
  const nowMs = performance.now();
  state.freezeTimer = true;
  if (shotNumber === 1) {
    startScene(0);
    state.score = 420; // streak gains 120+140+160
    state.totalFoundEver = 3;
    state.streak = 3;
    state.bestStreak = 3;
    state.timeLeftSeconds = 96;
    state.hintsLeft = 2;
    for (const difference of currentScene().differences.slice(0, 3)) {
      state.foundIds.add(difference.id);
      state.foundAtMs.set(difference.id, nowMs - 5000);
    }
    state.magnifierOn = true;
    state.pointer = { x: panelOriginX(0) + 372, y: PANEL_TOP + 336, panel: 0, inside: true }; // on the mango pile
    state.message = "Found: sign text changes  +160";
    state.messageUntilMs = nowMs + 60000;
  } else if (shotNumber === 2) {
    startScene(2);
    state.score = 3390; // scenes 1-2 cleared with bonuses + 4 finds here
    state.totalFoundEver = 17; // 6 + 7 cleared + 4 found in scene 3
    state.streak = 4;
    state.bestStreak = 7;
    state.timeLeftSeconds = 74;
    state.hintsLeft = 1;
    state.unlockedThrough = 2;
    state.clearedScenes = new Set([0, 1]);
    for (const difference of currentScene().differences.slice(0, 4)) {
      state.foundIds.add(difference.id);
      state.foundAtMs.set(difference.id, nowMs - 5000);
    }
  } else if (shotNumber === 3) {
    startScene(3);
    state.score = 4420; // scene 3 cleared: +720 finds +310 time bonus
    state.totalFoundEver = 20; // 6 + 7 + 7 cleared
    state.unlockedThrough = 3;
    state.clearedScenes = new Set([0, 1, 2]);
    state.mapBanner = "★ SCENE CLEARED! Glass Greenhouse • time bonus +310 • 20/64 found";
    state.mode = "map";
  } else if (shotNumber === 4) {
    startScene(6);
    state.score = 10465; // scenes 1-6 cleared with bonuses + 5 finds here
    state.totalFoundEver = 50; // 6+7+7+8+8+9 cleared + 5 found in scene 7
    state.streak = 2;
    state.bestStreak = 9;
    state.timeLeftSeconds = 38;
    state.hintsLeft = 1; // HARD scene allows 2 hints, one just used
    state.unlockedThrough = 6;
    state.clearedScenes = new Set([0, 1, 2, 3, 4, 5]);
    for (const difference of currentScene().differences.slice(0, 5)) {
      state.foundIds.add(difference.id);
      state.foundAtMs.set(difference.id, nowMs - 5000);
    }
    const hintTarget = currentScene().differences[6];
    state.hintTargetId = hintTarget.id;
    state.hintShownUntilMs = nowMs + 60000;
    state.message = "Hint: follow the golden ring";
    state.messageUntilMs = nowMs + 60000;
  }
}

function bootLenteraGame() {
  startScene(0, false);
  registerGameInput(canvas, state, actions);
  const shotParam = new URLSearchParams(window.location.search).get("shot");
  if (shotParam) stageScreenshotShot(Number(shotParam));
  window.__lentera = {
    state,
    scenes: ALL_SCENES,
    currentScene,
    startScene,
    attemptMarkAt,
    useHintNow,
    toggleMagnifier,
    jumpToScene,
    handleGameKey: (key) => handleGameKey(state, actions, key),
    stageScreenshotShot,
  };
  requestAnimationFrame(drawFrame);
}

bootLenteraGame();
