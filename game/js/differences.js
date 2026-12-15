// differences.js — the 64 fair differences: hit testing, counting, hints.
// Each scene file declares its own differences (6 rising to 10, 64 total)
// this module is the only place that interprets them.

export function listSceneDifferences(scene) {
  return scene.differences;
}

export function countRemainingDifferences(scene, foundIds) {
  return scene.differences.filter((difference) => !foundIds.has(difference.id)).length;
}

export function findDifferenceAtPoint(scene, foundIds, panelX, panelY) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of scene.differences) {
    if (foundIds.has(difference.id)) continue;
    const distance = Math.hypot(panelX - difference.x, panelY - difference.y);
    if (distance <= difference.radius && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}

export function pickHintDifference(scene, foundIds, random = Math.random) {
  const unfound = scene.differences.filter((difference) => !foundIds.has(difference.id));
  if (unfound.length === 0) return null;
  return unfound[Math.floor(random() * unfound.length) % unfound.length];
}

export function describeDifferenceKinds(scene) {
  return scene.differences.map((difference) => difference.kind);
}

export function validateSceneDifferences(scene) {
  const problems = [];
  if (scene.differences.length < 6 || scene.differences.length > 10) {
    problems.push(`${scene.id}: expected 6-10 differences, got ${scene.differences.length}`);
  }
  const seen = new Set();
  for (const difference of scene.differences) {
    if (seen.has(difference.id)) problems.push(`${scene.id}: duplicate ${difference.id}`);
    seen.add(difference.id);
    if (difference.x < 20 || difference.x > 592 || difference.y < 20 || difference.y > 528) {
      problems.push(`${scene.id}: ${difference.id} outside panel`);
    }
  }
  return problems;
}
