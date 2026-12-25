# motion-studio

Estúdio profissional de motion design construído com **Remotion**, **React** e **TypeScript**, com suporte nativo a **16:9 (1920×1080)** e **9:16 (1080×1920)** e exportação padrão em **MP4 (H.264 / `yuv420p`)**.

## Estrutura do projeto

```text
motion-studio/
├── public/assets/                       # Fontes locais, imagens, SVGs e áudio
├── out/                                 # Saídas renderizadas (ignorado no Git)
└── src/
    ├── index.ts                         # Entry point (registerRoot)
    ├── Root.tsx                         # Registro das composições (Fase 1 + Fase 2)
    ├── styles/
    │   ├── tokens.ts                    # Tokens da Fase 1 (preservados)
    │   └── designSystem.ts              # Design System (temas, escala, spacing, hierarquia, safe areas)
    ├── utils/
    │   ├── format.ts                    # Presets 16:9 / 9:16, safe areas e timecode
    │   └── motion.ts                    # Helpers da Fase 1 (preservados)
    ├── engine/                          # Motion Engine determinístico (8 módulos)
    │   ├── easings.ts                   # Curvas de easing profissionais
    │   ├── springs.ts                   # Springs configuráveis e envelopes
    │   ├── stagger.ts                   # Agendamento stagger (forward, reverse, center-out, wave)
    │   ├── envelope.ts                  # Controle de entrada, permanência e saída
    │   ├── transforms.ts                # Escala, posição, rotação, opacidade e cameraDrift
    │   ├── reveals.ts                   # Máscaras e reveals via clip-path
    │   ├── vector.ts                    # Evolução de SVG, linhas e arcos
    │   ├── transitions.ts               # Helpers de timing e duração para TransitionSeries
    │   └── index.ts
    ├── components/
    │   ├── KineticGrid.tsx              # Componentes da Fase 1 (preservados)
    │   ├── PathAccent.tsx
    │   ├── ProgressRail.tsx
    │   ├── RevealText.tsx
    │   ├── SceneBadge.tsx
    │   └── lib/                         # Biblioteca reutilizável (12 componentes)
    │       ├── KineticTypography.tsx
    │       ├── AnimatedHeadline.tsx
    │       ├── TextReveal.tsx
    │       ├── LowerThird.tsx
    │       ├── LogoReveal.tsx
    │       ├── AnimatedCounter.tsx
    │       ├── ProductShowcase.tsx
    │       ├── FeatureCards.tsx
    │       ├── CallToAction.tsx
    │       ├── BackgroundParticles.tsx
    │       ├── GeometricTransitions.tsx
    │       ├── LightSweep.tsx
    │       └── index.ts
    ├── scenes/                          # Sistema de Cenas independentes
    │   ├── types.ts                     # Contratos SceneDefinition e SceneRenderProps
    │   ├── SceneWrapper.tsx             # Câmera, fundo, luz e cabeçalho de cena
    │   ├── SceneTimeline.tsx            # Orquestrador com TransitionSeries
    │   ├── presets/
    │   │   ├── CinematicOpeningScene.tsx
    │   │   ├── ProductShowcaseScene.tsx
    │   │   ├── BenefitsOfferScene.tsx
    │   │   └── CallToActionScene.tsx
    │   └── index.ts
    └── compositions/
        ├── StudioShowcase.tsx           # Composição da Fase 1 (6 s, preservada)
        └── MotionStudioDemo.tsx         # Demonstração da Fase 2 (18 s, 4 cenas)
```

## Composições registradas

| ID | Formato | Duração | Fase |
| --- | --- | --- | --- |
| `MotionStudio-Demo` | `1920×1080` (16:9) | `540f` (`18.00 s`) | Fase 2 |
| `MotionStudio-Demo-9x16` | `1080×1920` (9:16) | `540f` (`18.00 s`) | Fase 2 |
| `StudioShowcase-16x9` | `1920×1080` (16:9) | `180f` (`6.00 s`) | Fase 1 |
| `StudioShowcase-9x16` | `1080×1920` (9:16) | `180f` (`6.00 s`) | Fase 1 |

## Scripts principais

| Comando | Ação |
| --- | --- |
| `npm run typecheck` | Executa `tsc --noEmit` |
| `npm run compositions` | Lista todas as composições |
| `npm run render:demo` | Master `MotionStudio-Demo` 16:9 (`out/motion-studio-demo-16x9.mp4`) |
| `npm run render:demo:vertical` | Master `MotionStudio-Demo-9x16` (`out/motion-studio-demo-9x16.mp4`) |
| `npm run render:demo:preview` | Preview leve 16:9 para celular (`960×540`, `crf=28`) |
| `npm run render:demo:preview:vertical` | Preview leve 9:16 para celular (`540×960`, `crf=28`) |
| `npm run render` | Master `StudioShowcase-16x9` (Fase 1) |
| `npm run render:vertical` | Master `StudioShowcase-9x16` (Fase 1) |
| `npm run render:preview` | Preview leve `StudioShowcase-16x9` (Fase 1) |
| `npm run render:preview:vertical` | Preview leve `StudioShowcase-9x16` (Fase 1) |

## Pipeline na Nuvem — GitHub Actions (Fase 3)

O workflow [.github/workflows/render-video.yml](.github/workflows/render-video.yml) permite disparar renderizações manualmente via `workflow_dispatch`, validar tecnicamente o MP4 gerado com [scripts/validate-video.mjs](scripts/validate-video.mjs) e baixar o arquivo final como **GitHub Actions Artifact** (retenção de 14 dias).

