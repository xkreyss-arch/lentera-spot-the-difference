// scene-registry.js — the eight scenes in play order, easiest first.
// Difficulty rises: later scenes get less time and subtler differences.

import { marketScene } from "./scenes-market.js";
import { workshopScene } from "./scenes-workshop.js";
import { greenhouseScene } from "./scenes-greenhouse.js";
import { harborScene } from "./scenes-harbor.js";
import { bakeryScene } from "./scenes-bakery.js";
import { clockSquareScene } from "./scenes-clock-square.js";
import { reefScene } from "./scenes-reef.js";
import { campScene } from "./scenes-camp.js";

export const ALL_SCENES = [
  marketScene,
  workshopScene,
  greenhouseScene,
  harborScene,
  bakeryScene,
  clockSquareScene,
  reefScene,
  campScene,
];

export function getSceneByIndex(index) {
  return ALL_SCENES[Math.min(ALL_SCENES.length - 1, Math.max(0, index))];
}

export function renderScenePanel(scene, variant) {
  const panel = document.createElement("canvas");
  panel.width = 612;
  panel.height = 548;
  const panelContext = panel.getContext("2d");
  scene.draw(panelContext, variant);
  return panel;
}

export function renderAllSceneThumbnails() {
  return ALL_SCENES.map((scene) => renderScenePanel(scene, "A"));
}
