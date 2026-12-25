import type { StudioTransitionConfig } from "../engine";
import type { StudioPalette } from "../styles/designSystem";

export interface SceneLifecycleConfig {
  /** Duração total da cena em frames. */
  durationInFrames: number;
  /** Frame de início de saída suave dentro da cena (opcional). */
  exitStart?: number;
  /** Duração da saída em frames. */
  exitDuration?: number;
}

export interface SceneRenderProps<TContent = Record<string, unknown>> {
  /** Conteúdo personalizável da cena. */
  content: TContent;
  /** Paleta editorial compartilhada. */
  palette: StudioPalette;
  /** Identificador / índice exibido no canto técnico da cena. */
  sceneNumber?: string;
  /** Duração da cena (para orquestração interna). */
  durationInFrames: number;
}

export interface SceneDefinition<TContent = unknown> {
  id: string;
  sceneNumber?: string;
  durationInFrames: number;
  content: TContent;
  render: (props: SceneRenderProps<TContent>) => React.ReactNode;
  /** Transição aplicada APÓS esta cena (para entrar na próxima). */
  transitionAfter?: StudioTransitionConfig;
}
