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
    if (rawKey && rawValue !== undefined) {
      args[rawKey] = rawValue;
    }
  }
  return args;
};

const resolveFfprobe = () => {
  const localLinux = path.resolve(
    "node_modules/@remotion/compositor-linux-x64-gnu/ffprobe",
  );
  if (fs.existsSync(localLinux)) {
    return localLinux;
  }
  return "ffprobe";
};

const inspectMp4Atoms = (filePath) => {
  const fd = fs.openSync(filePath, "r");
  const stats = fs.fstatSync(fd);
  const fileSize = stats.size;
  const header = Buffer.alloc(16);
  const atoms = [];
  let offset = 0;

  try {
    while (offset + 8 <= fileSize) {
      const readBytes = fs.readSync(fd, header, 0, Math.min(16, fileSize - offset), offset);
      if (readBytes < 8) break;

      let boxSize = header.readUInt32BE(0);
      const boxType = header.toString("ascii", 4, 8);

      if (boxSize === 1) {
        if (readBytes < 16) break;
        boxSize = Number(header.readBigUInt64BE(8));
      } else if (boxSize === 0) {
        boxSize = fileSize - offset;
      }

      atoms.push({ type: boxType, offset, size: boxSize });
      if (boxSize < 8) break;
      offset += boxSize;
    }
  } finally {
    fs.closeSync(fd);
  }

  const moovIndex = atoms.findIndex((a) => a.type === "moov");
  const mdatIndex = atoms.findIndex((a) => a.type === "mdat");
  return {
    atoms,
    hasMoov: moovIndex !== -1,
    hasMdat: mdatIndex !== -1,
    faststart: moovIndex !== -1 && mdatIndex !== -1 && moovIndex < mdatIndex,
  };
};

const parseFrameRate = (value) => {
  if (!value) return NaN;
  const [numStr, denStr] = value.split("/");
  const num = Number(numStr);
  const den = denStr === undefined ? 1 : Number(denStr);
  if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return NaN;
  return num / den;
};

const main = () => {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error(
      "Uso: node scripts/validate-video.mjs <arquivo.mp4> [--width=1920] [--height=1080] [--fps=30] [--frames=540] [--duration=18]",
    );
    process.exit(1);
  }

  const filePath = path.resolve(args.file);
  const checks = [];
  const addCheck = (label, ok, detail) => {
    checks.push({ label, ok, detail });
    console.log(`${ok ? "[PASS]" : "[FAIL]"} ${label}: ${detail}`);
  };

  if (!fs.existsSync(filePath)) {
    addCheck("Arquivo existe", false, `Não encontrado em ${filePath}`);
    process.exit(1);
  }

  const stat = fs.statSync(filePath);
  addCheck("Arquivo não vazio", stat.size > 0, `${stat.size} bytes`);

  const ffprobe = resolveFfprobe();
  let probeData;
  try {
    const raw = execFileSync(
      ffprobe,
      [
        "-v",
        "error",
        "-count_packets",
        "-count_frames",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=codec_name,profile,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames,nb_read_frames,nb_read_packets,duration",
        "-show_entries",
        "format=format_name,duration,size,bit_rate",
        "-of",
        "json",
        filePath,
      ],
      { encoding: "utf8" },
    );
    probeData = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    addCheck("Execução do ffprobe", false, message);
    process.exit(1);
  }

  const stream = probeData.streams?.[0];
  const format = probeData.format ?? {};
  if (!stream) {
    addCheck("Stream de vídeo", false, "Nenhum stream de vídeo encontrado no MP4");
    process.exit(1);
  }

  const expectedWidth = args.width ? Number(args.width) : undefined;
  const expectedHeight = args.height ? Number(args.height) : undefined;
  const expectedFps = args.fps ? Number(args.fps) : 30;
  const expectedFrames = args.frames ? Number(args.frames) : undefined;
  const expectedDuration = args.duration ? Number(args.duration) : undefined;

  if (expectedWidth !== undefined && expectedHeight !== undefined) {
    addCheck(
      "Resolução",
      stream.width === expectedWidth && stream.height === expectedHeight,
      `${stream.width}x${stream.height} (esperado ${expectedWidth}x${expectedHeight})`,
    );
  } else {
    addCheck("Resolução", stream.width > 0 && stream.height > 0, `${stream.width}x${stream.height}`);
  }

  const fps = parseFrameRate(stream.r_frame_rate);
  addCheck(
    "Frame rate",
    Math.abs(fps - expectedFps) < 0.01,
    `${stream.r_frame_rate} (${fps.toFixed(2)} fps, esperado ${expectedFps})`,
  );

  addCheck(
    "Codec",
    stream.codec_name === "h264",
    `${stream.codec_name} (profile ${stream.profile ?? "n/a"}, esperado h264)`,
  );

  addCheck(
    "Pixel format",
    stream.pix_fmt === "yuv420p",
    `${stream.pix_fmt} (esperado yuv420p)`,
  );

  const atomInfo = inspectMp4Atoms(filePath);
  addCheck(
    "Faststart (moov antes de mdat)",
    atomInfo.faststart,
    atomInfo.atoms.map((a) => a.type).join(" -> "),
  );

  const duration = Number(stream.duration ?? format.duration);
  if (expectedDuration !== undefined) {
    addCheck(
      "Duração",
      Number.isFinite(duration) && Math.abs(duration - expectedDuration) <= 0.05,
      `${duration.toFixed(3)}s (esperado ${expectedDuration.toFixed(3)}s)`,
    );
  } else {
    addCheck("Duração", Number.isFinite(duration) && duration > 0, `${duration.toFixed(3)}s`);
  }

  const nbFrames = Number(stream.nb_frames);
  const nbReadFrames = Number(stream.nb_read_frames);
  const nbReadPackets = Number(stream.nb_read_packets);
  const frameIntegrity =
    nbFrames > 0 && nbReadFrames === nbFrames && nbReadPackets === nbFrames;
  const frameCountMatches =
    expectedFrames === undefined || nbFrames === expectedFrames;

  addCheck(
    "Integridade e contagem de frames",
    frameIntegrity && frameCountMatches,
    `nb_frames=${nbFrames}, lidos=${nbReadFrames}, pacotes=${nbReadPackets}${expectedFrames !== undefined ? ` (esperado ${expectedFrames})` : ""}`,
  );

  const failed = checks.filter((c) => !c.ok);
  console.log(`\nResumo (${path.basename(filePath)}): ${checks.length - failed.length}/${checks.length} checks aprovados.`);
  if (failed.length > 0) {
    process.exit(1);
  }
};

main();
