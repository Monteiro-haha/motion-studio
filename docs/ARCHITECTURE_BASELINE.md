# Architecture Baseline — Motion Studio (Fase 0)

> **Snapshot de referência:** commit `b752978acb37a5c5d50cfa10e742151aeed31c20` (`main`)
> **Objetivo:** Mapear a arquitetura real do repositório antes das evoluções visuais das Fases 1–7, garantindo zero duplicação, determinismo total e métricas imutáveis de comparação.

---

## 1. Resumo Executivo

- **Stack instalada (zero deps extras):** `remotion@4.0.551` (e pacotes `@remotion/*` alinhados), `react@19.3.1`, `typescript@5.9.3`, `zod@4.6.7`, Node.js `v22.23.5`.
- **Tamanho atual:** `8.036` linhas entre `src/`, `scripts/` e `.github/workflows/`.
- **Composições registradas (`src/Root.tsx`):** 9 composições (`AI-Creative-Ad`, `MotionStudio-Demo`, `StudioShowcase-16x9`, `AI-Creative-Ad-Restaurante`, `AI-Creative-Ad-Moda`, `AI-Creative-Ad-Tech`, `AI-Creative-Ad-9x16`, `MotionStudio-Demo-9x16`, `StudioShowcase-9x16`).
- **Determinismo:** **100% determinístico** — zero ocorrências de `Math.random()`, `Date.now()`, `new Date()`, `performance.now()`, `requestAnimationFrame`, `setTimeout`, `setInterval`, `@keyframes` ou `transition:` CSS em `src/`.
- **Único `any` no projeto:** `src/scenes/SceneTimeline.tsx:17` (`scenes: readonly SceneDefinition<any>[]`).
- **CI validado no GitHub Actions:** 2 execuções concluídas com `success` (`preview` 9:16 em `50s` e `preview` 16:9 em `1m12s`).

---

## 2. Mapeamento Real vs. Arquitetura Alvo (6 Camadas)

| Camada Alvo | Módulos Reais Existentes | Linhas | Papel Atual / Lacunas |
| --- | --- | ---: | --- |
| **1. Entrada e Contrato (Briefing → Scene Graph)** | `src/creative-director/types.ts`<br>`src/creative-director/validator.ts`<br>`src/creative-director/briefs.ts`<br>`src/assets/types.ts`, `src/assets/manager.ts` | 192<br>88<br>128<br>185 | Já possui `CampaignBrief`, schema `zod`, `focalPoint` em `AssetItem`, `CreativeDirectorProvider` e `CreativePlan`. **Lacuna (Fase 6):** formalizar `SceneGraph v1` serializável com `aiFallbackGuard` e suporte a `ttsDuration`. |
| **2. Direção Narrativa e Ritmo (Storytelling Engine)** | `src/creative-director/playbooks.ts`<br>`src/creative-director/director.ts` | 197<br>486 | Escolhe playbook por nicho, gera conceito, ângulo, roteiro e estima duração por palavras × `tempoMultiplier`. **Lacuna (Fase 5):** `narrativeArcs`, `pacingEngine` não uniforme, `varietyGuard` anti-repetição e `beatGrid` (BPM). |
| **3. Direção de Arte & Gramática de Movimento** | `src/styles/designSystem.ts`<br>`src/styles/tokens.ts` *(Fase 1)*<br>`src/creative-director/styles.ts` | 219<br>39<br>293 | 7 estilos com paleta, `useSerifHighlight`, tracking, `tempoMultiplier`, `energyLevel`, easing/spring/stagger e transições. **Lacuna (Fase 1):** separar `motionGrammar.ts`, `surfaceSystem.ts` (grão SVG/gradientes direcionais), `typographyScale.ts` modular e PRNG com `seed`. |
| **4. Motor de Composição e Grid (Layout Engine)** | `src/utils/format.ts`<br>`src/creative-director/CreativeSceneAdapter.tsx`<br>`src/creative-director/planner.tsx` | 64<br>524<br>67 | Possui `safeArea` básica (`16:9` e `9:16`), mas posiciona cenas com layouts flex fixos dentro de `CreativeSceneAdapter.tsx`. **Lacuna (Fase 2):** `gridSystem.ts` (12/6 cols), `safeZones.ts` reais para Reels/TikTok/Shorts, catálogo de 6 arquétipos e `layoutResolver.ts` + debug overlay. |
| **5. Movimento e Profundidade (Motion & Camera)** | `src/engine/*` (9 arquivos)<br>`src/components/lib/*` (13 arquivos)<br>`src/scenes/*` (7 arquivos)<br>`src/assets/AssetFrame.tsx`<br>`src/components/*` *(Fase 1, 5 arquivos)* | 554<br>1.796<br>673<br>204<br>411 | Já possui easings, springs, stagger, envelope, `cameraDrift`, máscaras `clip-path`, SVG `evolvePath`, `LightSweep`, `BackgroundParticles`, `GeometricTransitions` (shutter, diagonal, iris). **Lacuna (Fases 3–4):** `CameraRig` 2.5D, `DepthStage` (3 planos parallax), `AtmosphericLayer`, `MaskReveal` com contra-movimento interno, `whipPan`, `zoomThrough` e `matchCutBridge`. |
| **6. Renderização e Qualidade (Pipeline)** | `remotion.config.ts`<br>`scripts/validate-video.mjs`<br>`.github/workflows/render-video.yml`<br>`package.json` | 26<br>214<br>261<br>52 | H.264 `yuv420p` (`png` intermediário, `crf=18` master / `scale=0.5 crf=28` preview), validação de 8 checks com `ffprobe` + `faststart`, `workflow_dispatch` mobile. **Lacuna (Fase 7):** contact sheet/stills automáticos no Summary e verificação de orçamento de render (`check-render-budget`). |

