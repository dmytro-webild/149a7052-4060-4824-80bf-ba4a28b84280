"use client";

import type { CSSProperties } from "react";
import Media from "@/components/kit/Media";
import type { RebelionArtwork } from "@/data/rebelionArtworks";

type ImpastoArtworkViewProps = {
  artwork: RebelionArtwork;
  eager?: boolean;
  maxTilt?: number;
  sheenIntensity?: number;
  className?: string;
  imageClassName?: string;
  style?: CSSProperties;
};

export default function ImpastoArtworkView({
  artwork,
  eager = false,
  className = "",
  imageClassName = "",
  style,
}: ImpastoArtworkViewProps) {
  const crop = artwork.crop;
  const visibleW = crop ? Math.max(0.05, 1 - crop.left - crop.right) : 1;
  const visibleH = crop ? Math.max(0.05, 1 - crop.top - crop.bottom) : 1;
  const clipPath =
    artwork.clipPolygon && artwork.clipPolygon.length >= 3
      ? `polygon(${artwork.clipPolygon
          .map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`)
          .join(", ")})`
      : undefined;

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        ...style,
        clipPath,
        filter: "drop-shadow(0 18px 34px rgba(23, 22, 20, 0.18))",
      }}
    >
      <Media
        src={artwork.imageSrc}
        alt={artwork.imageAlt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={`pointer-events-none max-w-none select-none object-fill ${imageClassName}`}
        style={
          crop
            ? {
                position: "absolute",
                width: `${(100 / visibleW).toFixed(4)}%`,
                height: `${(100 / visibleH).toFixed(4)}%`,
                left: `-${((crop.left / visibleW) * 100).toFixed(4)}%`,
                top: `-${((crop.top / visibleH) * 100).toFixed(4)}%`,
              }
            : {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: artwork.isOriginalPhoto ? "contain" : "cover",
              }
        }
      />
    </div>
  );
}
