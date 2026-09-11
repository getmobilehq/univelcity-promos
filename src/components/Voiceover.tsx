import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { VOICEOVER_START_FRAME } from "../data/voiceovers";

type VoiceoverProps = {
  /** Path under public/, e.g. audio/brand.mp3 */
  file: string;
  /** When false, no audio track (silent preview / offline). Default true. */
  enabled?: boolean;
  volume?: number;
  /** Frame offset before VO starts (default ~0.27s at 30fps). */
  startFrame?: number;
};

/**
 * Cached ElevenLabs VO. Generate with `npm run audio:generate`.
 * One file per creative — shared across all Meta formats.
 */
export const Voiceover: React.FC<VoiceoverProps> = ({
  file,
  enabled = true,
  volume = 1,
  startFrame = VOICEOVER_START_FRAME,
}) => {
  if (!enabled) return null;

  return (
    <Sequence from={startFrame} layout="none" name={`VO ${file}`}>
      <Audio src={staticFile(file)} volume={volume} />
    </Sequence>
  );
};
