"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImageCard } from "@/components/ImageCard";
import { SkeletonCard } from "@/components/Skeleton";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { GalleryImage, ImagesPage } from "@/types/image";

const PAGE_LIMIT = 24;
const INITIAL_SKELETON_COUNT = 12;
const TRAILING_SKELETON_COUNT = 4;

async function fetchImages(page: number): Promise<ImagesPage> {
  const res = await fetch(`/api/images?page=${page}&limit=${PAGE_LIMIT}`);
  if (!res.ok) throw new Error("Failed to load images");
  return res.json();
}

export function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasFetchedInitialPage = useRef(false);

  const loadMore = useCallback(async () => {
    if (loading || nextPage === null) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchImages(nextPage);
      setImages((prev) => [...prev, ...data.images]);
      setNextPage(data.nextPage);
    } catch {
      setError("Couldn't load more images. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [loading, nextPage]);

  useEffect(() => {
    if (hasFetchedInitialPage.current) return;
    hasFetchedInitialPage.current = true;
    loadMore();
    // Deliberately runs once on mount; loadMore's own deps guard re-entrancy.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sentinelRef = useInfiniteScroll({
    onIntersect: loadMore,
    enabled: !loading && nextPage !== null && !error,
  });

  const isInitialLoad = images.length === 0 && loading;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">Infinite Scroll Gallery</h1>
        <p className="text-sm text-neutral-500">Photos courtesy of Picsum Photos</p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}

        {(isInitialLoad || (loading && images.length > 0)) &&
          Array.from({
            length: isInitialLoad ? INITIAL_SKELETON_COUNT : TRAILING_SKELETON_COUNT,
          }).map((_, i) => <SkeletonCard key={`skeleton-${i}`} />)}
      </div>

      {error && (
        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-red-500">{error}</p>
          <button
            onClick={loadMore}
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
          >
            Retry
          </button>
        </div>
      )}

      {!error && nextPage === null && images.length > 0 && (
        <p className="mt-8 text-center text-sm text-neutral-500">
          You&apos;ve reached the end — {images.length} photos loaded.
        </p>
      )}

      {/* Sentinel element: the IntersectionObserver in useInfiniteScroll watches this. */}
      <div ref={sentinelRef} className="h-1 w-full" />
    </div>
  );
}
