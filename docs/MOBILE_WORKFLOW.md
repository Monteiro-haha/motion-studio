# Guia de Fluxo Mobile — Motion Studio

Fluxo rápido para disparar, revisar e baixar vídeos diretamente pelo **Android / app do GitHub**.

## 1. Disparar render na nuvem

1. Abra `https://github.com/Monteiro-haha/motion-studio/actions`.
2. Selecione **Render Video (Remotion)** → **Run workflow**.
3. Escolha os 4 campos enxutos:
   - **`composition`:** `MotionStudio-Demo`, `StudioShowcase` ou `AI-Creative-Ad`.
   - **`aspect_ratio`:** `16:9` (horizontal) ou `9:16` (Reels/TikTok/Shorts).
   - **`quality`:** `preview` *(padrão rápido ~30s–1m)* ou `master` *(Full HD final)*.
   - **`brief_preset`:** usado quando `composition = AI-Creative-Ad` (`restaurant`, `fashion` ou `technology`).
4. Toque em **Run workflow**.

## 2. Revisar antes de baixar o vídeo pesado

- Ao finalizar, abra o **Summary** da execução para ver:
  - Duração do render (`render_sec`) e tamanho final.
  - Relatório automático (`validate-video.mjs` + `check-render-budget.mjs`): resolução, `30 FPS`, `h264`, `yuv420p`, `faststart` e integridade de frames.
- Na seção **Artifacts**, baixe o `.zip`:
  - `preview`: leve (`~150–675 KB`), ideal para aprovar ritmo e texto no celular.
  - `master`: Full HD (`1920×1080` ou `1080×1920`), ideal para publicação final.
- Extraia o `.zip` em **Arquivos / Downloads** no Android e reproduza o `.mp4` na galeria.

## 3. Gerar storyboard de stills localmente (opcional)

```bash
node scripts/validate-visual-regression.mjs MotionStudio-Demo --frames=75,205,350,478
```

Gera 4 miniaturas PNG (`50%`) + `storyboard-manifest.json` em `out/storyboard/` para inspeção visual rápida.
