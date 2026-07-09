"use client";

import { useState } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/types/image";

export function ImageCard({ image }: { image: GalleryImage }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="group relative w-full overflow-hidden rounded-lg bg-neutral-200 dark:bg-neutral-800"
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-neutral-300 dark:bg-neutral-700" />
      )}

      <Image
        src={image.downloadUrl}
        alt={`Photo by ${image.author}`}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className={`object-cover transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        onLoad={() => setLoaded(true)}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <p className="truncate text-xs text-white">{image.author}</p>
      </div>
    </div>
  );
}
