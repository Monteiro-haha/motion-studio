export type AspectFormat = "landscape" | "portrait";

export interface FormatPreset {
  readonly id: AspectFormat;
  readonly label: string;
  readonly ratioLabel: string;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly safeArea: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
}

export const FORMAT_PRESETS: Record<AspectFormat, FormatPreset> = {
  landscape: {
    id: "landscape",
    label: "Horizontal Full HD",
    ratioLabel: "16:9",
    width: 1920,
    height: 1080,
    fps: 30,
    safeArea: {
      top: 64,
      right: 84,
      bottom: 68,
      left: 84,
    },
  },
  portrait: {
    id: "portrait",
    label: "Vertical Full HD",
    ratioLabel: "9:16",
    width: 1080,
    height: 1920,
    fps: 30,
    safeArea: {
      top: 132,
      right: 72,
      bottom: 184,
      left: 72,
    },
  },
};

export const getAspectFormat = (width: number, height: number): AspectFormat =>
  height > width ? "portrait" : "landscape";

export const formatTimecode = (frame: number, fps: number): string => {
  const safeFrame = Math.max(0, Math.floor(frame));
  const totalSeconds = Math.floor(safeFrame / fps);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const frames = safeFrame % fps;

  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
};

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);
