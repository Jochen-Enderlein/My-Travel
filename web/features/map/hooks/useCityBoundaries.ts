"use client"

import { useEffect, useRef, useState } from "react";
import type { Place } from "@/features/places";
import { fetchCityBoundary } from "../lib/fetchCityBoundary";

export type AreaBoundary = {
    key: string;
    name: string;
    geometry: GeoJSON.Geometry;
};

const boundaryKey = (place: Place) =>
    [place.name, place.county, place.state, place.country].filter(Boolean).join("|") || `${place.latitude},${place.longitude}`;

// Fetches the admin boundary at city level (Nominatim zoom=10) that contains
// each saved place, deduped per city and rate-limited to respect Nominatim's
// ~1 request/second usage policy. Dedupe reads from a ref (not the
// `boundaries` dependency) so the fetch loop isn't restarted on every single
// boundary that comes in, and so it survives React StrictMode's dev-mode
// double-invoke of effects.
export const useCityBoundaries = (places: Place[]) => {
    const [boundaries, setBoundaries] = useState<Record<string, AreaBoundary>>({});
    const boundariesRef = useRef(boundaries);

    useEffect(() => {
        boundariesRef.current = boundaries;
    }, [boundaries]);

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            for (const place of places) {
                if (controller.signal.aborted) return;
                const key = boundaryKey(place);
                if (boundariesRef.current[key]) continue;

                try {
                    const geometry = await fetchCityBoundary(place, controller.signal);
                    if (geometry) {
                        setBoundaries((prev) =>
                            prev[key] ? prev : { ...prev, [key]: { key, name: place.name, geometry } }
                        );
                    }
                } catch {
                    // Boundary just won't render for this place.
                }

                if (!controller.signal.aborted) {
                    await new Promise((resolve) => setTimeout(resolve, 1100));
                }
            }
        })();

        return () => controller.abort();
    }, [places]);

    return Object.values(boundaries);
};
