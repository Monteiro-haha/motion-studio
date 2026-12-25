/**
 * Grade opcional de batidas (BPM) para alinhar cortes e entradas quando houver
 * trilha sonora, sem exigir análise pesada de áudio em tempo de render.
 */
export interface BeatGrid {
  readonly bpm: number;
  readonly fps: number;
  readonly framesPerBeat: number;
  readonly framesPerBar: number;
  readonly snapFrameToBeat: (frame: number) => number;
  readonly getBeatFrames: (durationInFrames: number, everyNBeats?: number) => number[];
}

export const createBeatGrid = (
  bpm: number,
  fps = 30,
  beatsPerBar = 4,
): BeatGrid => {
  const safeBpm = Math.max(40, Math.min(220, bpm));
  const framesPerBeat = (60 / safeBpm) * fps;
  const framesPerBar = framesPerBeat * beatsPerBar;

  const snapFrameToBeat = (frame: number): number =>
    Math.round(Math.round(frame / framesPerBeat) * framesPerBeat);

  const getBeatFrames = (durationInFrames: number, everyNBeats = 1): number[] => {
    const step = framesPerBeat * Math.max(1, everyNBeats);
    const out: number[] = [];
    for (let cursor = 0; cursor < durationInFrames; cursor += step) {
      out.push(Math.round(cursor));
    }
    return out;
  };

  return {
    bpm: safeBpm,
    fps,
    framesPerBeat,
    framesPerBar,
    snapFrameToBeat,
    getBeatFrames,
  };
};
