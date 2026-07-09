import { useCallback, useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  /** Called when the sentinel scrolls into view. */
  onIntersect: () => void;
  /** Disable observing, e.g. while a fetch is in flight or there's no more data. */
  enabled: boolean;
  /** How far before the sentinel is visible to fire early, avoiding a loading gap. */
  rootMargin?: string;
}

/**
 * Returns a ref callback to attach to a sentinel element placed at the end of a list.
 * Fires `onIntersect` via IntersectionObserver once the sentinel enters the viewport.
 */
export function useInfiniteScroll({
  onIntersect,
  enabled,
  rootMargin = "300px",
}: UseInfiniteScrollOptions) {
  const observerRef = useRef<IntersectionObserver | null>(null);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      observerRef.current?.disconnect();

      if (!node || !enabled) return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            onIntersect();
          }
        },
        { rootMargin }
      );

      observerRef.current.observe(node);
    },
    [enabled, onIntersect, rootMargin]
  );

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  return sentinelRef;
}
