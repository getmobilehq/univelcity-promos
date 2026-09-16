import React, { useEffect, useMemo, useState } from "react";
import {
  interpolate,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import { brand } from "../data/brand";
import { VOICEOVER_START_FRAME } from "../data/voiceovers";
import { useFormat } from "../layout";
import {
  activeWordIndex,
  pageAt,
  paginateWords,
  type CaptionTrack,
} from "../captions";

type BurnedCaptionsProps = {
  /** Path under public/, e.g. audio/brand.captions.json */
  file: string;
  enabled?: boolean;
  startFrame?: number;
};

/**
 * Sound-off captions: short pages, active word in brand green, pill on navy.
 * Sits in the footer stack (above CTA) so it stays inside Meta safe zones.
 */
export const BurnedCaptions: React.FC<BurnedCaptionsProps> = ({
  file,
  enabled = true,
  startFrame = VOICEOVER_START_FRAME,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { captionSize, captionPad, stackFooter, portrait } = useFormat();
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() =>
    enabled ? delayRender(`captions ${file}`) : null,
  );
  const [track, setTrack] = useState<CaptionTrack | null>(null);

  useEffect(() => {
    if (!enabled || handle === null) return;

    let cancelled = false;

    fetch(staticFile(file))
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<CaptionTrack>;
      })
      .then((data) => {
        if (!cancelled) setTrack(data);
      })
      .catch(() => {
        if (!cancelled) setTrack(null);
      })
      .finally(() => {
        continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, file, handle, continueRender]);

  const maxWords = portrait ? 4 : 5;
  const pages = useMemo(
    () => (track?.words?.length ? paginateWords(track.words, maxWords) : []),
    [track, maxWords],
  );

  if (!enabled || !pages.length) return null;

  const timeMs = ((frame - startFrame) / fps) * 1000;
  const page = pageAt(pages, timeMs);
  if (!page) return null;

  const active = activeWordIndex(page.words, timeMs);
  const appear = interpolate(timeMs, [page.startMs, page.startMs + 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        justifyContent: stackFooter ? "center" : "flex-start",
        width: "100%",
        opacity: appear,
        marginBottom: stackFooter ? 20 : 18,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: stackFooter ? "center" : "flex-start",
          gap: "0 0.35em",
          maxWidth: stackFooter ? "100%" : 920,
          padding: captionPad,
          borderRadius: brand.radii.md,
          background: "rgba(0, 12, 29, 0.82)",
          border: `1px solid ${brand.colors.lineStrong}`,
          boxSizing: "border-box",
        }}
      >
        {page.words.map((word, i) => {
          const isActive = i === active;
          return (
            <span
              key={`${word.startMs}-${i}`}
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: captionSize,
                fontWeight: isActive ? 700 : 600,
                letterSpacing: "-0.015em",
                lineHeight: 1.25,
                color: isActive ? brand.colors.green : brand.colors.white,
                opacity: isActive ? 1 : 0.82,
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
