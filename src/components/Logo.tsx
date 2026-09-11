import React from "react";
import { Img, staticFile } from "remotion";

type LogoProps = {
  /** Wordmark for navy hero, or shield mark */
  variant?: "wordmark" | "shield";
  height?: number;
};

export const Logo: React.FC<LogoProps> = ({
  variant = "wordmark",
  height = 48,
}) => {
  const src =
    variant === "shield"
      ? staticFile("logo-shield-green-white.png")
      : staticFile("logo-wordmark-bicolor.png");

  return (
    <Img
      src={src}
      style={{
        height,
        width: "auto",
        objectFit: "contain",
        display: "block",
        // Bicolor wordmark has navy lettering — knock it out to mono white on the navy hero
        filter: variant === "wordmark" ? "brightness(0) invert(1)" : undefined,
      }}
    />
  );
};