---

## 3. Decisões de Reaproveitamento, Extensão e Depreciação Gradual

### Reaproveitar integralmente (sem recriar)
- `src/index.ts`, `src/Root.tsx`, `remotion.config.ts`, `tsconfig.json`
- `src/utils/format.ts` (estender apenas se `safeZones` exigir metadados por plataforma)
- `src/engine/easings.ts`, `springs.ts`, `stagger.ts`, `envelope.ts`, `reveals.ts`, `vector.ts`, `transitions.ts`
- `src/assets/types.ts`, `src/assets/manager.ts`, `src/assets/AssetFrame.tsx`
- `src/creative-director/types.ts`, `validator.ts`, `briefs.ts`
- `scripts/validate-video.mjs` e `.github/workflows/render-video.yml`
- Composições preservadas: `StudioShowcase-16x9`, `StudioShowcase-9x16`, `MotionStudio-Demo`, `MotionStudio-Demo-9x16`

### Estender em camadas (sem quebrar contratos atuais)
- `src/styles/designSystem.ts` → evoluir com `artDirection.types.ts`, `motionGrammar.ts`, `surfaceSystem.ts` e `typographyScale.ts`
- `src/creative-director/styles.ts` e `playbooks.ts` → consumir perfis ricos de `MotionGrammar` e `surfaceSystem`
- `src/creative-director/director.ts` → evoluir com `narrativeArcs`, `pacingEngine`, `varietyGuard` e adapter `SceneGraph v1`
- `src/creative-director/CreativeSceneAdapter.tsx` e `src/scenes/SceneWrapper.tsx` → consumir regiões do `LayoutResolver`, `CameraRig` e `DepthStage`
- `src/scenes/SceneTimeline.tsx` → eliminar o único `any` e integrar novas transições (`whipPan`, `zoomThrough`, `matchCutBridge`)
- `src/components/lib/KineticTypography.tsx`, `TextReveal.tsx`, `LightSweep.tsx`, `BackgroundParticles.tsx` → encapsular/evoluir para `KineticText`, `MaskReveal` e `AtmosphericLayer`
- `src/components/lib/GeometricTransitions.tsx` → estender com `transitionRegistry` e continuidade de momento direcional

### Depreciar gradualmente *(manter ativos apenas para retrocompatibilidade da Fase 1 / `StudioShowcase`)*
- `src/styles/tokens.ts` → substituído por `src/styles/designSystem.ts` em todo código novo
- `src/utils/motion.ts` → substituído por `src/engine/*` em todo código novo
- `src/components/RevealText.tsx` → substituído por `src/components/lib/TextReveal.tsx` (e futuro `MaskReveal`)
- `src/components/KineticGrid.tsx` → substituído por `src/components/lib/BackgroundParticles.tsx` (e futuro `AtmosphericLayer`)
- `src/components/SceneBadge.tsx` → manter para `StudioShowcase`

> **Convenção de pastas:** O projeto usa `src/creative-director/` (em vez de `src/director/`) e `src/engine/` (em vez de `src/animations/`). Novas fases devem seguir os nomes reais existentes para evitar duplicação.

---

## 4. Auditoria Técnica (Determinismo, Qualidade e Custo de Render)

