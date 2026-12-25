import { TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import React from "react";
import {
  apertureIrisTransition,
  diagonalWipeTransition,
  geometricShutterTransition,
} from "../components/lib";
import { createLinearTiming, type StudioTransitionConfig } from "../engine";
import type { StudioPalette } from "../styles/designSystem";
import type { SceneDefinition } from "./types";

export interface SceneTimelineProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  scenes: readonly SceneDefinition<any>[];
  palette: StudioPalette;
  width: number;
  height: number;
}

const renderTransitionNode = (
  key: string,
  config: StudioTransitionConfig,
  palette: StudioPalette,
) => {
  const timing = createLinearTiming(config.durationInFrames);
  const accentColor = config.accentColor ?? palette.accent;

  switch (config.kind) {
    case "shutter":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={geometricShutterTransition({ accentColor, barCount: 5 })}
          timing={timing}
        />
      );
    case "diagonal":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={diagonalWipeTransition({ accentColor })}
          timing={timing}
        />
      );
    case "iris":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={apertureIrisTransition({ accentColor })}
          timing={timing}
        />
      );
    case "slide-left":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={slide({ direction: "from-right" })}
          timing={timing}
        />
      );
    case "slide-up":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={slide({ direction: "from-bottom" })}
          timing={timing}
        />
      );
    case "wipe-right":
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={wipe({ direction: "from-left" })}
          timing={timing}
        />
      );
    case "fade":
    default:
      return (
        <TransitionSeries.Transition
          key={key}
          presentation={fade()}
          timing={timing}
        />
      );
  }
};

/** Orquestra cenas independentes com durações e transições configuráveis. */
export const SceneTimeline: React.FC<SceneTimelineProps> = ({
  scenes,
  palette,
}) => {
  const elements: React.ReactNode[] = [];

  scenes.forEach((scene, index) => {
    elements.push(
      <TransitionSeries.Sequence key={`seq-${scene.id}`} durationInFrames={scene.durationInFrames}>
        {scene.render({
          content: scene.content,
          palette,
          sceneNumber: scene.sceneNumber ?? String(index + 1).padStart(2, "0"),
          durationInFrames: scene.durationInFrames,
        })}
      </TransitionSeries.Sequence>,
    );

    if (scene.transitionAfter && index < scenes.length - 1) {
      elements.push(
        renderTransitionNode(
          `tr-${scene.id}`,
          scene.transitionAfter,
          palette,
        ),
      );
    }
  });

  return <TransitionSeries>{elements}</TransitionSeries>;
};