> **Pré-requisito:** o workflow só aparece na aba **Actions** do GitHub depois que os arquivos forem enviados (`commit` + `push`) para o repositório remoto.

### 1. Como executar pelo celular (Android)

1. Abra o repositório no **app do GitHub** ou no navegador (Chrome Android) em `github.com/Monteiro-haha/motion-studio`.
2. Acesse a aba **Actions**.
3. Selecione o workflow **Render Video (Remotion)**.
4. Toque em **Run workflow** e escolha as 3 opções:
   - **Composição:** `MotionStudio-Demo` (`18 s`, 4 cenas) ou `StudioShowcase` (`6 s`, Fase 1).
   - **Formato:** `16:9` (horizontal) ou `9:16` (vertical / Reels / Shorts).
   - **Qualidade:**
     - `preview` *(padrão)* — escala 50%, `crf=28`, muito mais rápido e leve para revisar no celular.
     - `master` — Full HD (`1920×1080` ou `1080×1920`), `crf=18`, pronto para entrega final.
5. Confirme em **Run workflow** e aguarde o ícone verde de conclusão.

### 2. Como baixar o vídeo gerado no Android

1. Abra a execução concluída em **Actions → Render Video (Remotion)**.
2. Role até a seção **Artifacts** (ou confira antes o **Summary** com o relatório de resolução, codec e duração).
3. Toque no artifact (ex.: `motion-studio-demo-16x9-preview`) para baixar o arquivo `.zip`.
4. No Android, abra o gerenciador de **Arquivos / Downloads**, extraia o `.zip` e reproduza o `.mp4` diretamente na galeria ou player nativo.

> **Dica:** o GitHub exige estar autenticado na sua conta para baixar artifacts.

### 3. Como validar um MP4 localmente

```bash
node scripts/validate-video.mjs out/motion-studio-demo-16x9.mp4 --width=1920 --height=1080 --fps=30 --frames=540 --duration=18
```

O script confere: arquivo não vazio, resolução, `30 FPS`, codec `h264`, pixel format `yuv420p`, `faststart` (`moov` antes de `mdat`), duração e contagem/integridade de todos os frames e pacotes.

### 4. Como interpretar erros de renderização

| Etapa com falha | Causa provável | Como resolver |
| --- | --- | --- |
| `Instalar dependências (lockfile estrito)` | `package.json` alterado sem atualizar `package-lock.json` | Rode `npm install` localmente para sincronizar o lockfile |
| `Executar typecheck` | Erro de TypeScript em `src/` ou `remotion.config.ts` | Corrija a linha apontada no log e teste com `npm run typecheck` |
| `Garantir navegador headless do Remotion` | Falha temporária de rede ou falta de biblioteca de sistema no runner | Execute o workflow novamente; se persistir, revise o erro de biblioteca no log |
| `Renderizar vídeo MP4` | Exceção em componente React, fonte indisponível ou `timeout` (25 min) | Abra o log do step; para cenas longas, teste primeiro em `preview` |
| `Validar qualidade do MP4 gerado` | Um ou mais checks `[FAIL]` (resolução, FPS, `yuv420p`, `faststart` ou frames) | Consulte o bloco **Validação técnica** no **Summary** do workflow |

## Diretor Criativo — Phase 4 (`src/creative-director/` + `src/assets/`)

Converte um briefing publicitário tipado (`CampaignBrief`) em um projeto estruturado (`CreativePlan` → `SceneDefinition[]`) renderizado dinamicamente pela composição **`AI-Creative-Ad`** (com `calculateMetadata` para calcular duração e dimensões automaticamente).

> **Nota importante:** a implementação atual usa um **motor determinístico baseado em regras** (`DeterministicCreativeDirector`), sem chamadas a LLM ou chaves de API. A interface `CreativeDirectorProvider` já está pronta para plugar um provedor LLM futuramente sem alterar o Scene Planner nem as composições Remotion.

- **7 estilos extensíveis** (`src/creative-director/styles.ts`): `cinematic`, `editorial`, `minimalist`, `luxury`, `bold-commercial`, `kinetic-typography` e `tech-futuristic`.
- **5 playbooks de negócio** (`src/creative-director/playbooks.ts`): `restaurant`, `fashion`, `technology`, `local-service` e `premium-product`.
- **Assets seguros** (`src/assets/`): aceita caminhos locais em `public/assets/` via `staticFile`; quando ausentes, exibe um **placeholder visual explicitamente identificado** (nunca usa URLs de imagens inventadas).
- **3 briefings demonstrativos** (`src/creative-director/briefs.ts`):
  - `AI-Creative-Ad-Restaurante` (`BRASA & LENHA` · `9:16` · `bold-commercial`)
  - `AI-Creative-Ad-Moda` (`ATELIER VÉRA` · `16:9` · `editorial`)
  - `AI-Creative-Ad-Tech` (`KRONOS AUDIO` · `16:9` · `tech-futuristic`)

```bash
npm run render:creative:restaurant:preview
npm run render:creative:fashion:preview
npm run render:creative:tech:preview
```

No GitHub Actions (**Render Video (Remotion)**), selecione `composition: AI-Creative-Ad` e escolha o `brief_preset` (`restaurant`, `fashion` ou `technology`).

## Variáveis de ambiente

Configuradas em [remotion.config.ts](remotion.config.ts):
- `REMOTION_BROWSER_EXECUTABLE`: caminho para Chrome/Chromium pré-instalado.
- `REMOTION_CONCURRENCY`: número de workers de renderização.