"use client"

import { useEffect, useState } from "react";
import { fetchCityBoundary } from "../lib/fetchCityBoundary";
import type { Coordinates } from "./useGeolocation";

// Checks whether a city-level boundary exists for a point, without saving
// it — used to warn upfront that a rural/remote place won't get a colored
// area on the map. null = not yet known (still loading, or no place).
export const useCityBoundaryPreview = (place: Coordinates | null) => {
    const [hasBoundary, setHasBoundary] = useState<boolean | null>(null);

    useEffect(() => {
        if (!place) {
            setHasBoundary(null);
            return;
        }

        const controller = new AbortController();
        setHasBoundary(null);

        fetchCityBoundary(place, controller.signal)
            .then((geometry) => setHasBoundary(Boolean(geometry)))
            .catch((error) => {
                if (error.name !== "AbortError") setHasBoundary(null);
            });

        return () => controller.abort();
    }, [place]);

    return hasBoundary;
};
