// capture-and-test.mjs — maker's tool (outside game/): drives headless
// Chromium over CDP to screenshot the four staged shots and to play-test
// marking, wrong clicks, hint, magnifier and keyboard with assertions.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const chromePath = `${process.env.HOME}/.cache/ms-playwright/chromium-1187/chrome-linux/chrome`;
const debugPort = 9333;
const mimeTypes = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const staticServer = createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  const filePath = join(repoRoot, "game", requestPath === "/" ? "index.html" : requestPath);
  try {
    const body = readFileSync(filePath);
    response.writeHead(200, { "content-type": mimeTypes[filePath.slice(filePath.lastIndexOf("."))] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end("not found");
  }
});
await new Promise((resolve) => staticServer.listen(0, "127.0.0.1", resolve));
const gameUrl = `http://127.0.0.1:${staticServer.address().port}/index.html`;

const chrome = spawn(chromePath, [
  "--headless=new", "--disable-gpu", "--no-sandbox",
  `--remote-debugging-port=${debugPort}`,
  "--window-size=1280,860", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectToPage() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
      const page = targets.find((target) => target.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* chrome not up yet */ }
    await sleep(200);
  }
  throw new Error("chromium debugging endpoint never came up");
}

const socket = new WebSocket(await connectToPage());
await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
let nextId = 1;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
});
function send(method, params = {}) {
  const id = nextId++;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}
async function evaluate(expression) {
  const reply = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (reply.result?.exceptionDetails) {
    throw new Error(`page error: ${JSON.stringify(reply.result.exceptionDetails).slice(0, 600)}`);
  }
  return reply.result?.result?.value;
}
async function navigateAndWait(url) {
  await send("Page.navigate", { url });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await evaluate("Boolean(window.__lentera)")) return;
    await sleep(200);
  }
  throw new Error(`game never booted at ${url}`);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1300, height: 880, deviceScaleFactor: 1, mobile: false });

// --- Play tests with assertions -------------------------------------------
await navigateAndWait(gameUrl);
const testReport = await evaluate(`(() => {
  const L = window.__lentera;
  const results = [];
  const check = (name, condition) => results.push({ name, pass: Boolean(condition) });
  check("8 scenes registered", L.scenes.length === 8);
  check("64 differences total", L.scenes.reduce((sum, s) => sum + s.differences.length, 0) === 64);
  check("difference ramp 6,7,7,8,8,9,9,10", JSON.stringify(L.scenes.map((s) => s.differences.length)) === "[6,7,7,8,8,9,9,10]");
  check("timer ramp 150 down to 105", JSON.stringify(L.scenes.map((s) => s.timeLimitSeconds)) === "[150,145,140,135,128,120,112,105]");
  check("hint ramp 3 down to 2 late", JSON.stringify(L.scenes.map((s) => s.hintsAllowed)) === "[3,3,3,3,3,2,2,2]");
  check("difficulty labels EASY to EXPERT", JSON.stringify(L.scenes.map((s) => s.difficultyLabel)) === '["EASY","EASY","MEDIUM","MEDIUM","MEDIUM","HARD","HARD","EXPERT"]');
  const first = L.currentScene().differences[0];
  check("clicking a difference on panel B finds it", L.attemptMarkAt(1, first.x, first.y) === "found");
  check("found counter moves", L.state.foundIds.size === 1 && L.state.totalFoundEver === 1);
  check("streak starts", L.state.streak === 1);
  const timeBefore = L.state.timeLeftSeconds;
  check("wrong click is wrong", L.attemptMarkAt(0, 306, 60) === "wrong");
  check("wrong click costs 5 seconds and streak", L.state.timeLeftSeconds <= timeBefore - 5 && L.state.streak === 0);
  const hintsBefore = L.state.hintsLeft;
  const hint = L.useHintNow();
  check("hint targets an unfound difference", hint && !L.state.foundIds.has(hint.id));
  check("hint consumes one hint", L.state.hintsLeft === hintsBefore - 1);
  check("hint cooldown blocks instant reuse", L.useHintNow() === null);
  check("magnifier toggles on", L.toggleMagnifier() === true);
  check("magnifier toggles off", L.toggleMagnifier() === false);
  L.handleGameKey("m");
  check("keyboard M enables magnifier", L.state.magnifierOn === true);
  const aimBefore = { ...L.state.aim };
  L.handleGameKey("ArrowRight");
  L.handleGameKey("ArrowDown");
  check("arrow keys move the aim", L.state.aim.x > aimBefore.x && L.state.aim.y > aimBefore.y);
  const second = L.currentScene().differences[1];
  L.state.aim.x = second.x;
  L.state.aim.y = second.y;
  L.handleGameKey("Enter");
  check("Enter marks the aimed difference", L.state.foundIds.has(second.id));
  check("locked scene jump refused", L.jumpToScene(5) === false);
  L.handleGameKey("p");
  check("P opens the scene map", L.state.mode === "map");
  L.handleGameKey("p");
  check("P returns to play", L.state.mode === "play");
  L.handleGameKey("r");
  check("R restarts the scene", L.state.foundIds.size === 0 && L.state.mode === "play");
  for (const difference of [...L.currentScene().differences]) {
    L.attemptMarkAt(0, difference.x, difference.y);
  }
  check("finding all 6 clears scene 1", L.state.mode === "sceneClear" && L.state.clearedScenes.has(0));
  check("clear sets the map victory banner", L.state.mapBanner.includes("SCENE CLEARED") && L.state.mapBanner.includes("/64 found"));
  L.handleGameKey("Enter");
  check("Enter advances to scene 2", L.state.sceneIndex === 1 && L.state.mode === "play");
  return results;
})()`);
let failures = 0;
for (const result of testReport) {
  console.log(`${result.pass ? "PASS" : "FAIL"}  ${result.name}`);
  if (!result.pass) failures += 1;
}

// --- Screenshots ------------------------------------------------------------
mkdirSync(join(repoRoot, "screenshots"), { recursive: true });
const shotFiles = ["01-cover-market.png", "02-greenhouse.png", "03-scene-map.png", "04-reef-hint.png"];
for (let shot = 1; shot <= 4; shot += 1) {
  await navigateAndWait(`${gameUrl}?shot=${shot}`);
  await sleep(700);
  const rect = await evaluate(`(() => { const r = document.getElementById("lentera-canvas").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`);
  const reply = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: rect.x, y: rect.y, width: 1280, height: 800, scale: 1 },
  });
  const png = Buffer.from(reply.result.data, "base64");
  writeFileSync(join(repoRoot, "screenshots", shotFiles[shot - 1]), png);
  console.log(`shot ${shot}: ${shotFiles[shot - 1]} ${png.length} bytes`);
}

socket.close();
chrome.kill();
staticServer.close();
if (failures > 0) {
  console.error(`${failures} play-test assertion(s) failed`);
  process.exit(1);
}
console.log("all play tests passed");