| Verificação | Resultado | Detalhe |
| --- | --- | --- |
| Funções não determinísticas (`Math.random`, `Date.now`, etc.) | **0 ocorrências** | Todo movimento orgânico usa `noise2D` (`@remotion/noise`) com seeds determinísticas. |
| CSS `transition` / `@keyframes` | **0 ocorrências** | 100% dirigido por `useCurrentFrame()`. |
| Uso de `any` em `src/` | **1 ocorrência** | `src/scenes/SceneTimeline.tsx:17` (`SceneDefinition<any>[]`). |
| PRNG com `seed` por briefing | **Ausente** | Criar utilitário puro na Fase 1 para variações controladas. |
| Uso de `blur` / `backdropFilter` | **6 ocorrências** | `AssetFrame.tsx` (`8px`), `FeatureCards.tsx` (`10px`), `LowerThird.tsx` (`12px`), `StudioShowcase.tsx` (`12px`), `ProductShowcase.tsx` (`14px` + `filter: blur(24px)`). Manter teto estrito na Fase 3 para não degradar o CI. |
| Cores hex fora de `src/styles/` | **5 ocorrências menores** | `KineticGrid.tsx` (`#10141B`), `StudioShowcase.tsx` (`#FF845F`), `CallToAction.tsx` (`#FFFFFF`/`#080A0D` contraste), `LightSweep.tsx` (`#FFFFFF` default). |
| Validador Zod | **Já instalado** | `zod@4.6.7` — zero dependência nova necessária na Fase 6. |

---

## 5. Linha de Base de Métricas (CI e MP4s Locais)

### 5.1 Execuções reais no GitHub Actions (`ubuntu-latest`)

| Run ID | Commit | Composição / Formato / Qualidade | Job Total | Render Step | Artifact (`.zip`) | Status |
| --- | --- | --- | ---: | ---: | ---: | --- |
| `51716829412` | `b752978` | `MotionStudio-Demo` · `16:9` · `preview` (`960×540`, `540f`) | `1m 12s` | `28s` (~`19.3 fps`) | `516.812 B` (`504.7 KB`) | `success` |
| `51709254804` | `787d4c5` | `MotionStudio-Demo` · `9:16` · `preview` (`540×960`, `540f`) | `50s` | `23s` (~`23.5 fps`) | `528.282 B` (`515.9 KB`) | `success` |

> **Observação:** Ainda não há execuções registradas de `master` (`1920×1080` / `1080×1920`) nem de `AI-Creative-Ad` no histórico do GitHub Actions. Quando executadas, atualizar esta tabela como teto de referência (`< +25%` na Fase 3).

### 5.2 MP4s locais existentes em `out/` (todos `h264 High`, `yuv420p`, `30 fps`, `faststart: true`)

| Arquivo | Resolução | Frames | Duração | Tamanho (Bytes) | Bitrate |
| --- | --- | ---: | ---: | ---: | ---: |
| `showcase-16x9.mp4` | `1920×1080` | 180 | `6.00 s` | `1.975.051` (`1.9 MB`) | `2.63 Mbps` |
| `showcase-9x16.mp4` | `1080×1920` | 180 | `6.00 s` | `2.022.303` (`2.0 MB`) | `2.70 Mbps` |
| `preview-16x9.mp4` | `960×540` | 180 | `6.00 s` | `152.967` (`150 KB`) | `204 kbps` |
| `preview-9x16.mp4` | `540×960` | 180 | `6.00 s` | `163.665` (`160 KB`) | `218 kbps` |
| `motion-studio-demo-16x9.mp4` | `1920×1080` | 540 | `18.00 s` | `6.320.133` (`6.1 MB`) | `2.81 Mbps` |
| `motion-studio-demo-9x16.mp4` | `1080×1920` | 540 | `18.00 s` | `6.239.986` (`6.0 MB`) | `2.77 Mbps` |
| `motion-studio-demo-preview-16x9.mp4` | `960×540` | 540 | `18.00 s` | `535.418` (`523 KB`) | `238 kbps` |
| `motion-studio-demo-preview-9x16.mp4` | `540×960` | 540 | `18.00 s` | `549.703` (`537 KB`) | `244 kbps` |
| `creative-ad-restaurant-preview-9x16.mp4` | `540×960` | 652 | `21.73 s` | `690.915` (`675 KB`) | `254 kbps` |
| `creative-ad-fashion-preview-16x9.mp4` | `960×540` | 617 | `20.57 s` | `560.655` (`548 KB`) | `218 kbps` |
| `creative-ad-tech-preview-16x9.mp4` | `960×540` | 549 | `18.30 s` | `519.573` (`508 KB`) | `227 kbps` |

---

## 6. Validação da Fase 0 & Próxima Etapa

- **Critérios atendidos:** inventário completo com contagem de linhas, mapeamento para as 6 camadas alvo, lista explícita de reaproveitamento/extensão/depreciação, auditoria de determinismo (`0` problemas), auditoria de `blur`/`any`/hex e baseline real de MP4s + GitHub Actions.
- **Alterações visuais ou de código:** nenhuma (somente este documento foi criado).
- **Próximo passo recomendado:** iniciar a **Fase 1 — Direção de Arte Sistêmica e Gramática de Movimento** (`src/styles/artDirection.types.ts`, `motionGrammar.ts`, `surfaceSystem.ts`, `typographyScale.ts`, PRNG com `seed` e evolução dos presets `restaurante`, `moda` e `tecnologia`).
