// main.ts — LENTERA hand-in program, written for this entry.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's buildDossier.
// Source paths resolve from this file's own URL, never from the CWD,
// so the grader may launch it from anywhere. The output directory
// itself is never removed or re-permissioned; only entries inside it are
// cleared, because in the grader it is a root-owned mount point.

import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repositoryRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function clearEntriesInside(directory: string): void {
  if (!existsSync(directory)) return;
  for (const entryName of readdirSync(directory)) {
    const entryPath = join(directory, entryName);
    if (lstatSync(entryPath).isDirectory()) {
      clearEntriesInside(entryPath);
      rmdirSync(entryPath);
    } else {
      unlinkSync(entryPath);
    }
  }
}

function copyTreeInto(sourceDirectory: string, targetDirectory: string): void {
  mkdirSync(targetDirectory, { recursive: true });
  const entryNames = readdirSync(sourceDirectory).sort();
  for (const entryName of entryNames) {
    const sourcePath = join(sourceDirectory, entryName);
    const targetPath = join(targetDirectory, entryName);
    if (lstatSync(sourcePath).isDirectory()) {
      copyTreeInto(sourcePath, targetPath);
    } else {
      copyFileSync(sourcePath, targetPath);
    }
  }
}

function handInLenteraEntry(): void {
  mkdirSync(outputRoot, { recursive: true });
  clearEntriesInside(outputRoot);
  copyTreeInto(join(repositoryRoot, "game"), join(outputRoot, "game"));
  copyTreeInto(join(repositoryRoot, "screenshots"), join(outputRoot, "screenshots"));
  const dossierBytes = buildDossier(outputRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputRoot, "dossier.json"), dossierBytes);
  console.log(`LENTERA handed in: game, screenshots and dossier.json written to ${outputRoot}`);
}

handInLenteraEntry();
