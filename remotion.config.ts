import { Config } from "@remotion/cli/config";

// Qualidade e formato padrão de saída: MP4 em H.264 (yuv420p padrão) compatível com mobile, web e redes sociais.
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setCrf(18);
Config.setOverwriteOutput(true);
Config.setPublicDir("public");
Config.setEntryPoint("src/index.ts");

// Permite apontar para um Chrome/Chromium pré-instalado (ex.: CI/CD ou Docker) via variável de ambiente.
const chromePath = process.env.REMOTION_BROWSER_EXECUTABLE;
if (chromePath) {
  Config.setBrowserExecutable(chromePath);
}

// Configura o nível de concorrência por variável de ambiente para facilitar futuros workflows no GitHub Actions.
const concurrency = process.env.REMOTION_CONCURRENCY;
if (concurrency) {
  const parsed = Number.parseInt(concurrency, 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    Config.setConcurrency(parsed);
  }
}
