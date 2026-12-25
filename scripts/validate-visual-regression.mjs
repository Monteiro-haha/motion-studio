import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const parseArgs = (argv) => {
  const args = { composition: "", outDir: "out/storyboard" };
  for (const token of argv) {
    if (!token.startsWith("--") && !args.composition) {
      args.composition = token;
      continue;
    }
    const [rawKey, rawValue] = token.replace(/^--/, "").split("=");
    if (rawKey && rawValue !== undefined) args[rawKey] = rawValue;
  }
  return args;
};

/**
 * Gera stills de storyboard (1 quadro-chave por cena) para aprovação rápida no celular.
 * Uso: node scripts/validate-visual-regression.mjs <compositionId> --frames=60,210,370,490 [--outDir=out/storyboard] [--props='...']
 */
const main = () => {
  const args = parseArgs(process.argv.slice(2));
  if (!args.composition || !args.frames) {
    console.error("Uso: node scripts/validate-visual-regression.mjs <compositionId> --frames=60,210,370,490 [--outDir=out/storyboard] [--props='{...}']");
    process.exit(1);
  }

  const outDir = path.resolve(args.outDir);
  fs.mkdirSync(outDir, { recursive: true });
  const frames = args.frames
    .split(",")
    .map((f) => Number.parseInt(f.trim(), 10))
    .filter((n) => Number.isFinite(n) && n >= 0);

  if (frames.length === 0) {
    console.error("Nenhum frame válido informado em --frames.");
    process.exit(1);
  }

  const generated = [];
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    const filename = `${args.composition.toLowerCase()}-f${String(frame).padStart(4, "0")}.png`;
    const targetPath = path.join(outDir, filename);
    const cmdArgs = [
      "remotion",
      "still",
      "src/index.ts",
      args.composition,
      targetPath,
      `--frame=${frame}`,
      "--scale=0.5",
    ];
    if (args.props) cmdArgs.push(`--props=${args.props}`);
    console.log(`Extraindo still #${i + 1} (frame ${frame}) -> ${filename}`);
    execFileSync("npx", cmdArgs, { stdio: "inherit" });

    const size = fs.statSync(targetPath).size;
    if (size <= 0) {
      throw new Error(`Still vazio gerado: ${targetPath}`);
    }
    generated.push({ frame, filename, size });
  }

  const manifestPath = path.join(outDir, "storyboard-manifest.json");
  fs.writeFileSync(
    manifestPath,
    JSON.stringify({ composition: args.composition, stills: generated }, null, 2),
    "utf8",
  );
  console.log(`\nStoryboard gerado com ${generated.length} stills em ${outDir}`);
};

main();
