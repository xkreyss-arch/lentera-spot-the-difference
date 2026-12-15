// state.js — game geometry constants and the mutable game state factory.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const PANEL_WIDTH = 612;
export const PANEL_HEIGHT = 548;
export const PANEL_TOP = 92;
export const PANEL_LEFT_X = 16;
export const PANEL_RIGHT_X = 652;
// Frame layout: HUD 0-88, panels 92-640, zoom-dock/toast strip 640-720
// (magnifier insets + toast live there, never over the compare area),
// scene strip 720-800.
export const DOCK_STRIP_TOP = PANEL_TOP + PANEL_HEIGHT;
export const BOTTOM_STRIP_TOP = 720;
export const MAX_HINTS_PER_SCENE = 3; // late scenes allow only 2 (see scene files)
export const HINT_COOLDOWN_SECONDS = 8;
export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const TOTAL_SCENES = 8;
// Difficulty ramp: differences per scene rise 6,7,7,8,8,9,9,10 = 64 total.
export const TOTAL_DIFFERENCES = 64;

export function createGameState() {
  return {
    mode: "play", // play | map | sceneClear | timeUp | gameClear
    sceneIndex: 0,
    foundIds: new Set(),
    foundAtMs: new Map(),
    wrongMarks: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: MAX_HINTS_PER_SCENE,
    hintReadyAtMs: 0,
    hintTargetId: null,
    hintShownUntilMs: 0,
    timeLeftSeconds: 150,
    magnifierOn: false,
    pointer: { x: 320, y: 360, panel: 0, inside: false },
    aim: { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2 },
    aimVisible: false,
    unlockedThrough: 0,
    clearedScenes: new Set(),
    totalFoundEver: 0,
    shakeUntilMs: 0,
    lastTickSecond: -1,
    freezeTimer: false,
    message: "",
    messageUntilMs: 0,
    mapBanner: "",
  };
}

export function panelOriginX(panelIndex) {
  return panelIndex === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
}

export function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
