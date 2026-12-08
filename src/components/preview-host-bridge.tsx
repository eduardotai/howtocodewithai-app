/**
 * Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
 * (and later receive registered routes). Noops when the app is not embedded.
 *
 * The zod-backed protocol lives in a separate chunk and is only fetched when
 * this page is framed, so production readers never download it.
 */

import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

export function PreviewHostBridge() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined" || window.parent === window) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;

    void import("@/lib/preview-host-bridge").then((mod) => {
      if (cancelled) return;
      dispose = mod.installPreviewHostBridge({
        navigate: (path) => {
          router.history.push(path);
        },
        getRoutePaths: () => mod.collectRoutePathsFromTree(router.routeTree),
      });
    });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [router]);

  return null;
}
