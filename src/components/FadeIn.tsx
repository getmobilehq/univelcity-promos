import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

type FadeInProps = {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
  y?: number;
};

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  style,
  y = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200 },
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const translateY = interpolate(progress, [0, 1], [y, 0]);

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
