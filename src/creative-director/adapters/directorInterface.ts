import type { SceneGraphV1 } from "../../schema/sceneGraph.schema";
import type { CampaignBrief } from "../types";

export interface DirectorAdapterResult {
  readonly graph: SceneGraphV1;
  readonly source: "deterministic" | "llm" | "fallback";
  readonly warnings: readonly string[];
}

/**
 * Interface unificada para provedores de direção criativa.
 * Permite plugar futuros adaptadores LLM/VLM mantendo fallback determinístico.
 */
export interface UnifiedDirectorAdapter {
  readonly id: string;
  readonly kind: "deterministic" | "llm";
  buildSceneGraph(brief: CampaignBrief): Promise<DirectorAdapterResult>;
}
