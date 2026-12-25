import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const parseArgs = (argv) => {
  const args = { file: "" };
  for (const token of argv) {
    if (!token.startsWith("--") && !args.file) {
      args.file = token;
      continue;
    }
    const [rawKey, rawValue] = token.replace(/^--/, "").split("=");
    if (rawKey && rawValue !== undefined) args[rawKey] = rawValue;
  }
  return args;
};

/**
 * Verifica orçamento de renderização e delega integridade de MP4 para validate-video.mjs.
 * Uso: node scripts/check-render-budget.mjs <arquivo.mp4> --width=... --height=... --fps=30 [--render-sec=28] [--max-render-sec=180] [--max-size-mb=20]
 */
const main = () => {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error("Uso: node scripts/check-render-budget.mjs <arquivo.mp4> --width=... --height=... --fps=30");
    process.exit(1);
  }

  const filePath = path.resolve(args.file);
  const validateArgs = [path.resolve("scripts/validate-video.mjs"), filePath];
  for (const key of ["width", "height", "fps", "frames", "duration"]) {
    if (args[key] !== undefined) validateArgs.push(`--${key}=${args[key]}`);
  }

  execFileSync(process.execPath, validateArgs, { stdio: "inherit" });

  const sizeBytes = fs.statSync(filePath).size;
  const sizeMb = sizeBytes / (1024 * 1024);
  const maxSizeMb = args["max-size-mb"] ? Number(args["max-size-mb"]) : 25;
  const renderSec = args["render-sec"] ? Number(args["render-sec"]) : undefined;
  const maxRenderSec = args["max-render-sec"] ? Number(args["max-render-sec"]) : 300;

  let failed = false;
  console.log("\n--- Orçamento de Renderização ---");

  if (sizeMb <= maxSizeMb) {
    console.log(`[PASS] Tamanho: ${sizeMb.toFixed(2)} MB (limite ${maxSizeMb.toFixed(2)} MB)`);
  } else {
    console.log(`[FAIL] Tamanho: ${sizeMb.toFixed(2)} MB excede limite de ${maxSizeMb.toFixed(2)} MB`);
    failed = true;
  }

  if (renderSec !== undefined && Number.isFinite(renderSec)) {
    if (renderSec <= maxRenderSec) {
      console.log(`[PASS] Tempo de render: ${renderSec.toFixed(1)}s (limite ${maxRenderSec.toFixed(1)}s)`);
    } else {
      console.log(`[FAIL] Tempo de render: ${renderSec.toFixed(1)}s excede limite de ${maxRenderSec.toFixed(1)}s`);
      failed = true;
    }
  }

  if (failed) process.exit(1);
};

main();
