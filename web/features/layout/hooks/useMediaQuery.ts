"use client"

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query subscription. On the server (and during hydration) the
 * desktop layout is assumed, then React swaps to the real value on the client.
 */
export const useMediaQuery = (query: string) => {
    const subscribe = useCallback(
        (onStoreChange: () => void) => {
            const list = window.matchMedia(query);
            list.addEventListener("change", onStoreChange);
            return () => list.removeEventListener("change", onStoreChange);
        },
        [query]
    );

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => true
    );
};
