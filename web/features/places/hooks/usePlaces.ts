"use client"

import { useEffect, useState } from "react";
import type { PhotoRef } from "@/features/nextcloud";
import { findDuplicate } from "../lib/duplicates";
import type { Place } from "../types";

// Persists to a JSON file on the server (via /api/places) instead of the
// browser's storage, so the data is shared across devices. Hydration is
// async (a fetch instead of a synchronous localStorage read), so writes are
// held back with the same `hydrated` guard until the initial load lands.
export const usePlaces = () => {
    const [places, setPlaces] = useState<Place[]>([]);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        fetch("/api/places")
            .then((res) => res.json())
            .then((data: Place[]) => setPlaces(data))
            .catch(() => {
                // Start empty if the server can't be reached; edits still work
                // in-memory for this session, just won't persist until it can.
            })
            .finally(() => setHydrated(true));
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        fetch("/api/places", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(places),
        }).catch(() => {
            // Best-effort persistence — the in-memory state is still correct.
        });
    }, [places, hydrated]);

    const addPlace = (place: Omit<Place, "id" | "createdAt">): boolean => {
        if (findDuplicate(places, place)) return false;
        setPlaces((prev) => [...prev, { ...place, id: crypto.randomUUID(), createdAt: Date.now() }]);
        return true;
    };

    const removePlace = (id: string) => {
        setPlaces((prev) => prev.filter((place) => place.id !== id));
    };

    const addPhotosToPlace = (id: string, photos: PhotoRef[]) => {
        setPlaces((prev) =>
            prev.map((place) => {
                if (place.id !== id) return place;
                const existing = place.photos ?? [];
                const existingPaths = new Set(existing.map((photo) => photo.path));
                const merged = [...existing, ...photos.filter((photo) => !existingPaths.has(photo.path))];
                return { ...place, photos: merged };
            })
        );
    };

    const setCoverPhoto = (id: string, photoPath: string) => {
        setPlaces((prev) => prev.map((place) => (place.id === id ? { ...place, coverPhoto: photoPath } : place)));
    };

    return { places, addPlace, removePlace, addPhotosToPlace, setCoverPhoto };
};
