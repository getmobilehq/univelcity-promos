import React from "react";
import { AbsoluteFill } from "remotion";
import { useFormat } from "../layout";

type SafeZoneOverlayProps = {
  /** When true, dim the unsafe chrome regions (Studio QA only). */
  visible?: boolean;
};

/**
 * Dims Meta UI chrome regions so you can verify text/CTA sit in the safe zone.
 * Toggle via composition defaultProps `showSafeZones: true` in Remotion Studio.
 */
export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({
  visible = false,
}) => {
  const { padTop, padBottom, padLeft, padRight, format } = useFormat();

  if (!visible) return null;

  const mask = "rgba(255, 80, 80, 0.28)";
  const guide = "rgba(96, 194, 106, 0.9)";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      {/* Top chrome */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: padTop,
          background: mask,
        }}
      />
      {/* Bottom chrome */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: padBottom,
          background: mask,
        }}
      />
      {/* Left */}
      <div
        style={{
          position: "absolute",
          top: padTop,
          bottom: padBottom,
          left: 0,
          width: padLeft,
          background: mask,
        }}
      />
      {/* Right */}
      <div
        style={{
          position: "absolute",
          top: padTop,
          bottom: padBottom,
          right: 0,
          width: padRight,
          background: mask,
        }}
      />
      {/* Safe rect outline */}
      <div
        style={{
          position: "absolute",
          top: padTop,
          left: padLeft,
          right: padRight,
          bottom: padBottom,
          border: `2px solid ${guide}`,
          boxSizing: "border-box",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          padding: "6px 10px",
          borderRadius: 6,
          background: "rgba(0,0,0,0.65)",
          color: "#fff",
          fontSize: 14,
          fontFamily: "ui-monospace, monospace",
          fontWeight: 600,
        }}
      >
        safe zone · {format.label} · {format.aspectLabel}
      </div>
    </AbsoluteFill>
  );
};
